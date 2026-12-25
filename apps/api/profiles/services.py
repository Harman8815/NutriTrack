"""Image handling for user avatars.

Uploads are validated as real images with Pillow and converted to WebP.
Remote URLs are validated by inspecting the response content type and
verifying the payload decodes as a genuine image before it is stored.
"""

import io
import uuid
from urllib.error import URLError
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from PIL import Image
from rest_framework.exceptions import ValidationError

IMAGE_CONTENT_TYPES = (
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/bmp",
    "image/tiff",
)
MAX_DOWNLOAD_BYTES = 10 * 1024 * 1024
REQUEST_TIMEOUT = 15


def _is_http_url(url: str) -> bool:
    try:
        parsed = urlparse(url.strip())
    except ValueError:
        return False
    return parsed.scheme in {"http", "https"} and bool(parsed.netloc)


def validate_image_url(url: str) -> str:
    """Return the normalized URL if it points to a real image, else raise."""

    url = (url or "").strip()
    if not url:
        raise ValidationError({"image_url": ["Image URL is required."]})
    if not _is_http_url(url):
        raise ValidationError({"image_url": ["Only http/https URLs are accepted."]})
    if len(url) > 500:
        raise ValidationError(
            {"image_url": ["Image URL cannot exceed 500 characters."]}
        )

    try:
        request = Request(
            url, headers={"User-Agent": "HealthApp/1.0", "Range": "bytes=0-262143"}
        )
        with urlopen(request, timeout=REQUEST_TIMEOUT) as response:  # nosec: scheme validated as http/https by _is_http_url before this call
            content_type = (
                (response.headers.get("Content-Type") or "")
                .split(";")[0]
                .strip()
                .lower()
            )
            if content_type and not content_type.startswith("image/"):
                raise ValidationError(
                    {"image_url": ["The URL does not point to an image."]}
                )
            body = response.read(MAX_DOWNLOAD_BYTES + 1)
    except ValidationError:
        raise
    except (URLError, OSError, ValueError) as exc:
        raise ValidationError(
            {"image_url": ["Unable to fetch the image URL."]}
        ) from exc

    if len(body) > MAX_DOWNLOAD_BYTES:
        raise ValidationError({"image_url": ["The image is too large to preview."]})
    if not body:
        raise ValidationError({"image_url": ["The URL returned an empty body."]})

    try:
        with Image.open(io.BytesIO(body)) as image:
            image.verify()
    except Exception as exc:
        raise ValidationError(
            {"image_url": ["The URL does not point to a valid image."]}
        ) from exc

    return url


def process_uploaded_image(uploaded_file, user_id) -> str:
    """Validate an uploaded file and store it as a WebP image.

    Returns the storage-relative path of the saved WebP file.
    """

    try:
        with Image.open(uploaded_file) as image:
            image.verify()
    except Exception as exc:
        raise ValidationError(
            {"image": ["Uploaded file is not a valid image."]}
        ) from exc

    try:
        uploaded_file.seek(0)
        with Image.open(uploaded_file) as image:
            image = (
                image.convert("RGBA")
                if image.mode in ("P", "RGBA", "LA")
                else image.convert("RGB")
            )
            buffer = io.BytesIO()
            image.save(buffer, format="WEBP", quality=85, method=6)
            buffer.seek(0)

        file_name = f"avatars/user_{user_id}/{uuid.uuid4().hex}.webp"
        saved_name = default_storage.save(file_name, ContentFile(buffer.read()))
        return saved_name
    except ValidationError:
        raise
    except Exception as exc:
        raise ValidationError(
            {"image": ["Failed to process the uploaded image."]}
        ) from exc


def build_absolute_media_url(request, storage_name: str) -> str:
    """Build an absolute URL for a file stored under MEDIA_ROOT."""

    return request.build_absolute_uri(settings.MEDIA_URL + storage_name)


def remove_avatar_file(avatar_url: str) -> None:
    """Best-effort deletion of a locally stored avatar file."""

    if not avatar_url or not avatar_url.startswith(settings.MEDIA_URL):
        return
    relative_name = avatar_url[len(settings.MEDIA_URL) :]
    try:
        if default_storage.exists(relative_name):
            default_storage.delete(relative_name)
    except (OSError, ValueError):
        pass
