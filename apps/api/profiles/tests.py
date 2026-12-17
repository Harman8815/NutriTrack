"""API tests for user profile, BMI, and nutrition goals."""

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

User = get_user_model()


class ProfileAndGoalsApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="bob",
            email="bob@example.com",
            password="Password123!",  # nosec
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def test_profile_update_and_bmi(self):
        res = self.client.put(
            "/api/v1/profile/",
            {
                "height_cm": 175,
                "weight_kg": 70,
                "age": 30,
                "activity_level": "moderate",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertEqual(data["bmi"]["value"], 22.86)

    def test_profile_rejects_out_of_range_measurements(self):
        res = self.client.patch(
            "/api/v1/profile/",
            {"height_cm": 10},
            format="json",
        )
        self.assertEqual(res.status_code, 400)
        self.assertFalse(res.json()["success"])

    def test_goals_update_and_retrieve(self):
        res = self.client.put(
            "/api/v1/goals/",
            {
                "daily_calories": 2200,
                "protein_g": 160,
                "carbs_g": 240,
                "fat_g": 70,
            },
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["data"]["daily_calories"], 2200.0)
