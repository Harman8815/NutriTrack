"""API tests for user profile, BMI, and nutrition goals."""

from io import BytesIO
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from PIL import Image
from rest_framework.test import APIClient

User = get_user_model()


def _make_test_image_bytes(fmt="PNG", size=(10, 10), color="red"):
    buffer = BytesIO()
    image = Image.new("RGB", size, color)
    image.save(buffer, format=fmt)
    buffer.seek(0)
    return buffer.read()


class MockUrlResponse:
    """Context-manager-compatible mock for urlopen responses."""

    def __init__(self, content_type="image/png", body=None):
        self.headers = {"Content-Type": content_type}
        self._body = body or _make_test_image_bytes()

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False

    def read(self, n=-1):
        return self._body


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

    def test_profile_personal_and_health_fields(self):
        res = self.client.patch(
            "/api/v1/profile/",
            {
                "date_of_birth": "1996-05-10",
                "location": "London",
                "bio": "Building sustainable nutrition habits.",
                "target_weight_kg": 68,
                "dietary_preferences": ["vegetarian", "high protein"],
                "allergies": ["peanuts"],
            },
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertEqual(data["location"], "London")
        self.assertEqual(data["target_weight_kg"], 68.0)
        self.assertEqual(data["dietary_preferences"], ["vegetarian", "high protein"])

    def test_profile_rejects_non_list_preferences(self):
        res = self.client.patch(
            "/api/v1/profile/",
            {"dietary_preferences": "vegetarian"},
            format="json",
        )
        self.assertEqual(res.status_code, 400)


class ProfileEmptyStateApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="empty-user",
            email="empty@example.com",
            password="Password123!",  # nosec
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def test_profile_get_when_no_profile_exists(self):
        res = self.client.get("/api/v1/profile/")
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertIsNone(data["height_cm"])
        self.assertIsNone(data["bmi"])
        self.assertEqual(data["avatar_url"], "")

    def test_goals_get_when_no_goal_exists(self):
        res = self.client.get("/api/v1/goals/")
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertIsNone(data["daily_calories"])


class ProfileImageViewApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="avatar-user",
            email="avatar@example.com",
            password="Password123!",  # nosec
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def _make_uploaded_image(self, name="avatar.png", fmt="PNG"):
        from io import BytesIO

        from PIL import Image

        buffer = BytesIO()
        Image.new("RGB", (10, 10), "red").save(buffer, format=fmt)
        buffer.seek(0)
        return SimpleUploadedFile(name, buffer.read(), content_type="image/png")

    def test_patch_with_image_file_updates_avatar(self):

        image = self._make_uploaded_image()
        res = self.client.patch(
            "/api/v1/profile/image/",
            {"image": image},
            format="multipart",
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertTrue(data["avatar_url"].endswith(".webp"))

    def test_patch_with_image_url_updates_avatar(self):
        with patch("profiles.services.urlopen", return_value=MockUrlResponse()):
            res = self.client.patch(
                "/api/v1/profile/image/",
                {"image_url": "http://example.com/avatar.png"},
                format="json",
            )
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertEqual(data["avatar_url"], "http://example.com/avatar.png")

    def test_patch_with_both_image_and_url_returns_400(self):
        image = self._make_uploaded_image()
        res = self.client.patch(
            "/api/v1/profile/image/",
            {"image": image, "image_url": "http://example.com/avatar.png"},
            format="multipart",
        )
        self.assertEqual(res.status_code, 400)

    def test_patch_with_neither_returns_400(self):
        res = self.client.patch(
            "/api/v1/profile/image/",
            {},
            format="json",
        )
        self.assertEqual(res.status_code, 400)

    def test_delete_removes_avatar(self):
        with patch("profiles.services.urlopen", return_value=MockUrlResponse()):
            self.client.patch(
                "/api/v1/profile/image/",
                {"image_url": "http://example.com/avatar.png"},
                format="json",
            )

        res = self.client.delete("/api/v1/profile/image/")
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertEqual(data["avatar_url"], "")
