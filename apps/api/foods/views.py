"""Views for food catalog listing, search, filtering, and detail preview."""

import uuid

from django.db.models import Q
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView

from foods.models import Food, FoodCategory
from foods.serializers import (
    FoodCategorySerializer,
    FoodDetailSerializer,
    FoodListSerializer,
)
from health_app.cache import cache_get
from health_app.pagination import StandardResultsPagination
from health_app.responses import success_response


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

        return queryset


@cache_get()
class FoodDetailView(APIView):
    """Retrieve full food attributes, serving basis, and nutrition preview."""

    permission_classes = [AllowAny]

    def get(self, request, food_id: str):
        try:
            parsed_id = uuid.UUID(str(food_id))
        except (ValueError, TypeError) as exc:
            raise NotFound("Food item not found.") from exc

        food = (
            Food.objects.filter(id=parsed_id, is_active=True)
            .select_related("category", "nutrition")
            .first()
        )
        if food is None:
            raise NotFound("Food item not found.")

        return success_response(data=FoodDetailSerializer(food).data)


@cache_get()
class FoodCategoryListView(APIView):
    """Return available food categories for catalog filtering."""

    permission_classes = [AllowAny]

    def get(self, request):
        categories = FoodCategory.objects.all().order_by("name")
        return success_response(data=FoodCategorySerializer(categories, many=True).data)
