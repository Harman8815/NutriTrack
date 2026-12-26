"""Scale food nutrition between the stored basis, per-100g, and the default serving.

All nutrition values are stored relative to the food's nutrition basis
(``FoodNutrition.serving_quantity``/``serving_unit``). These helpers convert
that basis into grams using the food's gram/ml equivalents so per-100g and
per-default-serving values can be derived accurately without inventing data.
When the basis cannot be expressed in grams (e.g. a count basis with no gram
equivalent), the derived values are ``None`` and callers should show them as
unavailable.
"""

from decimal import Decimal

from nutrition.units import VOLUME_TO_ML, WEIGHT_TO_GRAMS

NUTRITION_FIELDS: tuple[str, ...] = (
    "calories",
    "protein_g",
    "carbs_g",
    "fat_g",
    "fiber_g",
    "sugar_g",
    "saturated_fat_g",
    "sodium_mg",
    "potassium_mg",
    "cholesterol_mg",
    "calcium_mg",
    "iron_mg",
    "vitamin_a_mcg",
    "vitamin_c_mg",
    "vitamin_d_mcg",
    "vitamin_e_mg",
    "vitamin_k_mcg",
    "thiamin_mg",
    "riboflavin_mg",
    "niacin_mg",
    "vitamin_b6_mg",
    "folate_mcg",
    "vitamin_b12_mcg",
    "magnesium_mg",
    "phosphorus_mg",
    "zinc_mg",
    "selenium_mcg",
)


def _to_decimal(value) -> Decimal | None:
    if value is None:
        return None
    return Decimal(str(value))


def _default_serving_grams(food) -> Decimal | None:
    if food.gram_equivalent is not None:
        return _to_decimal(food.gram_equivalent)
    unit = food.default_serving_unit
    size = _to_decimal(food.default_serving_size)
    if size is None:
        return None
    if unit in WEIGHT_TO_GRAMS:
        return size * WEIGHT_TO_GRAMS[unit]
    if unit in VOLUME_TO_ML:
        ml = size * VOLUME_TO_ML[unit]
        if food.ml_equivalent and food.gram_equivalent:
            return ml * (
                _to_decimal(food.gram_equivalent) / _to_decimal(food.ml_equivalent)
            )
    return None


def _basis_grams(food, nutrition) -> Decimal | None:
    qty = _to_decimal(nutrition.serving_quantity)
    if qty is None or qty <= 0:
        return None
    unit = nutrition.serving_unit
    if unit in WEIGHT_TO_GRAMS:
        return qty * WEIGHT_TO_GRAMS[unit]
    if unit in VOLUME_TO_ML:
        ml = qty * VOLUME_TO_ML[unit]
        if food.ml_equivalent and food.gram_equivalent:
            return ml * (
                _to_decimal(food.gram_equivalent) / _to_decimal(food.ml_equivalent)
            )
    return None


def _scale(value, factor: Decimal) -> float | None:
    if value is None:
        return None
    scaled = _to_decimal(value) * factor
    return float(scaled.quantize(Decimal("0.01")))


def compute_nutrition_scaling(food, nutrition) -> dict:
    """Return per-100g and per-default-serving nutrition dicts.

    Each dict maps ``NUTRITION_FIELDS`` to floats (or ``None`` when the source
    value or the gram basis is unavailable).
    """
    basis_grams = _basis_grams(food, nutrition)
    default_grams = _default_serving_grams(food)
    exact_default_basis = (
        _to_decimal(nutrition.serving_quantity)
        == _to_decimal(food.default_serving_size)
        and nutrition.serving_unit == food.default_serving_unit
    )

    per_100g: dict[str, float | None] = {}
    per_serving: dict[str, float | None] = {}
    for field in NUTRITION_FIELDS:
        value = getattr(nutrition, field, None)
        if basis_grams:
            per_100g[field] = _scale(value, Decimal(100) / basis_grams)
        else:
            per_100g[field] = None
        if basis_grams and default_grams:
            per_serving[field] = _scale(value, default_grams / basis_grams)
        elif exact_default_basis:
            per_serving[field] = _scale(value, Decimal(1))
        else:
            per_serving[field] = None
    return {"per_100g": per_100g, "per_serving": per_serving}
