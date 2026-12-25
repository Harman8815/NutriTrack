"""Serializers for user profile, BMI, and nutrition target endpoints."""

from decimal import Decimal

from rest_framework import serializers

from nutrition.bmi import calculate_bmi
from profiles.models import NutritionGoal, UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    """Validate and serialize user profile attributes with metric units and computed BMI."""

    bmi = serializers.SerializerMethodField()
    units = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = (
            "height_cm",
            "weight_kg",
            "age",
            "biological_sex",
            "activity_level",
            "date_of_birth",
            "location",
            "bio",
            "target_weight_kg",
            "dietary_preferences",
            "allergies",
            "avatar_url",
            "units",
            "bmi",
            "updated_at",
        )
        read_only_fields = ("units", "bmi", "updated_at", "avatar_url")
        extra_kwargs = {
            "height_cm": {
                "required": False,
                "allow_null": True,
                "min_value": Decimal("50.00"),
                "max_value": Decimal("300.00"),
            },
            "weight_kg": {
                "required": False,
                "allow_null": True,
                "min_value": Decimal("20.00"),
                "max_value": Decimal("500.00"),
            },
            "age": {
                "required": False,
                "allow_null": True,
                "min_value": 1,
                "max_value": 130,
            },
            "biological_sex": {"required": False, "allow_null": True},
            "activity_level": {"required": False, "allow_null": True},
            "date_of_birth": {"required": False, "allow_null": True},
            "location": {"required": False, "allow_blank": True, "max_length": 150},
            "bio": {"required": False, "allow_blank": True, "max_length": 500},
            "target_weight_kg": {
                "required": False,
                "allow_null": True,
                "min_value": Decimal("20.00"),
                "max_value": Decimal("500.00"),
            },
            "dietary_preferences": {"required": False},
            "allergies": {"required": False},
        }

    def get_bmi(self, obj: UserProfile) -> dict | None:
        return calculate_bmi(obj.height_cm, obj.weight_kg)

    def get_units(self, obj: UserProfile) -> dict[str, str]:
        return {"height": "cm", "weight": "kg"}

    def validate_dietary_preferences(self, value):
        return self._validate_string_list(value, "dietary preferences")

    def validate_allergies(self, value):
        return self._validate_string_list(value, "allergies")

    def _validate_string_list(self, value, field_name: str):
        if not isinstance(value, list):
            raise serializers.ValidationError(f"{field_name} must be a list.")
        cleaned = []
        for item in value:
            if not isinstance(item, str):
                raise serializers.ValidationError(
                    f"{field_name} must contain only strings."
                )
            item = item.strip()
            if item:
                cleaned.append(item)
        return list(dict.fromkeys(cleaned))


class NutritionGoalSerializer(serializers.ModelSerializer):
    """Validate and serialize daily calorie and macronutrient targets."""

    units = serializers.SerializerMethodField()

    class Meta:
        model = NutritionGoal
        fields = (
            "daily_calories",
            "protein_g",
            "carbs_g",
            "fat_g",
            "units",
            "updated_at",
        )
        read_only_fields = ("units", "updated_at")
        extra_kwargs = {
            "daily_calories": {
                "required": False,
                "allow_null": True,
                "min_value": Decimal("0.00"),
                "max_value": Decimal("15000.00"),
            },
            "protein_g": {
                "required": False,
                "allow_null": True,
                "min_value": Decimal("0.00"),
                "max_value": Decimal("1000.00"),
            },
            "carbs_g": {
                "required": False,
                "allow_null": True,
                "min_value": Decimal("0.00"),
                "max_value": Decimal("2000.00"),
            },
            "fat_g": {
                "required": False,
                "allow_null": True,
                "min_value": Decimal("0.00"),
                "max_value": Decimal("1000.00"),
            },
        }

    def get_units(self, obj: NutritionGoal) -> dict[str, str]:
        return {
            "daily_calories": "kcal",
            "protein_g": "g",
            "carbs_g": "g",
            "fat_g": "g",
        }
