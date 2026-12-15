"""Dashboard and daily nutrition summary views."""

from datetime import date

from django.utils import timezone
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from health_app.responses import success_response
from nutrition.aggregators import get_daily_nutrition_summary


def parse_date_param(raw_date: str | None, default_today: bool = True) -> date | None:
    """Parse an ISO YYYY-MM-DD query parameter with explicit validation errors."""
    if raw_date is None or raw_date.strip() == "":
        return timezone.now().date() if default_today else None
    try:
        return date.fromisoformat(raw_date.strip())
    except ValueError as exc:
        raise ValidationError(
            {"date": ["Invalid date format. Expected YYYY-MM-DD."]}
        ) from exc


class DailyNutritionSummaryView(APIView):
    """Return consumed nutrition, configured targets, remaining/exceeded deltas, and BMI."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        target_date = parse_date_param(
            request.query_params.get("date"), default_today=True
        )
        summary = get_daily_nutrition_summary(request.user, target_date)
        return success_response(data=summary)
