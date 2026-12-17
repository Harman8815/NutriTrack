"""Reusable Body Mass Index (BMI) calculation utilities."""

from decimal import ROUND_HALF_UP, Decimal, InvalidOperation

MIN_HEIGHT_CM = Decimal(50)
MAX_HEIGHT_CM = Decimal(300)
MIN_WEIGHT_KG = Decimal(20)
MAX_WEIGHT_KG = Decimal(500)


def classify_bmi(bmi_value: Decimal) -> str:
    """Return standard adult WHO BMI classification."""
    if bmi_value < Decimal("18.5"):
        return "underweight"
    if bmi_value < Decimal("25.0"):
        return "normal"
    if bmi_value < Decimal("30.0"):
        return "overweight"
    return "obese"


def calculate_bmi(height_cm, weight_kg) -> dict | None:
    """Calculate BMI using weight_kg / (height_m ** 2); return None if measurements are missing or invalid."""
    if height_cm is None or weight_kg is None:
        return None
    try:
        height = Decimal(str(height_cm))
        weight = Decimal(str(weight_kg))
    except (InvalidOperation, TypeError, ValueError):
        return None

    if (
        height < MIN_HEIGHT_CM
        or height > MAX_HEIGHT_CM
        or weight < MIN_WEIGHT_KG
        or weight > MAX_WEIGHT_KG
    ):
        return None

    height_m = height / Decimal(100)
    if height_m <= Decimal(0):
        return None

    bmi = (weight / (height_m * height_m)).quantize(
        Decimal("0.01"), rounding=ROUND_HALF_UP
    )
    return {
        "value": float(bmi),
        "category": classify_bmi(bmi),
        "height_cm": float(height.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)),
        "weight_kg": float(weight.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)),
        "unit": "kg/m^2",
    }
