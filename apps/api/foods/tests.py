"""API tests for food catalog listing, search, filtering, and detail preview."""

import io
import socket
import tempfile
from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from PIL import Image
from rest_framework.test import APIClient

User = get_user_model()

from foods import image_utils
from foods.models import Food, FoodCategory, FoodNutrition
from foods.scaling import compute_nutrition_scaling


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


class FoodFullnameTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="fullname-user",
            email="fullname@example.com",
            password="Password123!",  # nosec: test-only credential
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)
        self.fruit = FoodCategory.objects.create(name="Fruit", slug="fruit")

    def _make_food(self, name):
        food = Food.objects.create(
            category=self.fruit,
            name=name,
            default_serving_size=Decimal(100),
            default_serving_unit="g",
        )
        FoodNutrition.objects.create(
            food=food,
            serving_quantity=Decimal(100),
            serving_unit="g",
            calories=Decimal(100),
            protein_g=Decimal(10),
            carbs_g=Decimal(20),
            fat_g=Decimal(5),
        )
        return food

    def test_generate_fullname_from_name(self):
        food = self._make_food("Chicken Breast")
        self.assertEqual(food.fullname, "chicken_breast")

    def test_fullname_unique_with_suffix(self):
        first = self._make_food("Chicken Breast")
        second = self._make_food("Chicken Breast")
        self.assertEqual(first.fullname, "chicken_breast")
        self.assertEqual(second.fullname, "chicken_breast_2")

    def test_fullname_regenerates_on_name_change(self):
        food = self._make_food("Apple")
        self.assertEqual(food.fullname, "apple")
        food.name = "Apple Pie"
        food.save()
        self.assertEqual(food.fullname, "apple_pie")

    def test_detail_lookup_by_fullname(self):
        food = self._make_food("Brown Rice")
        res = self.client.get(f"/api/v1/foods/{food.fullname}/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["data"]["fullname"], "brown_rice")
        self.assertEqual(res.json()["data"]["name"], "Brown Rice")

    def test_detail_backward_compat_by_uuid(self):
        food = self._make_food("Banana")
        res = self.client.get(f"/api/v1/foods/{food.id}/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["data"]["fullname"], "banana")

    def test_list_includes_fullname(self):
        self._make_food("Whole Milk")
        res = self.client.get("/api/v1/foods/?search=milk")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["data"][0]["fullname"], "whole_milk")

    def test_favorite_by_fullname(self):
        food = self._make_food("Eggs")
        put = self.client.put(
            f"/api/v1/foods/{food.fullname}/favorite/", {}, format="json"
        )
        self.assertEqual(put.status_code, 200)
        self.assertTrue(put.json()["data"]["is_favorite"])

        deleted = self.client.delete(f"/api/v1/foods/{food.fullname}/favorite/")
        self.assertEqual(deleted.status_code, 200)
        self.assertFalse(deleted.json()["data"]["is_favorite"])


class FoodImageValidationTests(TestCase):
    def _png_bytes(self):
        image = Image.new("RGB", (40, 30), (40, 120, 80))
        content = io.BytesIO()
        image.save(content, format="PNG")
        return content.getvalue()

    def test_upload_checks_mime_and_converts_valid_content_to_webp(self):
        uploaded = SimpleUploadedFile(
            "food.png", self._png_bytes(), content_type="image/png"
        )
        converted = image_utils.process_uploaded_file(uploaded)
        with Image.open(io.BytesIO(converted)) as image:
            self.assertEqual(image.format, "WEBP")

        mismatched = SimpleUploadedFile(
            "food.png", self._png_bytes(), content_type="text/html"
        )
        with self.assertRaises(image_utils.ImageValidationError):
            image_utils.process_uploaded_file(mismatched)

        missing_mime = SimpleUploadedFile("food.png", self._png_bytes())
        missing_mime.content_type = None
        with self.assertRaises(image_utils.ImageValidationError):
            image_utils.process_uploaded_file(missing_mime)

    def test_upload_rejects_oversized_content_and_dimensions(self):
        oversized = SimpleUploadedFile(
            "large.png",
            b"x" * (image_utils.MAX_FILE_BYTES + 1),
            content_type="image/png",
        )
        with self.assertRaises(image_utils.ImageValidationError):
            image_utils.process_uploaded_file(oversized)

        image_buffer = io.BytesIO()
        Image.new("RGB", (image_utils.MAX_SIDE + 1, 30)).save(
            image_buffer, format="PNG"
        )
        wide_image = SimpleUploadedFile(
            "wide.png", image_buffer.getvalue(), content_type="image/png"
        )
        with self.assertRaises(image_utils.ImageValidationError):
            image_utils.process_uploaded_file(wide_image)

    def test_remote_url_rejects_private_addresses_before_connecting(self):
        private_info = (socket.AF_INET, socket.SOCK_STREAM, 6, "", ("127.0.0.1", 80))
        with (
            patch("foods.image_utils.socket.getaddrinfo", return_value=[private_info]),
            patch("foods.image_utils._fetch_http_response") as fetch,
            self.assertRaises(image_utils.ImageValidationError),
        ):
            image_utils._fetch_bytes("http://example.test/food.png")
        fetch.assert_not_called()

    def test_remote_redirect_target_is_resolved_and_revalidated(self):
        public_info = (socket.AF_INET, socket.SOCK_STREAM, 6, "", ("93.184.216.34", 80))
        private_info = (socket.AF_INET, socket.SOCK_STREAM, 6, "", ("10.0.0.5", 80))
        with (
            patch(
                "foods.image_utils.socket.getaddrinfo",
                side_effect=[[public_info], [private_info]],
            ),
            patch(
                "foods.image_utils._fetch_http_response",
                return_value=(302, "http://private.test/image.png", "", b""),
            ) as fetch,
            self.assertRaises(image_utils.ImageValidationError),
        ):
            image_utils._fetch_bytes("http://public.test/image.png")
        self.assertEqual(fetch.call_count, 1)


class FoodEditingApiTests(TestCase):
    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user(
            username="editor",
            email="editor@example.com",
            password="Password123!",  # nosec: test-only credential
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)
        self.fruit = FoodCategory.objects.create(name="Fruit", slug="fruit")
        self.grain = FoodCategory.objects.create(name="Grain", slug="grain")
        self.food = Food.objects.create(
            category=self.fruit,
            name="Pear",
            default_serving_size=Decimal(100),
            default_serving_unit="g",
        )

    def test_edit_updates_metadata_serving_and_nullable_micronutrients(self):
        FoodNutrition.objects.create(
            food=self.food,
            serving_quantity=Decimal(100),
            serving_unit="g",
            calories=Decimal(57),
        )
        response = self.client.patch(
            f"/api/v1/foods/{self.food.fullname}/edit/",
            {
                "name": "Conference Pear",
                "category": "grain",
                "description": "A ripe pear.",
                "default_serving_size": "150",
                "default_serving_unit": "g",
                "nutrition": {
                    "calories": "85.5",
                    "magnesium_mg": "7.2",
                    "zinc_mg": None,
                },
            },
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()["data"]
        self.assertEqual(data["name"], "Conference Pear")
        self.assertEqual(data["category"]["slug"], "grain")
        self.assertEqual(data["nutrition"]["magnesium_mg"], 7.2)
        self.assertIsNone(data["nutrition"]["zinc_mg"])

    def test_edit_creates_empty_nutrition_basis_when_missing(self):
        response = self.client.patch(
            f"/api/v1/foods/{self.food.fullname}/edit/",
            {"nutrition": {"protein_g": "2.5"}},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        nutrition = FoodNutrition.objects.get(food=self.food)
        self.assertEqual(nutrition.serving_quantity, Decimal(100))
        self.assertEqual(nutrition.serving_unit, "g")
        self.assertEqual(nutrition.protein_g, Decimal("2.5"))

    def test_changing_weight_serving_updates_conversion_and_scaled_nutrition(self):
        FoodNutrition.objects.create(
            food=self.food,
            serving_quantity=Decimal(100),
            serving_unit="g",
            calories=Decimal(52),
        )
        response = self.client.patch(
            f"/api/v1/foods/{self.food.fullname}/edit/",
            {"default_serving_size": "200"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()["data"]
        self.assertEqual(data["gram_equivalent"], 200)
        self.assertEqual(data["nutrition_per_100g"]["calories"], 52)
        self.assertEqual(data["nutrition_per_serving"]["calories"], 104)

    def test_edit_requires_authentication(self):
        self.client.force_authenticate(user=None)
        response = self.client.patch(
            f"/api/v1/foods/{self.food.fullname}/edit/",
            {"description": "Not authorized"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    def test_edit_invalidates_public_food_detail_cache(self):
        anonymous_client = APIClient()
        initial = anonymous_client.get(f"/api/v1/foods/{self.food.fullname}/")
        self.assertEqual(initial.json()["data"]["description"], "")

        updated = self.client.patch(
            f"/api/v1/foods/{self.food.fullname}/edit/",
            {"description": "Freshly updated description."},
            format="json",
        )
        self.assertEqual(updated.status_code, 200)

        refreshed = anonymous_client.get(f"/api/v1/foods/{self.food.fullname}/")
        self.assertEqual(
            refreshed.json()["data"]["description"],
            "Freshly updated description.",
        )

    def test_favorite_state_requires_authentication(self):
        self.client.force_authenticate(user=None)
        response = self.client.get(f"/api/v1/foods/{self.food.fullname}/favorite/")
        self.assertEqual(response.status_code, 401)

    def test_authenticated_favorite_state_tracks_put_and_delete(self):
        path = f"/api/v1/foods/{self.food.fullname}/favorite/"
        initial = self.client.get(path)
        self.assertEqual(initial.status_code, 200)
        self.assertFalse(initial.json()["data"]["is_favorite"])

        self.client.put(path, {}, format="json")
        current = self.client.get(path)
        self.assertTrue(current.json()["data"]["is_favorite"])

        self.client.delete(path)
        removed = self.client.get(path)
        self.assertFalse(removed.json()["data"]["is_favorite"])

    def test_image_upload_is_saved_as_webp_and_can_be_removed(self):
        image_buffer = io.BytesIO()
        Image.new("RGB", (40, 30), (40, 120, 80)).save(image_buffer, format="PNG")
        image_file = SimpleUploadedFile(
            "pear.png", image_buffer.getvalue(), content_type="image/png"
        )

        with (
            tempfile.TemporaryDirectory() as media_root,
            override_settings(
                MEDIA_ROOT=media_root,
                MEDIA_URL="/media/",
            ),
        ):
            response = self.client.post(
                f"/api/v1/foods/{self.food.fullname}/image/",
                {"image": image_file},
                format="multipart",
            )
            self.assertEqual(response.status_code, 200)
            saved_url = response.json()["data"]["image"]
            self.assertTrue(saved_url.endswith(".webp"))
            self.food.refresh_from_db()
            self.assertEqual(self.food.image, saved_url)

            delete_response = self.client.delete(
                f"/api/v1/foods/{self.food.fullname}/image/"
            )
            self.assertEqual(delete_response.status_code, 200)
            self.food.refresh_from_db()
            self.assertEqual(self.food.image, "")

    def test_remote_image_url_is_fetched_validated_and_stored_as_webp(self):
        image_buffer = io.BytesIO()
        Image.new("RGB", (40, 30), (40, 120, 80)).save(image_buffer, format="PNG")
        public_info = (
            socket.AF_INET,
            socket.SOCK_STREAM,
            6,
            "",
            ("93.184.216.34", 443),
        )
        with (
            tempfile.TemporaryDirectory() as media_root,
            override_settings(
                MEDIA_ROOT=media_root,
                MEDIA_URL="/media/",
            ),
            patch("foods.image_utils.socket.getaddrinfo", return_value=[public_info]),
            patch(
                "foods.image_utils._fetch_http_response",
                return_value=(200, None, "image/png", image_buffer.getvalue()),
            ),
        ):
            response = self.client.post(
                f"/api/v1/foods/{self.food.fullname}/image/",
                {"image_url": "https://images.example.test/pear.png"},
                format="multipart",
            )
            self.assertEqual(response.status_code, 200)
            self.assertTrue(response.json()["data"]["image"].endswith(".webp"))


class FoodNutritionScalingTests(TestCase):
    def test_per_100g_and_default_serving_are_scaled_from_basis(self):
        category = FoodCategory.objects.create(name="Fruit", slug="fruit")
        food = Food.objects.create(
            category=category,
            name="Apple",
            default_serving_size=Decimal(1),
            default_serving_unit="piece",
            gram_equivalent=Decimal(182),
        )
        nutrition = FoodNutrition.objects.create(
            food=food,
            serving_quantity=Decimal(100),
            serving_unit="g",
            calories=Decimal(52),
            protein_g=Decimal("0.3"),
            magnesium_mg=None,
        )

        result = compute_nutrition_scaling(food, nutrition)
        self.assertEqual(result["per_100g"]["calories"], 52.0)
        self.assertEqual(result["per_serving"]["calories"], 94.64)
        self.assertEqual(result["per_serving"]["protein_g"], 0.55)
        self.assertIsNone(result["per_serving"]["magnesium_mg"])

    def test_unknown_count_weight_does_not_create_per_100g_values(self):
        category = FoodCategory.objects.create(name="Other", slug="other")
        food = Food.objects.create(
            category=category,
            name="One Scoop",
            default_serving_size=Decimal(1),
            default_serving_unit="scoop",
        )
        nutrition = FoodNutrition.objects.create(
            food=food,
            serving_quantity=Decimal(1),
            serving_unit="scoop",
            calories=Decimal(100),
        )

        result = compute_nutrition_scaling(food, nutrition)
        self.assertIsNone(result["per_100g"]["calories"])
        self.assertEqual(result["per_serving"]["calories"], 100.0)
