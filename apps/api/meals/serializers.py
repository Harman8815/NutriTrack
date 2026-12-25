"""Serializers for atomic meal creation, updates, item edits, and nutrition display."""

from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from foods.models import Food
from meals.models import Meal, MealItem, MealType
from nutrition.calculator import (
    MACRO_FIELDS,
    aggregate_nutrition,
    calculate_item_nutrition,
    public_item_nutrition,
)
from nutrition.units import UnitConversionError, convert_to_nutrition_basis


def _empty_calc_result() -> dict:
    return {
        "calories": None,
        "protein_g": None,
        "carbs_g": None,
        "fat_g": None,
        "_raw_values": {field: None for field in MACRO_FIELDS},
        "has_missing_values": True,
        "missing_fields": list(MACRO_FIELDS),
    }


def _snapshot_item_nutrition(item: MealItem) -> dict:
    """Build snapshot calculation data without consulting mutable food records."""
    return {
        "calories": float(item.calories_snapshot)
        if item.calories_snapshot is not None
        else None,
        "protein_g": float(item.protein_snapshot_g)
        if item.protein_snapshot_g is not None
        else None,
        "carbs_g": float(item.carbs_snapshot_g)
        if item.carbs_snapshot_g is not None
        else None,
        "fat_g": float(item.fat_snapshot_g)
        if item.fat_snapshot_g is not None
        else None,
        "_raw_values": {
            "calories": item.calories_snapshot,
            "protein_g": item.protein_snapshot_g,
            "carbs_g": item.carbs_snapshot_g,
            "fat_g": item.fat_snapshot_g,
        },
        "has_missing_values": any(
            value is None
            for value in (
                item.calories_snapshot,
                item.protein_snapshot_g,
                item.carbs_snapshot_g,
                item.fat_snapshot_g,
            )
        ),
        "missing_fields": [
            field
            for field, value in (
                ("calories", item.calories_snapshot),
                ("protein_g", item.protein_snapshot_g),
                ("carbs_g", item.carbs_snapshot_g),
                ("fat_g", item.fat_snapshot_g),
            )
            if value is None
        ],
    }


def _compute_item_calc(item: MealItem) -> dict:
    if item.food_name_snapshot:
        return _snapshot_item_nutrition(item)
    try:
        return calculate_item_nutrition(item.food, item.quantity, item.serving_unit)
    except UnitConversionError:
        return _empty_calc_result()


def save_meal_item_snapshot(item: MealItem) -> None:
    """Persist the nutrition and food identity represented at logging time."""
    item.food_name_snapshot = item.food.name
    try:
        calculated = calculate_item_nutrition(
            item.food, item.quantity, item.serving_unit
        )
    except UnitConversionError:
        item.calories_snapshot = None
        item.protein_snapshot_g = None
        item.carbs_snapshot_g = None
        item.fat_snapshot_g = None
    else:
        item.calories_snapshot = calculated["calories"]
        item.protein_snapshot_g = calculated["protein_g"]
        item.carbs_snapshot_g = calculated["carbs_g"]
        item.fat_snapshot_g = calculated["fat_g"]


class MealItemInputSerializer(serializers.Serializer):
    """Validate an individual meal item payload against catalog food and unit engine."""

    id = serializers.UUIDField(required=False)
    food_id = serializers.UUIDField()
    quantity = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01"),
    )
    serving_unit = serializers.CharField(max_length=20)

    def validate(self, attrs):
        food_id = attrs["food_id"]
        food = (
            Food.objects.filter(id=food_id, is_active=True)
            .select_related("nutrition")
            .first()
        )
        if food is None:
            raise serializers.ValidationError(
                {"food_id": ["Referenced food does not exist or is inactive."]}
            )

        try:
            conversion = convert_to_nutrition_basis(
                attrs["quantity"], attrs["serving_unit"], food
            )
        except UnitConversionError as exc:
            raise serializers.ValidationError({"serving_unit": [str(exc)]}) from exc

        attrs["food"] = food
        attrs["serving_unit"] = conversion.normalized_unit
        return attrs


class MealItemPatchSerializer(serializers.Serializer):
    """Validate independent partial updates to an existing meal item."""

    food_id = serializers.UUIDField(required=False)
    quantity = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01"),
        required=False,
    )
    serving_unit = serializers.CharField(max_length=20, required=False)

    def validate(self, attrs):
        instance: MealItem = self.instance
        if instance is None:
            raise serializers.ValidationError(
                "Existing meal item instance is required."
            )

        if not attrs:
            raise serializers.ValidationError(
                {"non_field_errors": ["Provide at least one field to update."]}
            )

        if "food_id" in attrs:
            food = (
                Food.objects.filter(id=attrs["food_id"], is_active=True)
                .select_related("nutrition")
                .first()
            )
            if food is None:
                raise serializers.ValidationError(
                    {"food_id": ["Referenced food does not exist or is inactive."]}
                )
        else:
            food = (
                Food.objects.filter(id=instance.food_id)
                .select_related("nutrition")
                .first()
            )

        quantity = attrs.get("quantity", instance.quantity)
        serving_unit = attrs.get("serving_unit", instance.serving_unit)

        try:
            conversion = convert_to_nutrition_basis(quantity, serving_unit, food)
        except UnitConversionError as exc:
            raise serializers.ValidationError({"serving_unit": [str(exc)]}) from exc

        attrs["food"] = food
        attrs["quantity"] = quantity
        attrs["serving_unit"] = conversion.normalized_unit
        return attrs


class MealItemReadSerializer(serializers.ModelSerializer):
    """Serialize a meal item with food reference and item-level calculated nutrition."""

    food_id = serializers.UUIDField(source="food.id", read_only=True)
    food_name = serializers.SerializerMethodField()
    category_name = serializers.SerializerMethodField()
    nutrition = serializers.SerializerMethodField()

    class Meta:
        model = MealItem
        fields = (
            "id",
            "food_id",
            "food_name",
            "category_name",
            "quantity",
            "serving_unit",
            "nutrition",
            "created_at",
            "updated_at",
        )

    def get_food_name(self, obj: MealItem) -> str:
        return obj.food_name_snapshot or obj.food.name

    def get_category_name(self, obj: MealItem) -> str | None:
        return obj.food.category.name if obj.food.category_id else None

    def get_nutrition(self, obj: MealItem) -> dict:
        calc_map = self.context.get("item_calc_map") or {}
        calc_result = calc_map.get(obj.id) or _compute_item_calc(obj)
        return public_item_nutrition(calc_result)


class MealReadSerializer(serializers.ModelSerializer):
    """Serialize a meal with individual items and meal-level nutrition totals."""

    items = serializers.SerializerMethodField()
    nutrition_totals = serializers.SerializerMethodField()

    class Meta:
        model = Meal
        fields = (
            "id",
            "meal_date",
            "meal_type",
            "recorded_time",
            "notes",
            "items",
            "nutrition_totals",
            "created_at",
            "updated_at",
        )

    def _get_calc_map(self, obj: Meal) -> dict:
        cache_attr = "_cached_item_calcs"
        if not hasattr(obj, cache_attr):
            calcs = {item.id: _compute_item_calc(item) for item in obj.items.all()}
            setattr(obj, cache_attr, calcs)
        return getattr(obj, cache_attr)

    def get_items(self, obj: Meal) -> list[dict]:
        calc_map = self._get_calc_map(obj)
        serializer = MealItemReadSerializer(
            obj.items.all(),
            many=True,
            context={"item_calc_map": calc_map},
        )
        return serializer.data

    def get_nutrition_totals(self, obj: Meal) -> dict:
        calc_map = self._get_calc_map(obj)
        return aggregate_nutrition(calc_map.values())


class MealWriteSerializer(serializers.Serializer):
    """Validate and persist a meal and its items atomically."""

    meal_date = serializers.DateField()
    meal_type = serializers.ChoiceField(choices=MealType.choices)
    recorded_time = serializers.TimeField(required=False, allow_null=True)
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    items = MealItemInputSerializer(many=True)

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("At least one food item is required.")
        return items

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop("items")
        user = self.context["request"].user
        meal = Meal.objects.create(user=user, **validated_data)

        meal_items = [
            MealItem(
                meal=meal,
                food=item["food"],
                quantity=item["quantity"],
                serving_unit=item["serving_unit"],
            )
            for item in items_data
        ]
        for meal_item in meal_items:
            save_meal_item_snapshot(meal_item)
        MealItem.objects.bulk_create(meal_items)
        return (
            Meal.objects.filter(id=meal.id)
            .prefetch_related("items__food__category", "items__food__nutrition")
            .get()
        )

    @transaction.atomic
    def update(self, instance: Meal, validated_data):
        items_data = validated_data.pop("items", None)

        for field in ("meal_date", "meal_type", "recorded_time", "notes"):
            if field in validated_data:
                setattr(instance, field, validated_data[field])
        instance.save()

        if items_data is not None:
            existing_items = {item.id: item for item in instance.items.all()}
            retained_ids = set()

            for item_data in items_data:
                item_id = item_data.get("id")
                if item_id is not None:
                    if item_id not in existing_items:
                        raise serializers.ValidationError(
                            {
                                "items": [
                                    f"Meal item '{item_id}' does not belong to this meal."
                                ]
                            }
                        )
                    existing = existing_items[item_id]
                    existing.food = item_data["food"]
                    existing.quantity = item_data["quantity"]
                    existing.serving_unit = item_data["serving_unit"]
                    save_meal_item_snapshot(existing)
                    existing.save()
                    retained_ids.add(item_id)
                else:
                    created = MealItem(
                        meal=instance,
                        food=item_data["food"],
                        quantity=item_data["quantity"],
                        serving_unit=item_data["serving_unit"],
                    )
                    save_meal_item_snapshot(created)
                    created.save()
                    retained_ids.add(created.id)

            to_delete_ids = [
                existing_id
                for existing_id in existing_items
                if existing_id not in retained_ids
            ]
            if to_delete_ids:
                MealItem.objects.filter(meal=instance, id__in=to_delete_ids).delete()

        return (
            Meal.objects.filter(id=instance.id)
            .prefetch_related("items__food__category", "items__food__nutrition")
            .get()
        )
