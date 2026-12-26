"""health_api URL configuration."""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
    path("api/v1/", include("health_app.urls")),
    path("api/v1/auth/", include("accounts.urls")),
    path("api/v1/foods/", include("foods.urls")),
    path("api/v1/meals/", include("meals.urls")),
    path("api/v1/dashboard/", include("nutrition.urls")),
    path("api/v1/", include("profiles.urls")),
    path("api/v1/metrics/", include("metrics.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
