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


def _view_instance(view_func):
    """Extract the view instance from the bound dispatch partial."""

    bound_method = getattr(view_func, "func", None)
    if bound_method is None:
        return None
    return getattr(bound_method, "__self__", None)


def cache_api_response(timeout=None):
    """Cache successful GET responses keyed by user, URL name, and path."""

    def decorator(view_func):
        instance = _view_instance(view_func)

        def _wrapper(request, *args, **kwargs):
            if request.method not in ("GET", "HEAD"):
                return view_func(request, *args, **kwargs)

            user = getattr(request, "user", None)
            user_key = f"u{user.pk}" if user and user.is_authenticated else "anon"
            resolver = getattr(request, "resolver_match", None)
            url_name = resolver.url_name if resolver else "unknown"
            cache_key = f"api:{url_name}:{user_key}:{request.get_full_path()}"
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


def invalidate_cache_entry(url_name: str, user, path: str) -> None:
    """Delete a single cached API response entry for a user and path."""

    user_key = (
        f"u{user.pk}"
        if getattr(user, "pk", None) and getattr(user, "is_authenticated", False)
        else "anon"
    )
    cache.delete(f"api:{url_name}:{user_key}:{path}")


def cache_get(timeout=None):
    """Decorator for APIView classes: caches GET/HEAD responses on dispatch."""

    return method_decorator(cache_api_response(timeout), name="dispatch")
