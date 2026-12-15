"""Centralized serving unit definitions and conversions for nutrition calculations."""

from dataclasses import dataclass
from decimal import Decimal, InvalidOperation

WEIGHT_TO_GRAMS: dict[str, Decimal] = {
    "mg": Decimal("0.001"),
    "g": Decimal(1),
    "kg": Decimal(1000),
    "oz": Decimal("28.349523125"),
    "lb": Decimal("453.59237"),
}

VOLUME_TO_ML: dict[str, Decimal] = {
    "ml": Decimal(1),
    "l": Decimal(1000),
    "tsp": Decimal("4.92892159375"),
    "tbsp": Decimal("14.78676478125"),
    "fl_oz": Decimal("29.5735295625"),
    "cup": Decimal(240),
}

COUNT_UNITS: set[str] = {
    "serving",
    "piece",
    "unit",
    "slice",
    "scoop",
    "bowl",
}

UNIT_ALIASES: dict[str, str] = {
    "mg": "mg",
    "milligram": "mg",
    "milligrams": "mg",
    "g": "g",
    "gram": "g",
    "grams": "g",
    "kg": "kg",
    "kilogram": "kg",
    "kilograms": "kg",
    "oz": "oz",
    "ounce": "oz",
    "ounces": "oz",
    "lb": "lb",
    "lbs": "lb",
    "pound": "lb",
    "pounds": "lb",
    "ml": "ml",
    "milliliter": "ml",
    "milliliters": "ml",
    "millilitre": "ml",
    "millilitres": "ml",
    "l": "l",
    "liter": "l",
    "liters": "l",
    "litre": "l",
    "litres": "l",
    "tsp": "tsp",
    "teaspoon": "tsp",
    "teaspoons": "tsp",
    "tbsp": "tbsp",
    "tablespoon": "tbsp",
    "tablespoons": "tbsp",
    "fl_oz": "fl_oz",
    "fl oz": "fl_oz",
    "fluid ounce": "fl_oz",
    "fluid ounces": "fl_oz",
    "cup": "cup",
    "cups": "cup",
    "serving": "serving",
    "servings": "serving",
    "srv": "serving",
    "piece": "piece",
    "pieces": "piece",
    "pc": "piece",
    "pcs": "piece",
    "unit": "unit",
    "units": "unit",
    "slice": "slice",
    "slices": "slice",
    "scoop": "scoop",
    "scoops": "scoop",
    "bowl": "bowl",
    "bowls": "bowl",
}

ALL_CANONICAL_UNITS: tuple[str, ...] = (
    *WEIGHT_TO_GRAMS.keys(),
    *VOLUME_TO_ML.keys(),
    *sorted(COUNT_UNITS),
)

UNIT_CHOICES: tuple[tuple[str, str], ...] = tuple(
    (unit, unit) for unit in ALL_CANONICAL_UNITS
)


class UnitConversionError(ValueError):
    """Raised when a serving unit is unsupported or incompatible with a food."""


@dataclass(frozen=True)
class ConversionResult:
    """Result of converting a logged quantity into the food's nutrition basis."""

    normalized_unit: str
    basis_quantity: Decimal
    basis_unit: str
    serving_multiplier: Decimal


def normalize_unit(raw_unit: str) -> str:
    """Normalize a unit string or alias to its canonical identifier."""
    if not isinstance(raw_unit, str) or not raw_unit.strip():
        raise UnitConversionError("Serving unit is required.")
    key = raw_unit.strip().lower().replace("-", "_")
    canonical = UNIT_ALIASES.get(key)
    if canonical is None:
        raise UnitConversionError(f"Unsupported serving unit '{raw_unit}'.")
    return canonical


def to_decimal(value) -> Decimal:
    """Convert numeric input safely into Decimal."""
    if isinstance(value, Decimal):
        return value
    try:
        return Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError) as exc:
        raise UnitConversionError("Quantity must be a valid number.") from exc


def _convert_same_dimension(
    quantity: Decimal,
    from_unit: str,
    to_unit: str,
    table: dict[str, Decimal],
) -> Decimal:
    return (quantity * table[from_unit]) / table[to_unit]


def _default_serving_in_grams(food) -> Decimal | None:
    if food.gram_equivalent is not None:
        return to_decimal(food.gram_equivalent)
    default_unit = normalize_unit(food.default_serving_unit)
    if default_unit in WEIGHT_TO_GRAMS:
        return to_decimal(food.default_serving_size) * WEIGHT_TO_GRAMS[default_unit]
    return None


def _default_serving_in_ml(food) -> Decimal | None:
    if food.ml_equivalent is not None:
        return to_decimal(food.ml_equivalent)
    default_unit = normalize_unit(food.default_serving_unit)
    if default_unit in VOLUME_TO_ML:
        return to_decimal(food.default_serving_size) * VOLUME_TO_ML[default_unit]
    return None


def get_supported_units_for_food(food) -> list[str]:
    """Return all canonical units valid for logging the given food."""
    nutrition = getattr(food, "nutrition", None)
    if nutrition is None:
        basis_unit = normalize_unit(food.default_serving_unit)
    else:
        basis_unit = normalize_unit(nutrition.serving_unit)

    supported: list[str] = []

    def _add(unit: str) -> None:
        if unit not in supported:
            supported.append(unit)

    _add(basis_unit)
    if basis_unit in WEIGHT_TO_GRAMS:
        for unit in WEIGHT_TO_GRAMS:
            _add(unit)
    elif basis_unit in VOLUME_TO_ML:
        for unit in VOLUME_TO_ML:
            _add(unit)

    if _default_serving_in_grams(food) is not None:
        for unit in WEIGHT_TO_GRAMS:
            _add(unit)
    if _default_serving_in_ml(food) is not None:
        for unit in VOLUME_TO_ML:
            _add(unit)

    default_unit = normalize_unit(food.default_serving_unit)
    if default_unit in COUNT_UNITS or basis_unit in COUNT_UNITS:
        _add(default_unit)
    if (
        basis_unit in WEIGHT_TO_GRAMS
        or basis_unit in VOLUME_TO_ML
        or default_unit == "serving"
        or food.gram_equivalent is not None
        or food.ml_equivalent is not None
    ):
        _add("serving")

    return supported


def convert_to_nutrition_basis(quantity, raw_unit: str, food) -> ConversionResult:
    """Convert a logged item's quantity/unit into the food's nutrition basis."""
    qty = to_decimal(quantity)
    if qty <= Decimal(0):
        raise UnitConversionError("Quantity must be greater than zero.")

    nutrition = getattr(food, "nutrition", None)
    if nutrition is None:
        raise UnitConversionError(
            f"Food '{food.name}' does not have nutrition basis information."
        )

    from_unit = normalize_unit(raw_unit)
    basis_unit = normalize_unit(nutrition.serving_unit)
    basis_qty = to_decimal(nutrition.serving_quantity)
    if basis_qty <= Decimal(0):
        raise UnitConversionError(
            f"Food '{food.name}' has an invalid nutrition serving quantity."
        )

    default_unit = normalize_unit(food.default_serving_unit)
    default_size = to_decimal(food.default_serving_size)

    converted_qty: Decimal | None = None

    if from_unit == basis_unit:
        converted_qty = qty
    elif from_unit in WEIGHT_TO_GRAMS and basis_unit in WEIGHT_TO_GRAMS:
        converted_qty = _convert_same_dimension(
            qty, from_unit, basis_unit, WEIGHT_TO_GRAMS
        )
    elif from_unit in VOLUME_TO_ML and basis_unit in VOLUME_TO_ML:
        converted_qty = _convert_same_dimension(
            qty, from_unit, basis_unit, VOLUME_TO_ML
        )
    else:
        # Handle serving/count units or cross-dimension conversions via equivalents.
        grams_per_serving = _default_serving_in_grams(food)
        ml_per_serving = _default_serving_in_ml(food)

        servings: Decimal | None = None
        if from_unit == "serving":
            servings = qty
        elif from_unit == default_unit and default_unit in COUNT_UNITS:
            servings = qty / default_size
        elif from_unit in WEIGHT_TO_GRAMS and grams_per_serving is not None:
            servings = (qty * WEIGHT_TO_GRAMS[from_unit]) / grams_per_serving
        elif from_unit in VOLUME_TO_ML and ml_per_serving is not None:
            servings = (qty * VOLUME_TO_ML[from_unit]) / ml_per_serving

        if servings is not None:
            if basis_unit == "serving":
                converted_qty = servings
            elif basis_unit == default_unit and default_unit in COUNT_UNITS:
                converted_qty = servings * default_size
            elif basis_unit in WEIGHT_TO_GRAMS and grams_per_serving is not None:
                grams = servings * grams_per_serving
                converted_qty = grams / WEIGHT_TO_GRAMS[basis_unit]
            elif basis_unit in VOLUME_TO_ML and ml_per_serving is not None:
                ml = servings * ml_per_serving
                converted_qty = ml / VOLUME_TO_ML[basis_unit]

    if converted_qty is None:
        supported = ", ".join(get_supported_units_for_food(food))
        raise UnitConversionError(
            f"Unit '{from_unit}' is incompatible with food '{food.name}' "
            f"(basis: {basis_qty} {basis_unit}). Supported units: {supported}."
        )

    return ConversionResult(
        normalized_unit=from_unit,
        basis_quantity=converted_qty,
        basis_unit=basis_unit,
        serving_multiplier=converted_qty / basis_qty,
    )
