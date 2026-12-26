"""Serializers for food catalog listing and nutrition preview endpoints."""

from rest_framework import serializers

from foods.models import Food, FoodCategory, FoodNutrition
from nutrition.units import get_supported_units_for_food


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
            "updated_at",
        )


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
    """Detailed food and nutrition preview serializer."""

    category = FoodCategorySerializer(read_only=True)
    nutrition = FoodNutritionDetailSerializer(read_only=True)
    supported_units = serializers.SerializerMethodField()

    class Meta:
        model = Food
        fields = (
            "id",
            "name",
            "fullname",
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
            "created_at",
            "updated_at",
        )

    def get_supported_units(self, obj: Food) -> list[str]:
        return get_supported_units_for_food(obj)
