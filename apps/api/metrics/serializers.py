"""Serializers for health metric endpoints."""

from rest_framework import serializers

from metrics.models import HealthMetric


class HealthMetricSerializer(serializers.ModelSerializer):
    """Validate and serialize a user health metric record."""

    class Meta:
        model = HealthMetric
        fields = (
            "id",
            "type",
            "value",
            "unit",
            "date",
            "notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")
        extra_kwargs = {
            "value": {"min_value": 0},
        }
