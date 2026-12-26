"""API tests for food catalog listing, search, filtering, and detail preview."""

from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

User = get_user_model()

from foods.models import Food, FoodCategory, FoodNutrition


class FoodCatalogApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="food-user",
            email="food@example.com",
            password="Password123!",  # nosec: test-only credential
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)
        fruit = FoodCategory.objects.create(name="Fruit", slug="fruit")
        protein = FoodCategory.objects.create(name="Protein", slug="protein")

        apple = Food.objects.create(
            category=fruit,
            name="Apple",
            default_serving_size=Decimal(1),
            default_serving_unit="piece",
            gram_equivalent=Decimal(182),
        )
        FoodNutrition.objects.create(
            food=apple,
            serving_quantity=Decimal(100),
            serving_unit="g",
            calories=Decimal(52),
            protein_g=Decimal("0.3"),
            carbs_g=Decimal("13.8"),
            fat_g=Decimal("0.2"),
            fiber_g=Decimal("2.4"),
        )
        self.apple = apple

        salmon = Food.objects.create(
            category=protein,
            name="Salmon",
            default_serving_size=Decimal(100),
            default_serving_unit="g",
        )
        FoodNutrition.objects.create(
            food=salmon,
            serving_quantity=Decimal(100),
            serving_unit="g",
            calories=Decimal(206),
            protein_g=Decimal("22.1"),
            carbs_g=Decimal(0),
            fat_g=Decimal("12.4"),
        )

    def test_list_search_filter_and_detail(self):
        res = self.client.get("/api/v1/foods/?search=app&category=fruit")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertTrue(body["success"])
        self.assertEqual(len(body["data"]), 1)
        self.assertEqual(body["data"][0]["name"], "Apple")

        detail_res = self.client.get(f"/api/v1/foods/{self.apple.id}/")
        self.assertEqual(detail_res.status_code, 200)
        self.assertEqual(detail_res.json()["data"]["nutrition"]["fiber_g"], 2.4)

        missing_res = self.client.get("/api/v1/foods/not-a-real-id/")
        self.assertEqual(missing_res.status_code, 404)
        self.assertFalse(missing_res.json()["success"])

    def test_metadata_filters_and_favorite_management(self):
        self.apple.cuisine = "American"
        self.apple.dietary_type = "vegetarian"
        self.apple.source = "verified"
        self.apple.save(update_fields=["cuisine", "dietary_type", "source"])

        filtered = self.client.get(
            "/api/v1/foods/?cuisine=American&dietary_type=vegetarian&sort=calories_desc"
        )
        self.assertEqual(filtered.status_code, 200)

        favorite = self.client.put(
            f"/api/v1/foods/{self.apple.id}/favorite/",
            {},
            format="json",
        )
        self.assertEqual(favorite.status_code, 200)
        self.assertTrue(favorite.json()["data"]["is_favorite"])

        removed = self.client.delete(f"/api/v1/foods/{self.apple.id}/favorite/")
        self.assertEqual(removed.status_code, 200)
        self.assertFalse(removed.json()["data"]["is_favorite"])
