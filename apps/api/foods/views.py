"""Views for food catalog listing, search, filtering, and detail preview."""

import uuid

from django.db.models import Exists, OuterRef, Q
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView

from foods.models import Food, FoodCategory, FoodFavorite
from foods.serializers import (
    FoodCategorySerializer,
    FoodDetailSerializer,
    FoodListSerializer,
)
from health_app.cache import cache_get
from health_app.pagination import StandardResultsPagination
from health_app.responses import success_response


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


@cache_get()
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


@cache_get()
class FoodDetailView(APIView):
    """Retrieve full food attributes, serving basis, and nutrition preview."""

    permission_classes = [AllowAny]

    def get(self, request, identifier: str):
        food = _resolve_food(identifier)
        if food is None:
            raise NotFound("Food item not found.")

        return success_response(data=FoodDetailSerializer(food).data)


@cache_get()
class FoodFavoriteView(APIView):
    """Add or remove an authenticated user's favorite food."""

    permission_classes = [IsAuthenticated]

    def _get_food(self, request, identifier: str) -> Food:
        food = _resolve_food(identifier)
        if food is None:
            raise NotFound("Food item not found.")
        return food

    def put(self, request, identifier: str):
        food = self._get_food(request, identifier)
        favorite, created = FoodFavorite.objects.get_or_create(
            user=request.user,
            food=food,
        )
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
