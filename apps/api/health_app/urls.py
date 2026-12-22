"""health_app URL configuration."""

from django.urls import path

from health_app.views import health, seed_development_data


urlpatterns = [
    path("health/", health, name="api-health"),
    path("dev/seed/", seed_development_data, name="dev-seed"),
]
