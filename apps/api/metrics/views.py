"""Views for health metric CRUD."""

import uuid

from rest_framework import status
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from health_app.cache import cache_get
from health_app.pagination import StandardResultsPagination
from health_app.responses import success_response
from metrics.models import HealthMetric, MetricType
from metrics.serializers import HealthMetricSerializer

METRICS_CACHE_NAMESPACE = "metric"


def _parse_uuid_or_404(raw_id: str, message: str = "Resource not found.") -> uuid.UUID:
    try:
        return uuid.UUID(str(raw_id))
    except (ValueError, TypeError) as exc:
        raise NotFound(message) from exc


def _get_owned_metric(request, metric_id: str) -> HealthMetric:
    parsed_id = _parse_uuid_or_404(metric_id, "Metric not found.")
    metric = HealthMetric.objects.filter(id=parsed_id, user=request.user).first()
    if metric is None:
        raise NotFound("Metric not found.")
    return metric


@cache_get(version_key=METRICS_CACHE_NAMESPACE)
class HealthMetricListCreateView(APIView):
    """List user health metrics or create a new one."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        queryset = HealthMetric.objects.filter(user=request.user)

        metric_type = request.query_params.get("type")
        if metric_type:
            if metric_type not in dict(MetricType.choices):
                raise ValidationError(
                    {
                        "type": [
                            f"Invalid type. Expected one of: {', '.join(dict(MetricType.choices).keys())}."
                        ]
                    }
                )
            queryset = queryset.filter(type=metric_type)

        raw_date = request.query_params.get("date")
        if raw_date:
            queryset = queryset.filter(date=raw_date)

        queryset = queryset.order_by("-date", "-created_at")
        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(queryset, request)
        serializer = HealthMetricSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    def post(self, request):
        serializer = HealthMetricSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return success_response(
            data=serializer.data,
            message="Metric recorded successfully.",
            status_code=status.HTTP_201_CREATED,
        )


@cache_get(version_key=METRICS_CACHE_NAMESPACE)
class HealthMetricDetailView(APIView):
    """Retrieve, update, or delete an owned health metric."""

    permission_classes = [IsAuthenticated]

    def get(self, request, metric_id: str):
        metric = _get_owned_metric(request, metric_id)
        return success_response(data=HealthMetricSerializer(metric).data)

    def patch(self, request, metric_id: str):
        metric = _get_owned_metric(request, metric_id)
        serializer = HealthMetricSerializer(
            instance=metric, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(
            data=serializer.data,
            message="Metric updated successfully.",
        )

    def delete(self, request, metric_id: str):
        metric = _get_owned_metric(request, metric_id)
        metric.delete()
        return success_response(data=None, message="Metric deleted successfully.")
