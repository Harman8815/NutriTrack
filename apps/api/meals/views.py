"""Views for meal tracking CRUD, item editing, and daily meal history."""

import uuid

from django.db import transaction
from django.db.models import F
from rest_framework import status
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from health_app.cache import bump_cache_version, cache_get
from health_app.pagination import StandardResultsPagination
from health_app.permissions import IsOwner
from health_app.responses import success_response
from meals.models import Meal, MealItem, MealType
from meals.serializers import (
    MealItemInputSerializer,
    MealItemPatchSerializer,
    MealReadSerializer,
    MealWriteSerializer,
    save_meal_item_snapshot,
)
from nutrition.aggregators import get_daily_nutrition_totals
from nutrition.views import parse_date_param


def _parse_uuid_or_404(raw_id: str, message: str = "Resource not found.") -> uuid.UUID:
    try:
        return uuid.UUID(str(raw_id))
    except (ValueError, TypeError) as exc:
        raise NotFound(message) from exc


def _get_owned_meal(request, meal_id: str) -> Meal:
    parsed_id = _parse_uuid_or_404(meal_id, "Meal not found.")
    meal = (
        Meal.objects.filter(id=parsed_id, user=request.user)
        .prefetch_related("items__food__category", "items__food__nutrition")
        .first()
    )
    if meal is None:
        raise NotFound("Meal not found.")
    permission = IsOwner()
    if not permission.has_object_permission(request, None, meal):
        raise NotFound("Meal not found.")
    return meal


MEAL_CACHE_NAMESPACE = "meal"


def _invalidate_meal_caches(request) -> None:
    """Invalidate every cached meal response for the requesting user.

    Meal responses are keyed under a per-user version namespace, so a single
    bump clears list, daily history, and detail entries regardless of date
    filters, pagination, or query ordering.
    """

    bump_cache_version(request.user, MEAL_CACHE_NAMESPACE)


@cache_get(version_key=MEAL_CACHE_NAMESPACE)
class MealListCreateView(APIView):
    """List user's meals (with optional date/meal_type filters) or create a meal atomically."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        queryset = (
            Meal.objects.filter(user=request.user)
            .prefetch_related("items__food__category", "items__food__nutrition")
            .order_by(
                "-meal_date",
                F("recorded_time").asc(nulls_last=True),
                "created_at",
                "id",
            )
        )

        raw_date = request.query_params.get("date")
        if raw_date is not None and raw_date.strip() != "":
            parsed_date = parse_date_param(raw_date, default_today=False)
            queryset = queryset.filter(meal_date=parsed_date)

        raw_meal_type = request.query_params.get("meal_type")
        if raw_meal_type is not None and raw_meal_type.strip() != "":
            meal_type = raw_meal_type.strip().lower()
            if meal_type not in MealType.values:
                raise ValidationError(
                    {
                        "meal_type": [
                            f"Invalid meal_type. Expected one of: {', '.join(MealType.values)}."
                        ]
                    }
                )
            queryset = queryset.filter(meal_type=meal_type)

        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(queryset, request)
        serializer = MealReadSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    def post(self, request):
        serializer = MealWriteSerializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        meal = serializer.save()
        _invalidate_meal_caches(request)
        return success_response(
            data=MealReadSerializer(meal).data,
            message="Meal logged successfully.",
            status_code=status.HTTP_201_CREATED,
        )


@cache_get(version_key=MEAL_CACHE_NAMESPACE)
class DailyMealHistoryView(APIView):
    """Return the authenticated user's meals and daily totals for a requested date."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        target_date = parse_date_param(
            request.query_params.get("date"), default_today=True
        )
        meals = (
            Meal.objects.filter(user=request.user, meal_date=target_date)
            .prefetch_related("items__food__category", "items__food__nutrition")
            .order_by(F("recorded_time").asc(nulls_last=True), "created_at", "id")
        )
        daily_summary = get_daily_nutrition_totals(request.user, target_date)
        return success_response(
            data={
                "date": target_date.isoformat(),
                "meals": MealReadSerializer(meals, many=True).data,
                "daily_totals": daily_summary["totals"],
            }
        )


@cache_get(version_key=MEAL_CACHE_NAMESPACE)
class MealDetailView(APIView):
    """Retrieve, update, or delete an owned meal."""

    permission_classes = [IsAuthenticated]

    def get(self, request, meal_id: str):
        meal = _get_owned_meal(request, meal_id)
        return success_response(data=MealReadSerializer(meal).data)

    def put(self, request, meal_id: str):
        meal = _get_owned_meal(request, meal_id)
        serializer = MealWriteSerializer(
            instance=meal,
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        updated_meal = serializer.save()
        _invalidate_meal_caches(request)
        return success_response(
            data=MealReadSerializer(updated_meal).data,
            message="Meal updated successfully.",
        )

    def patch(self, request, meal_id: str):
        meal = _get_owned_meal(request, meal_id)
        serializer = MealWriteSerializer(
            instance=meal,
            data=request.data,
            partial=True,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        updated_meal = serializer.save()
        _invalidate_meal_caches(request)
        return success_response(
            data=MealReadSerializer(updated_meal).data,
            message="Meal updated successfully.",
        )

    def delete(self, request, meal_id: str):
        meal = _get_owned_meal(request, meal_id)
        meal.delete()
        _invalidate_meal_caches(request)
        return success_response(data=None, message="Meal deleted successfully.")


class DuplicateMealView(APIView):
    """Create a copy of an owned meal on an optional target date."""

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, meal_id: str):
        source = _get_owned_meal(request, meal_id)
        target_date = (
            parse_date_param(
                request.data.get("meal_date"),
                default_today=False,
            )
            if request.data.get("meal_date")
            else source.meal_date
        )

        duplicated = Meal.objects.create(
            user=request.user,
            meal_date=target_date,
            meal_type=request.data.get("meal_type", source.meal_type),
            recorded_time=request.data.get("recorded_time", source.recorded_time),
            notes=request.data.get("notes", source.notes),
        )

        copied_items = []
        for source_item in source.items.all():
            copied = MealItem(
                meal=duplicated,
                food=source_item.food,
                quantity=source_item.quantity,
                serving_unit=source_item.serving_unit,
            )
            save_meal_item_snapshot(copied)
            copied_items.append(copied)
        MealItem.objects.bulk_create(copied_items)

        _invalidate_meal_caches(request)
        refreshed = _get_owned_meal(request, str(duplicated.id))
        return success_response(
            data=MealReadSerializer(refreshed).data,
            message="Meal duplicated successfully.",
            status_code=status.HTTP_201_CREATED,
        )


class CopyDayMealsView(APIView):
    """Copy every owned meal from a source date to a target date."""

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        source_date = parse_date_param(
            request.data.get("source_date"), default_today=False
        )
        target_date = parse_date_param(
            request.data.get("target_date"), default_today=False
        )
        if source_date is None:
            raise ValidationError({"source_date": ["Source date is required."]})
        if target_date is None:
            raise ValidationError({"target_date": ["Target date is required."]})
        source_meals = Meal.objects.filter(
            user=request.user,
            meal_date=source_date,
        ).prefetch_related("items__food__category", "items__food__nutrition")

        copied_count = 0
        for source in source_meals:
            copied = Meal.objects.create(
                user=request.user,
                meal_date=target_date,
                meal_type=source.meal_type,
                recorded_time=source.recorded_time,
                notes=source.notes,
            )
            copied_items = []
            for source_item in source.items.all():
                meal_item = MealItem(
                    meal=copied,
                    food=source_item.food,
                    quantity=source_item.quantity,
                    serving_unit=source_item.serving_unit,
                )
                save_meal_item_snapshot(meal_item)
                copied_items.append(meal_item)
            MealItem.objects.bulk_create(copied_items)
            copied_count += 1

        _invalidate_meal_caches(request)
        return success_response(
            data={
                "copied_meals": copied_count,
                "source_date": source_date.isoformat(),
                "target_date": target_date.isoformat(),
            },
            message="Day meals copied successfully.",
            status_code=status.HTTP_201_CREATED,
        )


class MealItemAddView(APIView):
    """Add a new item to an existing owned meal."""

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, meal_id: str):
        meal = _get_owned_meal(request, meal_id)
        serializer = MealItemInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        meal_item = MealItem(
            meal=meal,
            food=data["food"],
            quantity=data["quantity"],
            serving_unit=data["serving_unit"],
        )
        save_meal_item_snapshot(meal_item)
        meal_item.save()
        _invalidate_meal_caches(request)
        refreshed = _get_owned_meal(request, meal_id)
        return success_response(
            data=MealReadSerializer(refreshed).data,
            message="Meal item added successfully.",
            status_code=status.HTTP_201_CREATED,
        )


class MealItemDetailView(APIView):
    """Update or remove an individual food item inside an owned meal."""

    permission_classes = [IsAuthenticated]

    def _get_item(self, request, meal_id: str, item_id: str) -> tuple[Meal, MealItem]:
        meal = _get_owned_meal(request, meal_id)
        parsed_item_id = _parse_uuid_or_404(item_id, "Meal item not found.")
        item = MealItem.objects.filter(id=parsed_item_id, meal=meal).first()
        if item is None:
            raise NotFound("Meal item not found.")
        return meal, item

    @transaction.atomic
    def patch(self, request, meal_id: str, item_id: str):
        _, item = self._get_item(request, meal_id, item_id)
        serializer = MealItemPatchSerializer(
            instance=item, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        item.food = data["food"]
        item.quantity = data["quantity"]
        item.serving_unit = data["serving_unit"]
        save_meal_item_snapshot(item)
        item.save()
        _invalidate_meal_caches(request)

        refreshed = _get_owned_meal(request, meal_id)
        return success_response(
            data=MealReadSerializer(refreshed).data,
            message="Meal item updated successfully.",
        )

    @transaction.atomic
    def put(self, request, meal_id: str, item_id: str):
        return self.patch(request, meal_id, item_id)

    @transaction.atomic
    def delete(self, request, meal_id: str, item_id: str):
        _, item = self._get_item(request, meal_id, item_id)
        item.delete()
        _invalidate_meal_caches(request)
        refreshed = _get_owned_meal(request, meal_id)
        return success_response(
            data=MealReadSerializer(refreshed).data,
            message="Meal item removed successfully.",
        )
