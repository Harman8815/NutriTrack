"""Item-level and aggregate nutrition calculation engine."""

from collections.abc import Iterable
from decimal import ROUND_HALF_UP, Decimal

from nutrition.units import convert_to_nutrition_basis

MACRO_FIELDS: tuple[str, ...] = ("calories", "protein_g", "carbs_g", "fat_g")
NUTRIENT_QUANTIZE = Decimal("0.01")


def round_nutrient(value: Decimal) -> Decimal:
    """Round a nutrient Decimal consistently using half-up to 2 decimal places."""
    return value.quantize(NUTRIENT_QUANTIZE, rounding=ROUND_HALF_UP)


def _to_float_or_none(value: Decimal | None) -> float | None:
    if value is None:
        return None
    return float(round_nutrient(value))


def calculate_item_nutrition(food, quantity, serving_unit: str) -> dict:
    """Calculate item-specific nutrition values from food basis and logged quantity."""
    conversion = convert_to_nutrition_basis(quantity, serving_unit, food)
    nutrition = food.nutrition

    raw_values: dict[str, Decimal | None] = {}
    missing_fields: list[str] = []

    for field in MACRO_FIELDS:
        basis_val = getattr(nutrition, field, None)
        if basis_val is None:
            raw_values[field] = None
            missing_fields.append(field)
        else:
            raw_values[field] = Decimal(basis_val) * conversion.serving_multiplier

    return {
        "normalized_unit": conversion.normalized_unit,
        "basis_quantity": float(round_nutrient(conversion.basis_quantity)),
        "basis_unit": conversion.basis_unit,
        "calories": _to_float_or_none(raw_values["calories"]),
        "protein_g": _to_float_or_none(raw_values["protein_g"]),
        "carbs_g": _to_float_or_none(raw_values["carbs_g"]),
        "fat_g": _to_float_or_none(raw_values["fat_g"]),
        "_raw_values": raw_values,
        "has_missing_values": bool(missing_fields),
        "missing_fields": missing_fields,
    }


def public_item_nutrition(calc_result: dict) -> dict:
    """Strip internal raw Decimal values for API serialization."""
    return {
        "calories": calc_result["calories"],
        "protein_g": calc_result["protein_g"],
        "carbs_g": calc_result["carbs_g"],
        "fat_g": calc_result["fat_g"],
        "has_missing_values": calc_result["has_missing_values"],
        "missing_fields": calc_result["missing_fields"],
    }


def aggregate_nutrition(item_results: Iterable[dict]) -> dict:
    """Aggregate item-specific nutrition values without masking missing nutrients as zero."""
    items = list(item_results)
    if not items:
        return {
            "calories": 0.0,
            "protein_g": 0.0,
            "carbs_g": 0.0,
            "fat_g": 0.0,
            "has_missing_values": False,
            "missing_fields": [],
        }

    totals: dict[str, float | None] = {}
    missing_fields: list[str] = []

    for field in MACRO_FIELDS:
        field_missing = False
        running_sum = Decimal(0)
        for item in items:
            raw_map = item.get("_raw_values")
            if raw_map is not None:
                val = raw_map.get(field)
            else:
                val = Decimal(str(item[field])) if item.get(field) is not None else None
            if val is None:
                field_missing = True
            else:
                running_sum += val

        if field_missing:
            totals[field] = None
            missing_fields.append(field)
        else:
            totals[field] = float(round_nutrient(running_sum))

    return {
        **totals,
        "has_missing_values": bool(missing_fields),
        "missing_fields": missing_fields,
    }
