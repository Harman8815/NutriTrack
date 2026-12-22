"""Health metric models for weight, water, and activity tracking."""

import uuid

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class MetricType(models.TextChoices):
    WEIGHT = "weight", "Weight"
    WATER = "water", "Water"
    ACTIVITY = "activity", "Activity"


class HealthMetric(models.Model):
    """A user-recorded health metric such as weight, water intake, or activity."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="health_metrics",
    )
    type = models.CharField(max_length=20, choices=MetricType.choices)
    value = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        validators=[MinValueValidator(0)],
    )
    unit = models.CharField(max_length=32)
    date = models.DateField(db_index=True)
    notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "metrics_health_metric"
        ordering = ["-date", "-created_at"]
        indexes = [
            models.Index(
                fields=["user", "type", "date"],
                name="metrics_user_type_date_idx",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.user_id} | {self.type} | {self.value} {self.unit} on {self.date}"
