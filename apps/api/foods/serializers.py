"""Serializers for food catalog listing, nutrition preview, and updates."""

from decimal import Decimal

from rest_framework import serializers

from foods.models import Food, FoodCategory, FoodNutrition
from foods.scaling import NUTRITION_FIELDS, compute_nutrition_scaling
from nutrition.units import UNIT_CHOICES, get_supported_units_for_food


class FoodCategorySerializer(serializers.ModelSerializer):
    """Serializer for food category metadata."""

    class Meta:
        model = FoodCategory
        fields = ("id", "name", "slug", "description")


class FoodNutritionSummarySerializer(serializers.ModelSerializer):
    """Compact macronutrient and serving basis summary for catalog list views."""

    class Meta:
        model = FoodNutrition
        fields = (
            "serving_quantity",
            "serving_unit",
            "calories",
            "protein_g",
            "carbs_g",
            "fat_g",
        )


class FoodNutritionDetailSerializer(serializers.ModelSerializer):
    """Full macronutrient and micronutrient profile for food preview dialog."""

    class Meta:
        model = FoodNutrition
        fields = (
            "serving_quantity",
            "serving_unit",
            "calories",
            "protein_g",
            "carbs_g",
            "fat_g",
            "fiber_g",
            "sugar_g",
            "saturated_fat_g",
            "sodium_mg",
            "potassium_mg",
            "cholesterol_mg",
            "calcium_mg",
            "iron_mg",
            "vitamin_a_mcg",
            "vitamin_c_mg",
            "vitamin_d_mcg",
            "vitamin_e_mg",
            "vitamin_k_mcg",
            "thiamin_mg",
            "riboflavin_mg",
            "niacin_mg",
            "vitamin_b6_mg",
            "folate_mcg",
            "vitamin_b12_mcg",
            "magnesium_mg",
            "phosphorus_mg",
            "zinc_mg",
            "selenium_mcg",
            "updated_at",
        )


def _empty_nutrition() -> dict[str, float | None]:
    return {field: None for field in NUTRITION_FIELDS}


class FoodListSerializer(serializers.ModelSerializer):
    """Catalog food summary serializer."""

    category = FoodCategorySerializer(read_only=True)
    nutrition_summary = FoodNutritionSummarySerializer(
        source="nutrition", read_only=True
    )
    supported_units = serializers.SerializerMethodField()
    is_favorite = serializers.SerializerMethodField()

    class Meta:
        model = Food
        fields = (
            "id",
            "name",
            "fullname",
            "image",
            "brand",
            "cuisine",
            "dietary_type",
            "source",
            "category",
            "default_serving_size",
            "default_serving_unit",
            "gram_equivalent",
            "ml_equivalent",
            "supported_units",
            "nutrition_summary",
            "is_favorite",
        )

    def get_supported_units(self, obj: Food) -> list[str]:
        return get_supported_units_for_food(obj)

    def get_is_favorite(self, obj: Food) -> bool:
        return bool(getattr(obj, "is_favorite", False))


class FoodDetailSerializer(serializers.ModelSerializer):
    """Detailed food and nutrition preview with scaled serving views."""

    category = FoodCategorySerializer(read_only=True)
    nutrition = FoodNutritionDetailSerializer(read_only=True)
    supported_units = serializers.SerializerMethodField()
    nutrition_per_100g = serializers.SerializerMethodField()
    nutrition_per_serving = serializers.SerializerMethodField()

    class Meta:
        model = Food
        fields = (
            "id",
            "name",
            "fullname",
            "image",
            "best_enjoyed",
            "brand",
            "cuisine",
            "dietary_type",
            "source",
            "category",
            "default_serving_size",
            "default_serving_unit",
            "gram_equivalent",
            "ml_equivalent",
            "description",
            "supported_units",
            "nutrition",
            "nutrition_per_100g",
            "nutrition_per_serving",
            "created_at",
            "updated_at",
        )

    def get_supported_units(self, obj: Food) -> list[str]:
        return get_supported_units_for_food(obj)

    def _nutrition(self, obj: Food):
        return getattr(obj, "nutrition", None)

    def get_nutrition_per_100g(self, obj: Food) -> dict[str, float | None]:
        nutrition = self._nutrition(obj)
        if nutrition is None:
            return _empty_nutrition()
        return compute_nutrition_scaling(obj, nutrition)["per_100g"]

    def get_nutrition_per_serving(self, obj: Food) -> dict[str, float | None]:
        nutrition = self._nutrition(obj)
        if nutrition is None:
            return _empty_nutrition()
        return compute_nutrition_scaling(obj, nutrition)["per_serving"]


def _build_nutrition_update_serializer():
    namespace = {
        "serving_quantity": serializers.DecimalField(
            max_digits=10,
            decimal_places=2,
            min_value=Decimal("0.01"),
            required=False,
        ),
        "serving_unit": serializers.ChoiceField(choices=UNIT_CHOICES, required=False),
    }
    for field_name in NUTRITION_FIELDS:
        namespace[field_name] = serializers.DecimalField(
            max_digits=12,
            decimal_places=4,
            min_value=Decimal(0),
            required=False,
            allow_null=True,
        )
    return type("FoodNutritionUpdateSerializer", (serializers.Serializer,), namespace)


FoodNutritionUpdateSerializer = _build_nutrition_update_serializer()


class FoodUpdateSerializer(serializers.Serializer):
    """Validates tile-wise edits to food metadata, serving, and nutrition."""

    name = serializers.CharField(max_length=200, required=False, allow_blank=False)
    brand = serializers.CharField(
        max_length=150, required=False, allow_blank=True, allow_null=True
    )
    category = serializers.CharField(
        max_length=100, required=False, allow_blank=True
    )  # category slug
    cuisine = serializers.CharField(max_length=100, required=False, allow_blank=True)
    dietary_type = serializers.ChoiceField(
        choices=(
            ("", "Unspecified"),
            ("vegetarian", "Vegetarian"),
            ("vegan", "Vegan"),
            ("non_vegetarian", "Non-vegetarian"),
        ),
        required=False,
    )
    description = serializers.CharField(
        required=False, allow_blank=True, max_length=2000
    )
    best_enjoyed = serializers.CharField(
        required=False, allow_blank=True, max_length=2000
    )
    default_serving_size = serializers.DecimalField(
        max_digits=10, decimal_places=2, min_value=Decimal("0.01"), required=False
    )
    default_serving_unit = serializers.ChoiceField(choices=UNIT_CHOICES, required=False)
    gram_equivalent = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01"),
        required=False,
        allow_null=True,
    )
    ml_equivalent = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01"),
        required=False,
        allow_null=True,
    )
    nutrition = FoodNutritionUpdateSerializer(required=False)
