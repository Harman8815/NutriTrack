"""Unit tests for nutrition calculations, unit conversions, BMI, and daily summaries."""

from datetime import date
from decimal import Decimal
from types import SimpleNamespace

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from foods.models import Food, FoodCategory, FoodNutrition
from meals.models import Meal, MealItem
from nutrition.bmi import calculate_bmi
from nutrition.calculator import aggregate_nutrition, calculate_item_nutrition
from nutrition.units import UnitConversionError, convert_to_nutrition_basis
from profiles.models import NutritionGoal, UserProfile

User = get_user_model()


class UnitConversionTests(TestCase):
    def _make_food(
        self,
        default_size="100",
        default_unit="g",
        basis_size="100",
        basis_unit="g",
        gram_eq=None,
        ml_eq=None,
    ):
        return SimpleNamespace(
            name="Test Food",
            default_serving_size=Decimal(default_size),
            default_serving_unit=default_unit,
            gram_equivalent=Decimal(gram_eq) if gram_eq is not None else None,
            ml_equivalent=Decimal(ml_eq) if ml_eq is not None else None,
            nutrition=SimpleNamespace(
                serving_quantity=Decimal(basis_size),
                serving_unit=basis_unit,
                calories=Decimal(200),
                protein_g=Decimal(10),
                carbs_g=Decimal(20),
                fat_g=Decimal(5),
            ),
        )

    def test_weight_conversion(self):
        food = self._make_food()
        result = convert_to_nutrition_basis("250", "g", food)
        self.assertEqual(result.serving_multiplier, Decimal("2.5"))

        kg_result = convert_to_nutrition_basis("0.5", "kg", food)
        self.assertEqual(kg_result.serving_multiplier, Decimal(5))

    def test_serving_conversion_with_gram_equivalent(self):
        food = self._make_food(default_size="1", default_unit="piece", gram_eq="182")
        result = convert_to_nutrition_basis("2", "piece", food)
        self.assertEqual(result.serving_multiplier, Decimal("3.64"))

    def test_incompatible_unit_raises(self):
        food = self._make_food()
        with self.assertRaises(UnitConversionError):
            convert_to_nutrition_basis("1", "cup", food)

    def test_missing_nutrient_is_not_treated_as_zero(self):
        food = self._make_food()
        food.nutrition.protein_g = None
        item_calc = calculate_item_nutrition(food, "100", "g")
        self.assertIsNone(item_calc["protein_g"])
        self.assertTrue(item_calc["has_missing_values"])
        self.assertIn("protein_g", item_calc["missing_fields"])

        totals = aggregate_nutrition([item_calc])
        self.assertIsNone(totals["protein_g"])
        self.assertEqual(totals["calories"], 200.0)


class BmiCalculationTests(TestCase):
    def test_valid_bmi(self):
        result = calculate_bmi(175, 70)
        self.assertIsNotNone(result)
        self.assertEqual(result["value"], 22.86)
        self.assertEqual(result["category"], "normal")

    def test_missing_or_invalid_measurements_return_none(self):
        self.assertIsNone(calculate_bmi(None, 70))
        self.assertIsNone(calculate_bmi(175, None))
        self.assertIsNone(calculate_bmi(0, 70))
        self.assertIsNone(calculate_bmi(175, -10))


class DashboardSummaryApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="alice",
            email="alice@example.com",
            password="Password123!",  # nosec
        )
        self.client.force_authenticate(user=self.user)
        category = FoodCategory.objects.create(name="Protein", slug="protein")
        self.food = Food.objects.create(
            category=category,
            name="Chicken",
            default_serving_size=Decimal(100),
            default_serving_unit="g",
        )
        FoodNutrition.objects.create(
            food=self.food,
            serving_quantity=Decimal(100),
            serving_unit="g",
            calories=Decimal(165),
            protein_g=Decimal(31),
            carbs_g=Decimal(0),
            fat_g=Decimal("3.6"),
        )

    def test_summary_without_goals_or_meals(self):
        res = self.client.get("/api/v1/dashboard/daily-summary/?date=2026-12-09")
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertEqual(data["consumed"]["calories"], 0.0)
        self.assertIsNone(data["targets"])
        self.assertIsNone(data["remaining"])

    def test_summary_with_meals_goals_and_profile(self):
        NutritionGoal.objects.create(
            user=self.user,
            daily_calories=Decimal(2000),
            protein_g=Decimal(150),
            carbs_g=Decimal(200),
            fat_g=Decimal(65),
        )
        UserProfile.objects.create(
            user=self.user,
            height_cm=Decimal(180),
            weight_kg=Decimal(81),
        )
        meal = Meal.objects.create(
            user=self.user,
            meal_date=date(2026, 12, 9),
            meal_type="lunch",
        )
        MealItem.objects.create(
            meal=meal,
            food=self.food,
            quantity=Decimal(200),
            serving_unit="g",
        )
        res = self.client.get("/api/v1/dashboard/daily-summary/?date=2026-12-09")
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertEqual(data["consumed"]["calories"], 330.0)
        self.assertEqual(data["remaining"]["calories"], 1670.0)
        self.assertEqual(data["exceeded"]["calories"], 0.0)
        self.assertEqual(data["bmi"]["value"], 25.0)
