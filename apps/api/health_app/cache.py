"""View-level response caching for safe API GET endpoints.

Successful GET responses are cached in Django's default cache (configured as a
file-based cache in settings, so no external service is required). The cache
key includes the authenticated user (or "anon"), the matched URL name, and the
full request path, so paginated pages, search queries, and per-user data are
cached separately and expire after API_CACHE_TTL seconds.

Cached responses are re-run through the view's ``finalize_response`` so content
negotiation (and therefore ``accepted_renderer``) is applied before the
response is returned, matching the normal request path.
"""

from django.core.cache import cache
from django.utils.decorators import method_decorator
from rest_framework.response import Response

# Namespaces are version counters that must outlive cached responses; otherwise
# an expired counter could re-expose older entries before they themselves expire.
VERSION_CACHE_TIMEOUT = 60 * 60 * 24 * 365


def _view_instance(view_func):
    """Extract the view instance from the bound dispatch partial."""

    bound_method = getattr(view_func, "func", None)
    if bound_method is None:
        return None
    return getattr(bound_method, "__self__", None)


def _user_cache_key(user) -> str:
    return f"u{user.pk}" if user and user.is_authenticated else "anon"


def _namespace_version_key(user, namespace: str) -> str:
    return f"api:version:{namespace}:{_user_cache_key(user)}"


def get_cache_version(user, namespace: str) -> int:
    value = cache.get(_namespace_version_key(user, namespace))
    return int(value) if value is not None else 0


def bump_cache_version(user, namespace: str) -> None:
    """Increment a per-user cache namespace so entries for that namespace are bypassed."""

    key = _namespace_version_key(user, namespace)
    try:
        cache.incr(key)
    except ValueError:
        cache.set(key, 1, VERSION_CACHE_TIMEOUT)


def cache_api_response(timeout=None, version_key=None):
    """Cache successful GET responses keyed by user, URL name, and path."""

    def decorator(view_func):
        instance = _view_instance(view_func)

        def _wrapper(request, *args, **kwargs):
            if request.method not in ("GET", "HEAD"):
                return view_func(request, *args, **kwargs)

            user = getattr(request, "user", None)
            user_key = _user_cache_key(user)
            resolver = getattr(request, "resolver_match", None)
            url_name = resolver.url_name if resolver else "unknown"
            cache_key_parts = ["api", url_name, user_key]
            if version_key is not None:
                cache_key_parts.append(f"v{get_cache_version(user, version_key)}")
            cache_key_parts.append(request.get_full_path())
            cache_key = ":".join(cache_key_parts)
            cached = cache.get(cache_key)
            if cached is not None:
                response = Response(cached, status=200)
                if instance is not None and hasattr(
                    instance, "perform_content_negotiation"
                ):
                    if not getattr(request, "accepted_renderer", None):
                        neg = instance.perform_content_negotiation(request, force=True)
                        request.accepted_renderer, request.accepted_media_type = neg
                    response.accepted_renderer = request.accepted_renderer
                    response.accepted_media_type = request.accepted_media_type
                    response.renderer_context = {
                        "view": instance,
                        "args": (),
                        "kwargs": {},
                        "request": request,
                    }
                return response

            response = view_func(request, *args, **kwargs)
            if (
                getattr(response, "status_code", 200) == 200
                and isinstance(getattr(response, "data", None), dict)
            ):
                cache.set(cache_key, response.data, timeout)
            return response

        return _wrapper

    return decorator


def cache_get(timeout=None, version_key=None):
    """Decorator for APIView classes: caches GET responses on the view handler.

    The decorator wraps ``get`` (not ``dispatch``) so DRF has already
    authenticated the request and populated ``request.user`` before the cache
    key is built. Caching at ``dispatch`` would key every authenticated user
    as "anon" and leak responses between accounts.

    Pass ``version_key`` to namespace the cache entries under a per-user
    counter. Writes that bump that counter invalidate every entry in the
    namespace, regardless of date filters, pagination, or query ordering.
    """

    decorator = cache_api_response(timeout, version_key)

    def _decorate(cls):
        # Wrap the handler when present so DRF has authenticated the request
        # before the cache key is built. Views without a GET handler (POST-only
        # toggles) keep the dispatch wrapper; they never cache GET data.
        if hasattr(cls, "get"):
            return method_decorator(decorator, name="get")(cls)
        return method_decorator(decorator, name="dispatch")(cls)

    return _decorate
