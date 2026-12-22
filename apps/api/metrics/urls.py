"""URL routing for health metric endpoints."""

from django.urls import path

from metrics.views import HealthMetricDetailView, HealthMetricListCreateView

urlpatterns = [
    path("", HealthMetricListCreateView.as_view(), name="metric-list-create"),
    path(
        "<str:metric_id>/",
        HealthMetricDetailView.as_view(),
        name="metric-detail",
    ),
]
