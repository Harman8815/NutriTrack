"""Tests for development-only data generation."""

from datetime import timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from health_app.views import DEMO_SEED_NOTE
from meals.models import Meal, MealItem
from metrics.models import HealthMetric
from profiles.models import NutritionGoal, UserProfile

User = get_user_model()


class DevelopmentDataSeedTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="seed-test",
            email="seed-test@example.com",
            password="NotARealPassword123!",  # nosec: test-only credential
        )
        self.client.force_authenticate(user=self.user)

    @override_settings(DEBUG=True)
    def test_seed_creates_an_idempotent_365_day_dataset(self):
        response = self.client.post("/api/v1/dev/seed/", {}, format="json")

        self.assertEqual(response.status_code, 200)
        payload = response.json()["data"]
        today = timezone.localdate()
        first_day = today - timedelta(days=364)

        self.assertEqual(payload["days"], 365)
        self.assertEqual(payload["from_date"], first_day.isoformat())
        self.assertEqual(payload["through_date"], today.isoformat())
        self.assertGreaterEqual(payload["foods"], 15)
        self.assertEqual(payload["created_counts"]["meals"], 365 * 3)
        self.assertEqual(payload["created_counts"]["meal_items"], 365 * 3 * 2)
        self.assertEqual(payload["created_counts"]["metrics"], 365 * 3)
        self.assertEqual(
            Meal.objects.filter(
                user=self.user,
                meal_date__range=(first_day, today),
                notes=DEMO_SEED_NOTE,
            ).count(),
            365 * 3,
        )
        self.assertEqual(
            MealItem.objects.filter(meal__user=self.user).count(),
            365 * 3 * 2,
        )
        self.assertEqual(
            HealthMetric.objects.filter(
                user=self.user,
                date__range=(first_day, today),
                notes=DEMO_SEED_NOTE,
            ).count(),
            365 * 3,
        )
        self.assertTrue(UserProfile.objects.filter(user=self.user).exists())
        self.assertTrue(NutritionGoal.objects.filter(user=self.user).exists())

        repeated_response = self.client.post(
            "/api/v1/dev/seed/",
            {},
            format="json",
        )
        self.assertEqual(repeated_response.status_code, 200)
        repeated_counts = repeated_response.json()["data"]["created_counts"]
        self.assertEqual(repeated_counts["meals"], 0)
        self.assertEqual(repeated_counts["meal_items"], 0)
        self.assertEqual(repeated_counts["metrics"], 0)
        self.assertEqual(
            Meal.objects.filter(user=self.user, notes=DEMO_SEED_NOTE).count(),
            365 * 3,
        )

    @override_settings(DEBUG=False)
    def test_seed_is_disabled_outside_debug_mode(self):
        response = self.client.post("/api/v1/dev/seed/", {}, format="json")

        self.assertEqual(response.status_code, 404)
        self.assertFalse(Meal.objects.filter(user=self.user).exists())
        self.assertFalse(HealthMetric.objects.filter(user=self.user).exists())
