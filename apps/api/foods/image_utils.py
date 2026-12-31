"""Image upload validation, WebP conversion, and SSRF-safe remote fetching."""

import http.client
import io
import ipaddress
import socket
import ssl
from urllib.parse import urljoin, urlparse

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from PIL import Image, UnidentifiedImageError

MAX_FILE_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_SIDE = 2048
MIN_SIDE = 16
MAX_PIXELS = 40_000_000
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
WEBP_QUALITY = 80
MAX_REDIRECTS = 3
FETCH_TIMEOUT_SECONDS = 10
MAX_FETCH_BYTES = MAX_FILE_BYTES


class ImageValidationError(ValueError):
    """Raised when an uploaded or remote image fails validation."""


class _PinnedHTTPConnection(http.client.HTTPConnection):
    def __init__(self, hostname: str, address: str, port: int):
        super().__init__(hostname, port, timeout=FETCH_TIMEOUT_SECONDS)
        self.address = address

    def connect(self):
        self.sock = socket.create_connection(
            (self.address, self.port), self.timeout, self.source_address
        )


class _PinnedHTTPSConnection(http.client.HTTPSConnection):
    def __init__(self, hostname: str, address: str, port: int):
        super().__init__(hostname, port, timeout=FETCH_TIMEOUT_SECONDS)
        self.address = address

    def connect(self):
        raw_socket = socket.create_connection(
            (self.address, self.port), self.timeout, self.source_address
        )
        self.sock = self._context.wrap_socket(
            raw_socket,
            server_hostname=self.host,
        )


def _resolve_public_addresses(hostname: str, port: int) -> list[str]:
    try:
        infos = socket.getaddrinfo(hostname, port, type=socket.SOCK_STREAM)
    except (OSError, socket.gaierror) as exc:
        raise ImageValidationError("Image host could not be resolved.") from exc
    addresses = []
    for info in infos:
        try:
            ip = ipaddress.ip_address(info[4][0].split("%")[0])
        except ValueError as exc:
            raise ImageValidationError(
                "Image host resolved to an invalid address."
            ) from exc
        if not ip.is_global:
            raise ImageValidationError(
                "Image URL must point to a public host; local and private addresses are not allowed."
            )
        address = str(ip)
        if address not in addresses:
            addresses.append(address)
    if not addresses:
        raise ImageValidationError("Image host has no public addresses.")
    return addresses


def _load_image(data: bytes, claimed_mime: str | None = None) -> Image.Image:
    if len(data) > MAX_FILE_BYTES:
        raise ImageValidationError("Image file is too large (max 5 MB).")
    try:
        img = Image.open(io.BytesIO(data))
    except UnidentifiedImageError as exc:
        raise ImageValidationError("File is not a valid image.") from exc
    except Image.DecompressionBombError as exc:
        raise ImageValidationError("Image dimensions are too large.") from exc

    if img.format not in ALLOWED_FORMATS:
        raise ImageValidationError(
            f"Unsupported image format '{img.format}'. Use JPEG, PNG, or WebP."
        )
    expected_mime = {
        "JPEG": "image/jpeg",
        "PNG": "image/png",
        "WEBP": "image/webp",
    }[img.format]
    if claimed_mime is not None:
        normalized_mime = claimed_mime.split(";", 1)[0].strip().lower()
        if normalized_mime == "image/jpg":
            normalized_mime = "image/jpeg"
        if normalized_mime != expected_mime:
            raise ImageValidationError(
                "Image MIME type does not match the file content."
            )
    width, height = img.size
    if width < MIN_SIDE or height < MIN_SIDE:
        raise ImageValidationError("Image dimensions are too small.")
    if width > MAX_SIDE or height > MAX_SIDE or width * height > MAX_PIXELS:
        raise ImageValidationError("Image dimensions are too large.")
    try:
        img.load()
    except (OSError, Image.DecompressionBombError) as exc:
        raise ImageValidationError("Image content could not be decoded.") from exc
    return img


def _to_webp_bytes(img: Image.Image) -> bytes:
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGBA")
    if img.mode == "RGBA":
        background = Image.new("RGB", img.size, (255, 255, 255))
        background.paste(img, mask=img.split()[-1])
        img = background
    else:
        img = img.convert("RGB")
    if max(img.size) > MAX_SIDE:
        img.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    buffer = io.BytesIO()
    img.save(buffer, format="WEBP", quality=WEBP_QUALITY, method=6)
    return buffer.getvalue()


def process_image_bytes(data: bytes, claimed_mime: str | None = None) -> bytes:
    """Validate raw image bytes and return optimized WebP bytes."""
    img = _load_image(data, claimed_mime)
    return _to_webp_bytes(img)


def process_uploaded_file(uploaded) -> bytes:
    """Validate an UploadedFile and return optimized WebP bytes."""
    if uploaded.size > MAX_FILE_BYTES:
        raise ImageValidationError("Image file is too large (max 5 MB).")
    content_type = getattr(uploaded, "content_type", None)
    if not content_type:
        raise ImageValidationError("Image upload must include a supported MIME type.")
    return process_image_bytes(uploaded.read(), content_type)


def _fetch_http_response(parsed, addresses: list[str]):
    port = parsed.port or (443 if parsed.scheme == "https" else 80)
    connection_type = (
        _PinnedHTTPSConnection if parsed.scheme == "https" else _PinnedHTTPConnection
    )
    target = parsed.path or "/"
    if parsed.query:
        target += f"?{parsed.query}"
    host_header = parsed.hostname
    if port not in (80, 443):
        host_header = f"{host_header}:{port}"

    last_error = None
    for address in addresses:
        connection = connection_type(parsed.hostname, address, port)
        try:
            connection.putrequest("GET", target, skip_host=True)
            connection.putheader("Host", host_header)
            connection.putheader("User-Agent", "HealthTrack/1.0")
            connection.putheader("Accept", "image/*")
            connection.putheader("Connection", "close")
            connection.endheaders()
            response = connection.getresponse()
            content_type = (
                response.getheader("Content-Type", "").split(";", 1)[0].strip().lower()
            )
            if response.status in (301, 302, 303, 307, 308):
                return (
                    response.status,
                    response.getheader("Location"),
                    content_type,
                    b"",
                )
            if response.status != 200:
                raise ImageValidationError(
                    "Image host returned an unsuccessful response."
                )
            content_length = response.getheader("Content-Length")
            if content_length and int(content_length) > MAX_FETCH_BYTES:
                raise ImageValidationError("Remote image is too large (max 5 MB).")
            data = response.read(MAX_FETCH_BYTES + 1)
            if len(data) > MAX_FETCH_BYTES:
                raise ImageValidationError("Remote image is too large (max 5 MB).")
            return response.status, None, content_type, data
        except ImageValidationError:
            raise
        except (OSError, http.client.HTTPException, ssl.SSLError, ValueError) as exc:
            last_error = exc
        finally:
            connection.close()
    raise ImageValidationError("Could not fetch the image URL.") from last_error


def _fetch_bytes(url: str) -> tuple[bytes, str]:
    current = url
    try:
        original_scheme = urlparse(url).scheme.lower()
    except ValueError as exc:
        raise ImageValidationError("Invalid image URL.") from exc
    for _ in range(MAX_REDIRECTS + 1):
        try:
            parsed = urlparse(current)
            port = parsed.port or (443 if parsed.scheme == "https" else 80)
        except ValueError as exc:
            raise ImageValidationError("Invalid image URL.") from exc
        if parsed.scheme not in ("http", "https"):
            raise ImageValidationError("Only http(s) image URLs are allowed.")
        if original_scheme == "https" and parsed.scheme != "https":
            raise ImageValidationError("HTTPS image URLs cannot redirect to HTTP.")
        if parsed.username or parsed.password or not parsed.hostname:
            raise ImageValidationError("Image URL must not contain credentials.")
        if (parsed.scheme == "http" and port != 80) or (
            parsed.scheme == "https" and port != 443
        ):
            raise ImageValidationError(
                "Image URLs may only use standard HTTP or HTTPS ports."
            )
        addresses = _resolve_public_addresses(parsed.hostname, port)
        status, location, content_type, data = _fetch_http_response(parsed, addresses)
        if status in (301, 302, 303, 307, 308):
            if not location:
                raise ImageValidationError(
                    "Image redirect is missing a Location header."
                )
            current = urljoin(current, location)
            continue
        if content_type not in {"image/jpeg", "image/jpg", "image/png", "image/webp"}:
            raise ImageValidationError(
                f"URL did not return a supported image (got '{content_type or 'unknown'}')."
            )
        return data, content_type
    raise ImageValidationError("Too many redirects while fetching the image.")


def fetch_remote_image(url: str) -> bytes:
    """Fetch an image URL safely and return optimized WebP bytes."""
    data, content_type = _fetch_bytes(url)
    return process_image_bytes(data, content_type)


def process_image_source(source) -> bytes:
    """Process either an uploaded file or an image URL string into WebP bytes."""
    if isinstance(source, str):
        return fetch_remote_image(source)
    return process_uploaded_file(source)


def save_webp(webp_bytes: bytes) -> str:
    """Store WebP bytes in the default media storage and return its URL."""
    import uuid

    name = f"foods/{uuid.uuid4().hex}.webp"
    path = default_storage.save(name, ContentFile(webp_bytes))
    return default_storage.url(path)


def is_media_url(url: str) -> bool:
    return urlparse(url).path.startswith(settings.MEDIA_URL)


def delete_media_file(url: str) -> None:
    if not is_media_url(url):
        return

    relative = urlparse(url).path[len(settings.MEDIA_URL) :]
    if default_storage.exists(relative):
        default_storage.delete(relative)
