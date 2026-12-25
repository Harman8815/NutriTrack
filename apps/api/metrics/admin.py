"""Metrics admin."""

from django.contrib import admin

from metrics.models import HealthMetric


@admin.register(HealthMetric)
class HealthMetricAdmin(admin.ModelAdmin):
    list_display = ("user", "type", "value", "unit", "date", "created_at")
    list_filter = ("type", "date")
    search_fields = ("user__email", "user__username")
