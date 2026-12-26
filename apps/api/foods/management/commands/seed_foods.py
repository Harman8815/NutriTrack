"""Idempotent management command to seed the food catalog database."""

from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction

from foods.enrichment import ENRICHMENTS
from foods.models import Food, FoodCategory, FoodNutrition

SEED_CATEGORIES = [
    ("Fruit", "fruit", "Fresh and whole fruits"),
    ("Vegetable", "vegetable", "Fresh and cooked vegetables"),
    ("Protein", "protein", "Meats, poultry, seafood, eggs, and plant proteins"),
    ("Grain", "grain", "Rice, oats, breads, and whole grains"),
    ("Dairy", "dairy", "Milk, yogurt, and cheese"),
    ("Nuts & Seeds", "nuts-and-seeds", "Nuts, seeds, and nut butters"),
    ("Beverage", "beverage", "Milk alternatives, coffee, tea, and juices"),
]

SEED_FOODS = [
    {
        "name": "Chicken Breast (Skinless, Cooked)",
        "category_slug": "protein",
        "default_serving_size": Decimal("100.00"),
        "default_serving_unit": "g",
        "gram_equivalent": Decimal("100.00"),
        "description": "Lean cooked boneless skinless chicken breast.",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "g",
            "calories": Decimal("165.00"),
            "protein_g": Decimal("31.00"),
            "carbs_g": Decimal("0.00"),
            "fat_g": Decimal("3.60"),
            "fiber_g": Decimal("0.00"),
            "sugar_g": Decimal("0.00"),
            "saturated_fat_g": Decimal("1.00"),
            "sodium_mg": Decimal("74.00"),
            "potassium_mg": Decimal("256.00"),
            "cholesterol_mg": Decimal("85.00"),
            "calcium_mg": Decimal("15.00"),
            "iron_mg": Decimal("1.00"),
        },
    },
    {
        "name": "Salmon (Atlantic, Baked)",
        "category_slug": "protein",
        "default_serving_size": Decimal("100.00"),
        "default_serving_unit": "g",
        "gram_equivalent": Decimal("100.00"),
        "description": "Baked Atlantic salmon fillet.",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "g",
            "calories": Decimal("206.00"),
            "protein_g": Decimal("22.10"),
            "carbs_g": Decimal("0.00"),
            "fat_g": Decimal("12.40"),
            "fiber_g": Decimal("0.00"),
            "sugar_g": Decimal("0.00"),
            "saturated_fat_g": Decimal("2.50"),
            "sodium_mg": Decimal("61.00"),
            "potassium_mg": Decimal("384.00"),
            "cholesterol_mg": Decimal("63.00"),
            "vitamin_d_mcg": Decimal("13.10"),
        },
    },
    {
        "name": "Whole Egg (Large)",
        "category_slug": "protein",
        "default_serving_size": Decimal("1.00"),
        "default_serving_unit": "piece",
        "gram_equivalent": Decimal("50.00"),
        "description": "One large whole chicken egg (~50 g).",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "g",
            "calories": Decimal("143.00"),
            "protein_g": Decimal("12.60"),
            "carbs_g": Decimal("0.70"),
            "fat_g": Decimal("9.50"),
            "fiber_g": Decimal("0.00"),
            "sugar_g": Decimal("0.40"),
            "saturated_fat_g": Decimal("3.10"),
            "sodium_mg": Decimal("142.00"),
            "potassium_mg": Decimal("138.00"),
            "cholesterol_mg": Decimal("372.00"),
            "calcium_mg": Decimal("56.00"),
            "iron_mg": Decimal("1.75"),
            "vitamin_a_mcg": Decimal("160.00"),
            "vitamin_d_mcg": Decimal("2.00"),
        },
    },
    {
        "name": "Rolled Oats (Dry)",
        "category_slug": "grain",
        "default_serving_size": Decimal("40.00"),
        "default_serving_unit": "g",
        "gram_equivalent": Decimal("40.00"),
        "ml_equivalent": Decimal("120.00"),
        "description": "Old-fashioned rolled oats.",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "g",
            "calories": Decimal("379.00"),
            "protein_g": Decimal("13.20"),
            "carbs_g": Decimal("67.70"),
            "fat_g": Decimal("6.50"),
            "fiber_g": Decimal("10.10"),
            "sugar_g": Decimal("0.90"),
            "saturated_fat_g": Decimal("1.10"),
            "sodium_mg": Decimal("6.00"),
            "potassium_mg": Decimal("362.00"),
            "iron_mg": Decimal("4.25"),
            "calcium_mg": Decimal("52.00"),
        },
    },
    {
        "name": "Brown Rice (Cooked)",
        "category_slug": "grain",
        "default_serving_size": Decimal("150.00"),
        "default_serving_unit": "g",
        "gram_equivalent": Decimal("150.00"),
        "ml_equivalent": Decimal("185.00"),
        "description": "Steamed long-grain brown rice.",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "g",
            "calories": Decimal("112.00"),
            "protein_g": Decimal("2.30"),
            "carbs_g": Decimal("23.50"),
            "fat_g": Decimal("0.80"),
            "fiber_g": Decimal("1.80"),
            "sugar_g": Decimal("0.20"),
            "sodium_mg": Decimal("4.00"),
            "potassium_mg": Decimal("79.00"),
        },
    },
    {
        "name": "Apple (Raw)",
        "category_slug": "fruit",
        "default_serving_size": Decimal("1.00"),
        "default_serving_unit": "piece",
        "gram_equivalent": Decimal("182.00"),
        "description": "Medium fresh apple with skin (~182 g).",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "g",
            "calories": Decimal("52.00"),
            "protein_g": Decimal("0.30"),
            "carbs_g": Decimal("13.80"),
            "fat_g": Decimal("0.20"),
            "fiber_g": Decimal("2.40"),
            "sugar_g": Decimal("10.40"),
            "potassium_mg": Decimal("107.00"),
            "vitamin_c_mg": Decimal("4.60"),
        },
    },
    {
        "name": "Banana (Raw)",
        "category_slug": "fruit",
        "default_serving_size": Decimal("1.00"),
        "default_serving_unit": "piece",
        "gram_equivalent": Decimal("118.00"),
        "description": "Medium fresh banana (~118 g).",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "g",
            "calories": Decimal("89.00"),
            "protein_g": Decimal("1.10"),
            "carbs_g": Decimal("22.80"),
            "fat_g": Decimal("0.30"),
            "fiber_g": Decimal("2.60"),
            "sugar_g": Decimal("12.20"),
            "potassium_mg": Decimal("358.00"),
            "vitamin_c_mg": Decimal("8.70"),
        },
    },
    {
        "name": "Broccoli (Steamed)",
        "category_slug": "vegetable",
        "default_serving_size": Decimal("100.00"),
        "default_serving_unit": "g",
        "gram_equivalent": Decimal("100.00"),
        "description": "Fresh steamed broccoli florets.",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "g",
            "calories": Decimal("35.00"),
            "protein_g": Decimal("2.40"),
            "carbs_g": Decimal("7.20"),
            "fat_g": Decimal("0.40"),
            "fiber_g": Decimal("3.30"),
            "sugar_g": Decimal("1.40"),
            "sodium_mg": Decimal("41.00"),
            "potassium_mg": Decimal("293.00"),
            "calcium_mg": Decimal("40.00"),
            "vitamin_c_mg": Decimal("64.90"),
        },
    },
    {
        "name": "Greek Yogurt (Plain, Nonfat)",
        "category_slug": "dairy",
        "default_serving_size": Decimal("170.00"),
        "default_serving_unit": "g",
        "gram_equivalent": Decimal("170.00"),
        "ml_equivalent": Decimal("170.00"),
        "description": "Plain strained nonfat Greek yogurt.",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "g",
            "calories": Decimal("59.00"),
            "protein_g": Decimal("10.20"),
            "carbs_g": Decimal("3.60"),
            "fat_g": Decimal("0.40"),
            "sugar_g": Decimal("3.20"),
            "sodium_mg": Decimal("36.00"),
            "calcium_mg": Decimal("110.00"),
            "potassium_mg": Decimal("141.00"),
        },
    },
    {
        "name": "Almonds (Raw)",
        "category_slug": "nuts-and-seeds",
        "default_serving_size": Decimal("28.00"),
        "default_serving_unit": "g",
        "gram_equivalent": Decimal("28.00"),
        "description": "Whole raw almonds (~28 g / 1 oz).",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "g",
            "calories": Decimal("579.00"),
            "protein_g": Decimal("21.20"),
            "carbs_g": Decimal("21.60"),
            "fat_g": Decimal("49.90"),
            "fiber_g": Decimal("12.50"),
            "sugar_g": Decimal("4.40"),
            "saturated_fat_g": Decimal("3.80"),
            "calcium_mg": Decimal("269.00"),
            "iron_mg": Decimal("3.71"),
            "potassium_mg": Decimal("733.00"),
        },
    },
    {
        "name": "Whole Milk",
        "category_slug": "beverage",
        "default_serving_size": Decimal("240.00"),
        "default_serving_unit": "ml",
        "gram_equivalent": Decimal("244.00"),
        "ml_equivalent": Decimal("240.00"),
        "description": "Pasteurized whole cow's milk.",
        "nutrition": {
            "serving_quantity": Decimal("100.00"),
            "serving_unit": "ml",
            "calories": Decimal("61.00"),
            "protein_g": Decimal("3.20"),
            "carbs_g": Decimal("4.80"),
            "fat_g": Decimal("3.30"),
            "sugar_g": Decimal("5.00"),
            "saturated_fat_g": Decimal("1.90"),
            "sodium_mg": Decimal("43.00"),
            "calcium_mg": Decimal("113.00"),
            "vitamin_d_mcg": Decimal("1.30"),
        },
    },
]


class Command(BaseCommand):
    help = "Seed initial food categories and food nutrition catalog records."

    @transaction.atomic
    def handle(self, *args, **options):
        categories_by_slug = {}
        for name, slug, description in SEED_CATEGORIES:
            category, _ = FoodCategory.objects.update_or_create(
                slug=slug,
                defaults={"name": name, "description": description},
            )
            categories_by_slug[slug] = category

        foods_by_name = {}
        for entry in SEED_FOODS:
            nutrition_data = entry["nutrition"]
            category = categories_by_slug[entry["category_slug"]]
            food, _ = Food.objects.update_or_create(
                name=entry["name"],
                defaults={
                    "category": category,
                    "default_serving_size": entry["default_serving_size"],
                    "default_serving_unit": entry["default_serving_unit"],
                    "gram_equivalent": entry.get("gram_equivalent"),
                    "ml_equivalent": entry.get("ml_equivalent"),
                    "description": entry.get("description", ""),
                    "is_active": True,
                },
            )
            FoodNutrition.objects.update_or_create(
                food=food,
                defaults=nutrition_data,
            )
            foods_by_name[entry["name"]] = food

        for name, entry in ENRICHMENTS.items():
            food = foods_by_name.get(name)
            if food is None:
                continue
            if entry.get("description"):
                food.description = entry["description"]
            if entry.get("best_enjoyed"):
                food.best_enjoyed = entry["best_enjoyed"]
            micros = entry.get("micronutrients") or {}
            if micros:
                nutrition, _ = FoodNutrition.objects.get_or_create(food=food)
                for field, value in micros.items():
                    setattr(nutrition, field, value)
                nutrition.save()
            food.save()

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(SEED_CATEGORIES)} categories and {len(SEED_FOODS)} foods."
            )
        )
