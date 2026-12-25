"""API tests for meal tracking ownership, atomic creation, and item edits."""

from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import TestCase
from rest_framework.test import APIClient

from foods.models import Food, FoodCategory, FoodNutrition
from meals.models import Meal

User = get_user_model()


class MealApiTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            username="owner",
            email="owner@example.com",
            password="Password123!",  # nosec
        )
        self.other = User.objects.create_user(
            username="other",
            email="other@example.com",
            password="Password123!",  # nosec
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.owner)
        cache.clear()

        category = FoodCategory.objects.create(name="Grain", slug="grain")
        self.oats = Food.objects.create(
            category=category,
            name="Oats",
            default_serving_size=Decimal(40),
            default_serving_unit="g",
            gram_equivalent=Decimal(40),
        )
        FoodNutrition.objects.create(
            food=self.oats,
            serving_quantity=Decimal(100),
            serving_unit="g",
            calories=Decimal(380),
            protein_g=Decimal(13),
            carbs_g=Decimal(68),
            fat_g=Decimal("6.5"),
        )

    def test_atomic_meal_creation_rolls_back_on_invalid_item(self):
        res = self.client.post(
            "/api/v1/meals/",
            {
                "meal_date": "2026-12-09",
                "meal_type": "breakfast",
                "items": [
                    {"food_id": str(self.oats.id), "quantity": 50, "serving_unit": "g"},
                    {
                        "food_id": str(self.oats.id),
                        "quantity": 1,
                        "serving_unit": "cup",
                    },
                ],
            },
            format="json",
        )
        self.assertEqual(res.status_code, 400)
        self.assertEqual(Meal.objects.count(), 0)

    def test_create_update_item_and_ownership(self):
        create_res = self.client.post(
            "/api/v1/meals/",
            {
                "meal_date": "2026-12-09",
                "meal_type": "breakfast",
                "recorded_time": "08:30:00",
                "items": [
                    {"food_id": str(self.oats.id), "quantity": 50, "serving_unit": "g"},
                ],
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, 201)
        meal_data = create_res.json()["data"]
        meal_id = meal_data["id"]
        item_id = meal_data["items"][0]["id"]
        self.assertEqual(meal_data["nutrition_totals"]["calories"], 190.0)

        # Update individual item quantity independently
        patch_res = self.client.patch(
            f"/api/v1/meals/{meal_id}/items/{item_id}/",
            {"quantity": 100},
            format="json",
        )
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(
            patch_res.json()["data"]["nutrition_totals"]["calories"], 380.0
        )

        # Other user cannot read or delete this meal
        other_client = APIClient()
        other_client.force_authenticate(user=self.other)
        self.assertEqual(other_client.get(f"/api/v1/meals/{meal_id}/").status_code, 404)
        self.assertEqual(
            other_client.delete(f"/api/v1/meals/{meal_id}/").status_code, 404
        )

    def test_meal_creation_refreshes_cached_daily_history_and_list(self):
        date = "2026-12-09"

        cached_empty = self.client.get(f"/api/v1/meals/daily/?date={date}")
        self.assertEqual(cached_empty.status_code, 200)
        self.assertEqual(cached_empty.json()["data"]["meals"], [])

        create_res = self.client.post(
            "/api/v1/meals/",
            {
                "meal_date": date,
                "meal_type": "breakfast",
                "items": [
                    {"food_id": str(self.oats.id), "quantity": 50, "serving_unit": "g"},
                ],
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, 201)

        refreshed = self.client.get(f"/api/v1/meals/daily/?date={date}")
        self.assertEqual(refreshed.status_code, 200)
        self.assertEqual(len(refreshed.json()["data"]["meals"]), 1)

        listed = self.client.get(f"/api/v1/meals/?date={date}")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(len(listed.json()["data"]), 1)
        self.assertEqual(listed.json()["meta"]["pagination"]["count"], 1)

    def test_item_update_refreshes_cached_meal_detail(self):
        create_res = self.client.post(
            "/api/v1/meals/",
            {
                "meal_date": "2026-12-09",
                "meal_type": "breakfast",
                "items": [
                    {"food_id": str(self.oats.id), "quantity": 50, "serving_unit": "g"},
                ],
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, 201)
        meal_id = create_res.json()["data"]["id"]
        item_id = create_res.json()["data"]["items"][0]["id"]

        cached_detail = self.client.get(f"/api/v1/meals/{meal_id}/")
        self.assertEqual(cached_detail.status_code, 200)
        self.assertEqual(
            cached_detail.json()["data"]["nutrition_totals"]["calories"], 190.0
        )

        patch_res = self.client.patch(
            f"/api/v1/meals/{meal_id}/items/{item_id}/",
            {"quantity": 100},
            format="json",
        )
        self.assertEqual(patch_res.status_code, 200)

        refreshed = self.client.get(f"/api/v1/meals/{meal_id}/")
        self.assertEqual(refreshed.status_code, 200)
        self.assertEqual(
            refreshed.json()["data"]["nutrition_totals"]["calories"], 380.0
        )

    def test_catalog_edit_does_not_rewrite_historical_nutrition(self):
        create_res = self.client.post(
            "/api/v1/meals/",
            {
                "meal_date": "2026-12-09",
                "meal_type": "breakfast",
                "items": [
                    {"food_id": str(self.oats.id), "quantity": 50, "serving_unit": "g"},
                ],
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, 201)

        nutrition = self.oats.nutrition
        nutrition.calories = Decimal(999)
        nutrition.save(update_fields=["calories"])

        meal_id = create_res.json()["data"]["id"]
        detail_res = self.client.get(f"/api/v1/meals/{meal_id}/")
        self.assertEqual(detail_res.status_code, 200)
        item = detail_res.json()["data"]["items"][0]
        self.assertEqual(item["nutrition"]["calories"], 190.0)

    def test_duplicate_meal_and_copy_day(self):
        create_res = self.client.post(
            "/api/v1/meals/",
            {
                "meal_date": "2026-12-09",
                "meal_type": "lunch",
                "items": [
                    {"food_id": str(self.oats.id), "quantity": 40, "serving_unit": "g"},
                ],
            },
            format="json",
        )
        meal_id = create_res.json()["data"]["id"]

        duplicate_res = self.client.post(
            f"/api/v1/meals/{meal_id}/duplicate/",
            {"meal_date": "2026-12-10"},
            format="json",
        )
        self.assertEqual(duplicate_res.status_code, 201)

        copy_res = self.client.post(
            "/api/v1/meals/copy-day/",
            {"source_date": "2026-12-09", "target_date": "2026-12-11"},
            format="json",
        )
        self.assertEqual(copy_res.status_code, 201)
        self.assertEqual(copy_res.json()["data"]["copied_meals"], 1)
