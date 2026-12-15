"""Reusable daily nutrition aggregation and dashboard summary services."""

from datetime import date
from decimal import Decimal, ROUND_HALF_UP

from nutrition.bmi import calculate_bmi
from nutrition.calculator import (
    MACRO_FIELDS,
    aggregate_nutrition,
    calculate_item_nutrition,
)
from nutrition.units import UnitConversionError


def _round_two(val: Decimal) -> float:
    return float(val.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def get_daily_nutrition_totals(user, target_date: date) -> dict:
    """Aggregate nutrition across all logged meal items for a user and date."""
    from meals.models import Meal, MealItem

    items = (
        MealItem.objects.filter(meal__user=user, meal__meal_date=target_date)
        .select_related("food", "food__nutrition", "meal")
        .order_by("meal__recorded_time", "created_at")
    )

    calculated_items: list[dict] = []
    for item in items:
        try:
            calculated_items.append(
                calculate_item_nutrition(item.food, item.quantity, item.serving_unit)
            )
        except UnitConversionError:
            calculated_items.append(
                {
                    "calories": None,
                    "protein_g": None,
                    "carbs_g": None,
                    "fat_g": None,
                    "_raw_values": {f: None for f in MACRO_FIELDS},
                    "has_missing_values": True,
                    "missing_fields": list(MACRO_FIELDS),
                }
            )

    totals = aggregate_nutrition(calculated_items)
    meal_count = Meal.objects.filter(user=user, meal_date=target_date).count()

    return {
        "date": target_date.isoformat(),
        "meal_count": meal_count,
        "item_count": len(calculated_items),
        "totals": totals,
    }


def _compute_target_deltas(
    consumed: dict, targets: dict | None
) -> tuple[dict | None, dict | None]:
    if targets is None:
        return None, None

    mapping = {
        "calories": "daily_calories",
        "protein_g": "protein_g",
        "carbs_g": "carbs_g",
        "fat_g": "fat_g",
    }

    remaining: dict[str, float | None] = {}
    exceeded: dict[str, float | None] = {}

    for consumed_key, target_key in mapping.items():
        consumed_val = consumed.get(consumed_key)
        target_val = targets.get(target_key)
        if consumed_val is None or target_val is None:
            remaining[consumed_key] = None
            exceeded[consumed_key] = None
            continue

        diff = Decimal(str(target_val)) - Decimal(str(consumed_val))
        if diff >= Decimal("0"):
            remaining[consumed_key] = _round_two(diff)
            exceeded[consumed_key] = 0.0
        else:
            remaining[consumed_key] = 0.0
            exceeded[consumed_key] = _round_two(-diff)

    return remaining, exceeded


def get_daily_nutrition_summary(user, target_date: date) -> dict:
    """Build complete daily dashboard nutrition summary with targets, deltas, and BMI."""
    from profiles.models import NutritionGoal, UserProfile

    daily = get_daily_nutrition_totals(user, target_date)
    consumed = daily["totals"]

    goal = NutritionGoal.objects.filter(user=user).first()
    targets: dict | None = None
    if goal is not None:
        targets = {
            "daily_calories": float(goal.daily_calories)
            if goal.daily_calories is not None
            else None,
            "protein_g": float(goal.protein_g) if goal.protein_g is not None else None,
            "carbs_g": float(goal.carbs_g) if goal.carbs_g is not None else None,
            "fat_g": float(goal.fat_g) if goal.fat_g is not None else None,
        }
        if all(value is None for value in targets.values()):
            targets = None

    remaining, exceeded = _compute_target_deltas(consumed, targets)

    profile = UserProfile.objects.filter(user=user).first()
    bmi = (
        calculate_bmi(profile.height_cm, profile.weight_kg)
        if profile is not None
        else None
    )

    return {
        "date": daily["date"],
        "meal_count": daily["meal_count"],
        "item_count": daily["item_count"],
        "consumed": consumed,
        "targets": targets,
        "remaining": remaining,
        "exceeded": exceeded,
        "bmi": bmi,
    }
