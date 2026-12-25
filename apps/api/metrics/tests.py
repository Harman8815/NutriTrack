"""Tests for health metric models."""

from django.test import TestCase


class HealthMetricTestCase(TestCase):
    """Placeholder test case for the metrics app."""

    def test_metrics_app_imports(self):
        from metrics.models import HealthMetric  # noqa: F401

        self.assertTrue(True)
