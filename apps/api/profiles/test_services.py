"""Unit tests for profile image services (URL validation, upload processing)."""

from io import BytesIO
from unittest.mock import patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from PIL import Image
from rest_framework.exceptions import ValidationError

from profiles.services import (
    build_absolute_media_url,
    process_uploaded_image,
    remove_avatar_file,
    validate_image_url,
)


def _make_image_bytes(fmt="PNG", size=(10, 10), color="red"):
    buffer = BytesIO()
    image = Image.new("RGB", size, color)
    image.save(buffer, format=fmt)
    buffer.seek(0)
    return buffer.read()


class MockUrlResponse:
    """Context-manager-compatible mock for urlopen responses."""

    def __init__(self, content_type="image/png", body=None):
        self.headers = {"Content-Type": content_type}
        self._body = body if body is not None else _make_image_bytes()

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False

    def read(self, n=-1):
        return self._body


class ValidateImageUrlTests(TestCase):
    def test_accepts_valid_http_image_url(self):
        with patch("profiles.services.urlopen", return_value=MockUrlResponse()):
            result = validate_image_url("http://example.com/image.png")
        self.assertEqual(result, "http://example.com/image.png")

    def test_accepts_valid_https_image_url(self):
        with patch("profiles.services.urlopen", return_value=MockUrlResponse()):
            result = validate_image_url("https://example.com/image.webp")
        self.assertEqual(result, "https://example.com/image.webp")

    def test_rejects_empty_url(self):
        with self.assertRaises(ValidationError):
            validate_image_url("")

    def test_rejects_whitespace_only_url(self):
        with self.assertRaises(ValidationError):
            validate_image_url("   ")

    def test_rejects_non_http_scheme(self):
        for bad in (
            "ftp://example.com/img.png",
            "file:///etc/passwd",
            "javascript:alert(1)",
        ):
            with self.assertRaises(ValidationError):
                validate_image_url(bad)

    def test_rejects_url_without_netloc(self):
        with self.assertRaises(ValidationError):
            validate_image_url("http://")

    def test_rejects_oversized_url(self):
        long_url = "http://example.com/" + "a" * 500
        with self.assertRaises(ValidationError):
            validate_image_url(long_url)

    def test_rejects_non_image_content_type(self):
        with (
            patch(
                "profiles.services.urlopen",
                return_value=MockUrlResponse(content_type="text/html"),
            ),
            self.assertRaises(ValidationError),
        ):
            validate_image_url("http://example.com/page.html")

    def test_rejects_invalid_image_data(self):
        with (
            patch(
                "profiles.services.urlopen",
                return_value=MockUrlResponse(body=b"not an image"),
            ),
            self.assertRaises(ValidationError),
        ):
            validate_image_url("http://example.com/bad.png")

    def test_rejects_empty_body(self):
        with (
            patch(
                "profiles.services.urlopen",
                return_value=MockUrlResponse(body=b""),
            ),
            self.assertRaises(ValidationError),
        ):
            validate_image_url("http://example.com/empty.png")


class ProcessUploadedImageTests(TestCase):
    def test_converts_valid_image_to_webp(self):
        uploaded = SimpleUploadedFile(
            "avatar.png", _make_image_bytes(fmt="PNG"), content_type="image/png"
        )
        saved_name = process_uploaded_image(uploaded, user_id=1)
        self.assertTrue(saved_name.startswith("avatars/user_1/"))
        self.assertTrue(saved_name.endswith(".webp"))

    def test_rejects_invalid_uploaded_file(self):
        uploaded = SimpleUploadedFile(
            "bad.txt", b"not an image", content_type="text/plain"
        )
        with self.assertRaises(ValidationError):
            process_uploaded_image(uploaded, user_id=1)

    def test_handles_rgba_image(self):
        buffer = BytesIO()
        Image.new("RGBA", (10, 10), (255, 0, 0, 128)).save(buffer, format="PNG")
        buffer.seek(0)
        uploaded = SimpleUploadedFile(
            "rgba.png", buffer.read(), content_type="image/png"
        )
        saved_name = process_uploaded_image(uploaded, user_id=2)
        self.assertTrue(saved_name.endswith(".webp"))


class BuildAbsoluteMediaUrlTests(TestCase):
    def test_builds_absolute_url(self):
        from django.test import RequestFactory

        factory = RequestFactory()
        request = factory.get("/profile/")
        result = build_absolute_media_url(request, "avatars/user_1/abc.webp")
        self.assertIn("/media/avatars/user_1/abc.webp", result)


class RemoveAvatarFileTests(TestCase):
    @override_settings(MEDIA_URL="/media/")
    def test_returns_early_for_empty_url(self):
        # Should not raise
        remove_avatar_file("")
        remove_avatar_file(None)

    @override_settings(MEDIA_URL="/media/")
    def test_returns_early_for_non_media_url(self):
        remove_avatar_file("https://example.com/image.png")
