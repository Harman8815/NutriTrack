"""Views for food catalog listing, search, filtering, and detail preview."""

import uuid
from decimal import Decimal

from django.db import transaction
from django.db.models import Exists, OuterRef, Q
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.status import HTTP_400_BAD_REQUEST
from rest_framework.views import APIView

from foods.image_utils import (
    ImageValidationError,
    delete_media_file,
    fetch_remote_image,
    is_media_url,
    process_uploaded_file,
    save_webp,
)
from foods.models import Food, FoodCategory, FoodFavorite, FoodNutrition
from foods.serializers import (
    FoodCategorySerializer,
    FoodDetailSerializer,
    FoodListSerializer,
    FoodUpdateSerializer,
)
from health_app.cache import bump_cache_version, cache_get
from health_app.pagination import StandardResultsPagination
from health_app.responses import error_response, success_response
from nutrition.units import VOLUME_TO_ML, WEIGHT_TO_GRAMS

FOODS_CACHE_NAMESPACE = "foods_public"


def _invalidate_food_cache(user) -> None:
    bump_cache_version(None, FOODS_CACHE_NAMESPACE)
    if user is not None and user.is_authenticated:
        bump_cache_version(user, FOODS_CACHE_NAMESPACE)


def _resolve_food(identifier: str) -> Food | None:
    """Resolve a food by fullname, falling back to its UUID primary key."""
    food = (
        Food.objects.filter(fullname=identifier, is_active=True)
        .select_related("category", "nutrition")
        .first()
    )
    if food is not None:
        return food
    try:
        parsed_id = uuid.UUID(str(identifier))
    except (ValueError, TypeError):
        return None
    return (
        Food.objects.filter(id=parsed_id, is_active=True)
        .select_related("category", "nutrition")
        .first()
    )


@cache_get(version_key=FOODS_CACHE_NAMESPACE)
class FoodListView(ListAPIView):
    """Paginated food catalog endpoint with predictable search and category filtering."""

    permission_classes = [AllowAny]
    serializer_class = FoodListSerializer
    pagination_class = StandardResultsPagination

    def get_queryset(self):
        queryset = (
            Food.objects.filter(is_active=True)
            .select_related("category", "nutrition")
            .order_by("name", "id")
        )

        raw_search = self.request.query_params.get("search")
        if raw_search is not None:
            if len(raw_search) > 150:
                raise ValidationError(
                    {"search": ["Search query cannot exceed 150 characters."]}
                )
            search = raw_search.strip()
            if search:
                queryset = queryset.filter(
                    Q(name__icontains=search) | Q(brand__icontains=search)
                )

        raw_category = self.request.query_params.get("category")
        if raw_category is not None:
            if len(raw_category) > 100:
                raise ValidationError(
                    {"category": ["Category filter cannot exceed 100 characters."]}
                )
            category = raw_category.strip()
            if category and category.lower() != "all":
                queryset = queryset.filter(
                    Q(category__slug__iexact=category)
                    | Q(category__name__iexact=category)
                )

        raw_cuisine = self.request.query_params.get("cuisine")
        if raw_cuisine:
            cuisine = raw_cuisine.strip()
            if cuisine and cuisine.lower() != "all":
                queryset = queryset.filter(cuisine__iexact=cuisine)

        raw_dietary = self.request.query_params.get("dietary_type")
        if raw_dietary:
            dietary_type = raw_dietary.strip().lower()
            if dietary_type and dietary_type != "all":
                queryset = queryset.filter(dietary_type=dietary_type)

        raw_source = self.request.query_params.get("source")
        if raw_source:
            source = raw_source.strip().lower()
            if source and source != "all":
                queryset = queryset.filter(source=source)

        if self.request.query_params.get("high_protein") in ("1", "true", "True"):
            queryset = queryset.filter(nutrition__protein_g__gte=20)
        if self.request.query_params.get("low_calorie") in ("1", "true", "True"):
            queryset = queryset.filter(nutrition__calories__lte=100)

        sort = self.request.query_params.get("sort", "name")
        sort_map = {
            "name": "name",
            "calories": "nutrition__calories",
            "protein": "nutrition__protein_g",
            "recent": "-created_at",
        }
        if sort == "calories_desc":
            queryset = queryset.order_by("-nutrition__calories", "name", "id")
        elif sort == "protein_desc":
            queryset = queryset.order_by("-nutrition__protein_g", "name", "id")
        elif sort in sort_map:
            queryset = queryset.order_by(sort_map[sort], "name", "id")

        if self.request.query_params.get("favorites") in ("1", "true", "True"):
            if not self.request.user.is_authenticated:
                raise ValidationError({"favorites": ["Authentication is required."]})
            queryset = queryset.filter(favorited_by__user=self.request.user)

        if self.request.user.is_authenticated:
            favorites = FoodFavorite.objects.filter(
                user=self.request.user,
                food_id=OuterRef("pk"),
            )
            queryset = queryset.annotate(is_favorite=Exists(favorites))

        return queryset


@cache_get(version_key=FOODS_CACHE_NAMESPACE)
class FoodDetailView(APIView):
    """Retrieve full food attributes, serving basis, and nutrition preview."""

    permission_classes = [AllowAny]

    def get(self, request, identifier: str):
        food = _resolve_food(identifier)
        if food is None:
            raise NotFound("Food item not found.")

        return success_response(data=FoodDetailSerializer(food).data)


class FoodUpdateView(APIView):
    """Partially update food metadata, serving, and nutrition (authenticated)."""

    permission_classes = [IsAuthenticated]

    def _get_food(self, identifier: str) -> Food:
        food = _resolve_food(identifier)
        if food is None:
            raise NotFound("Food item not found.")
        return food

    def _apply_category(self, food: Food, raw_slug: str) -> None:
        category = FoodCategory.objects.filter(slug=raw_slug).first()
        if category is None:
            raise ValidationError({"category": ["Unknown category slug."]})
        food.category = category

    @staticmethod
    def _scaled_equivalent(
        value: Decimal | None,
        old_size: Decimal,
        new_size: Decimal,
    ) -> Decimal | None:
        if value is None or old_size <= 0:
            return None
        return (value * new_size / old_size).quantize(Decimal("0.01"))

    def _update_serving_equivalents(self, food: Food, data: dict) -> None:
        old_size = food.default_serving_size
        old_unit = food.default_serving_unit
        new_size = data.get("default_serving_size", old_size)
        new_unit = data.get("default_serving_unit", old_unit)
        if new_size == old_size and new_unit == old_unit:
            return

        old_grams = food.gram_equivalent
        old_milliliters = food.ml_equivalent
        if "gram_equivalent" not in data:
            if new_unit in WEIGHT_TO_GRAMS:
                data["gram_equivalent"] = (
                    new_size * WEIGHT_TO_GRAMS[new_unit]
                ).quantize(Decimal("0.01"))
            elif new_unit in VOLUME_TO_ML and old_milliliters and old_grams:
                new_ml = new_size * VOLUME_TO_ML[new_unit]
                data["gram_equivalent"] = (
                    new_ml * old_grams / old_milliliters
                ).quantize(Decimal("0.01"))
            elif new_unit == old_unit:
                data["gram_equivalent"] = self._scaled_equivalent(
                    old_grams, old_size, new_size
                )
            else:
                data["gram_equivalent"] = None

        if "ml_equivalent" not in data:
            if new_unit in VOLUME_TO_ML:
                data["ml_equivalent"] = (new_size * VOLUME_TO_ML[new_unit]).quantize(
                    Decimal("0.01")
                )
            elif new_unit == old_unit:
                data["ml_equivalent"] = self._scaled_equivalent(
                    old_milliliters, old_size, new_size
                )
            else:
                data["ml_equivalent"] = None

    def patch(self, request, identifier: str):
        return self._update(request, identifier)

    def put(self, request, identifier: str):
        return self._update(request, identifier)

    @transaction.atomic
    def _update(self, request, identifier: str):
        food = self._get_food(identifier)
        serializer = FoodUpdateSerializer(data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(
                {"success": False, "errors": serializer.errors},
                status=HTTP_400_BAD_REQUEST,
            )

        data = dict(serializer.validated_data)
        nutrition_data = data.pop("nutrition", None)
        self._update_serving_equivalents(food, data)
        if "category" in data:
            raw_slug = data.pop("category")
            if raw_slug:
                self._apply_category(food, raw_slug)
            else:
                food.category = None

        for field, value in data.items():
            setattr(food, field, value)

        if nutrition_data is not None:
            nutrition, _ = FoodNutrition.objects.get_or_create(
                food=food,
                defaults={
                    "serving_quantity": food.default_serving_size,
                    "serving_unit": food.default_serving_unit,
                },
            )
            for field, value in nutrition_data.items():
                setattr(nutrition, field, value)
            nutrition.save()

        food.save()
        fresh = Food.objects.select_related("category", "nutrition").get(pk=food.pk)
        _invalidate_food_cache(request.user)
        return success_response(data=FoodDetailSerializer(fresh).data)


class FoodImageView(APIView):
    """Upload or replace a food image (file or public URL) or remove it."""

    permission_classes = [IsAuthenticated]

    def _get_food(self, identifier: str) -> Food:
        food = _resolve_food(identifier)
        if food is None:
            raise NotFound("Food item not found.")
        return food

    def post(self, request, identifier: str):
        food = self._get_food(identifier)
        uploaded = request.FILES.get("image")
        image_url = request.data.get("image_url")
        if uploaded and image_url:
            return error_response(
                "invalid_image_request",
                "Provide either an image file or an image_url, not both.",
                status_code=HTTP_400_BAD_REQUEST,
            )
        try:
            if uploaded is not None:
                webp_bytes = process_uploaded_file(uploaded)
            elif image_url:
                webp_bytes = fetch_remote_image(image_url)
            else:
                return error_response(
                    "invalid_image_request",
                    "Provide an image file or an image_url.",
                    status_code=HTTP_400_BAD_REQUEST,
                )
        except ImageValidationError as exc:
            return error_response(
                "invalid_image",
                str(exc),
                status_code=HTTP_400_BAD_REQUEST,
            )

        url = save_webp(webp_bytes)
        old_image = food.image
        food.image = (
            url
            if url.startswith(("http://", "https://"))
            else request.build_absolute_uri(url)
        )
        food.save()
        if old_image and old_image != food.image and is_media_url(old_image):
            delete_media_file(old_image)
        _invalidate_food_cache(request.user)
        return success_response(data={"image": food.image})

    def delete(self, request, identifier: str):
        food = self._get_food(identifier)
        old_image = food.image
        food.image = ""
        food.save()
        if old_image and is_media_url(old_image):
            delete_media_file(old_image)
        bump_cache_version(request.user, FOODS_CACHE_NAMESPACE)
        return success_response(data={"image": ""})


class FoodFavoriteView(APIView):
    """Add or remove an authenticated user's favorite food."""

    permission_classes = [IsAuthenticated]

    def _get_food(self, request, identifier: str) -> Food:
        food = _resolve_food(identifier)
        if food is None:
            raise NotFound("Food item not found.")
        return food

    def get(self, request, identifier: str):
        food = self._get_food(request, identifier)
        return success_response(
            data={
                "is_favorite": FoodFavorite.objects.filter(
                    user=request.user,
                    food=food,
                ).exists()
            }
        )

    def put(self, request, identifier: str):
        food = self._get_food(request, identifier)
        favorite, created = FoodFavorite.objects.get_or_create(
            user=request.user,
            food=food,
        )
        _invalidate_food_cache(request.user)
        return success_response(
            data={"is_favorite": True, "favorite_id": str(favorite.id)},
            message="Food added to favorites."
            if created
            else "Food is already a favorite.",
        )

    def delete(self, request, identifier: str):
        food = self._get_food(request, identifier)
        deleted, _ = FoodFavorite.objects.filter(
            user=request.user,
            food=food,
        ).delete()
        _invalidate_food_cache(request.user)
        return success_response(
            data={"is_favorite": False},
            message="Food removed from favorites."
            if deleted
            else "Food was not a favorite.",
        )


class FoodCategoryListView(APIView):
    """Return available food categories for catalog filtering."""

    permission_classes = [AllowAny]

    def get(self, request):
        categories = FoodCategory.objects.all().order_by("name")
        return success_response(data=FoodCategorySerializer(categories, many=True).data)
