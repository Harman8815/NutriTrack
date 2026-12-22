"""Shared API views for health_app."""

from decimal import Decimal
import random

from django.db import transaction
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated

from health_app.responses import success_response

from accounts.models import User
from foods.models import Food, FoodCategory, FoodNutrition
from meals.models import Meal, MealItem, MealType
from metrics.models import HealthMetric
from profiles.models import NutritionGoal, UserProfile


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    """Return service liveness status."""
    return success_response(data={"status": "ok"})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@transaction.atomic
def seed_development_data(request):
    """Generate realistic development/filler data for the authenticated user.

    Creates a public food catalog (categories + foods with nutrition) and,
    for the requesting user, a profile, nutrition goals, sample meals, and
    health metrics. Existing catalog rows are reused on repeat calls.
    """
    user = request.user
    created_count = 0

    catalog_specs = [
        {
            "category": "Fruit",
            "slug": "fruit",
            "foods": [
                {
                    "name": "Apple",
                    "default_serving_size": Decimal("182"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("182"),
                    "nutrition": {
                        "serving_quantity": Decimal("182"),
                        "serving_unit": "g",
                        "calories": Decimal("95"),
                        "protein_g": Decimal("0.5"),
                        "carbs_g": Decimal("25"),
                        "fat_g": Decimal("0.3"),
                        "fiber_g": Decimal("4.4"),
                        "sugar_g": Decimal("19"),
                    },
                    "icon": "🍎",
                },
                {
                    "name": "Banana",
                    "default_serving_size": Decimal("118"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("118"),
                    "nutrition": {
                        "serving_quantity": Decimal("118"),
                        "serving_unit": "g",
                        "calories": Decimal("105"),
                        "protein_g": Decimal("1.3"),
                        "carbs_g": Decimal("27"),
                        "fat_g": Decimal("0.4"),
                        "fiber_g": Decimal("3.1"),
                        "sugar_g": Decimal("14"),
                    },
                    "icon": "🍌",
                },
                {
                    "name": "Avocado",
                    "default_serving_size": Decimal("150"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("150"),
                    "nutrition": {
                        "serving_quantity": Decimal("150"),
                        "serving_unit": "g",
                        "calories": Decimal("240"),
                        "protein_g": Decimal("3"),
                        "carbs_g": Decimal("13"),
                        "fat_g": Decimal("22"),
                        "fiber_g": Decimal("10"),
                        "sugar_g": Decimal("1.3"),
                    },
                    "icon": "🥑",
                },
                {
                    "name": "Greek Yogurt",
                    "default_serving_size": Decimal("170"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("170"),
                    "nutrition": {
                        "serving_quantity": Decimal("170"),
                        "serving_unit": "g",
                        "calories": Decimal("100"),
                        "protein_g": Decimal("17"),
                        "carbs_g": Decimal("6"),
                        "fat_g": Decimal("0.7"),
                        "fiber_g": Decimal("0"),
                        "sugar_g": Decimal("6"),
                    },
                    "icon": "🥛",
                },
                {
                    "name": "Strawberries",
                    "default_serving_size": Decimal("152"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("152"),
                    "nutrition": {
                        "serving_quantity": Decimal("152"),
                        "serving_unit": "g",
                        "calories": Decimal("49"),
                        "protein_g": Decimal("1"),
                        "carbs_g": Decimal("12"),
                        "fat_g": Decimal("0.5"),
                        "fiber_g": Decimal("3"),
                        "sugar_g": Decimal("7"),
                    },
                    "icon": "🍓",
                },
            ],
        },
        {
            "category": "Protein",
            "slug": "protein",
            "foods": [
                {
                    "name": "Chicken Breast",
                    "default_serving_size": Decimal("100"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("100"),
                    "nutrition": {
                        "serving_quantity": Decimal("100"),
                        "serving_unit": "g",
                        "calories": Decimal("165"),
                        "protein_g": Decimal("31"),
                        "carbs_g": Decimal("0"),
                        "fat_g": Decimal("3.6"),
                        "fiber_g": Decimal("0"),
                        "sugar_g": Decimal("0"),
                    },
                    "icon": "🍗",
                },
                {
                    "name": "Salmon",
                    "default_serving_size": Decimal("100"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("100"),
                    "nutrition": {
                        "serving_quantity": Decimal("100"),
                        "serving_unit": "g",
                        "calories": Decimal("208"),
                        "protein_g": Decimal("22"),
                        "carbs_g": Decimal("0"),
                        "fat_g": Decimal("12"),
                        "fiber_g": Decimal("0"),
                        "sugar_g": Decimal("0"),
                    },
                    "icon": "🐟",
                },
                {
                    "name": "Eggs",
                    "default_serving_size": Decimal("50"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("50"),
                    "nutrition": {
                        "serving_quantity": Decimal("50"),
                        "serving_unit": "g",
                        "calories": Decimal("72"),
                        "protein_g": Decimal("6"),
                        "carbs_g": Decimal("0.4"),
                        "fat_g": Decimal("5"),
                        "fiber_g": Decimal("0"),
                        "sugar_g": Decimal("0.2"),
                    },
                    "icon": "🥚",
                },
                {
                    "name": "Almonds",
                    "default_serving_size": Decimal("28"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("28"),
                    "nutrition": {
                        "serving_quantity": Decimal("28"),
                        "serving_unit": "g",
                        "calories": Decimal("164"),
                        "protein_g": Decimal("6"),
                        "carbs_g": Decimal("6"),
                        "fat_g": Decimal("14"),
                        "fiber_g": Decimal("3.5"),
                        "sugar_g": Decimal("1.2"),
                    },
                    "icon": "🌰",
                },
            ],
        },
        {
            "category": "Grain",
            "slug": "grain",
            "foods": [
                {
                    "name": "Brown Rice",
                    "default_serving_size": Decimal("195"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("195"),
                    "nutrition": {
                        "serving_quantity": Decimal("195"),
                        "serving_unit": "g",
                        "calories": Decimal("216"),
                        "protein_g": Decimal("5"),
                        "carbs_g": Decimal("45"),
                        "fat_g": Decimal("1.8"),
                        "fiber_g": Decimal("3.5"),
                        "sugar_g": Decimal("0.7"),
                    },
                    "icon": "🍚",
                },
                {
                    "name": "Steel-Cut Oats",
                    "default_serving_size": Decimal("80"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("80"),
                    "nutrition": {
                        "serving_quantity": Decimal("80"),
                        "serving_unit": "g",
                        "calories": Decimal("300"),
                        "protein_g": Decimal("10"),
                        "carbs_g": Decimal("54"),
                        "fat_g": Decimal("5"),
                        "fiber_g": Decimal("8"),
                        "sugar_g": Decimal("1"),
                    },
                    "icon": "🥣",
                },
                {
                    "name": "Quinoa",
                    "default_serving_size": Decimal("185"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("185"),
                    "nutrition": {
                        "serving_quantity": Decimal("185"),
                        "serving_unit": "g",
                        "calories": Decimal("222"),
                        "protein_g": Decimal("8"),
                        "carbs_g": Decimal("39"),
                        "fat_g": Decimal("3.6"),
                        "fiber_g": Decimal("5"),
                        "sugar_g": Decimal("0"),
                    },
                    "icon": "🌾",
                },
            ],
        },
        {
            "category": "Dairy",
            "slug": "dairy",
            "foods": [
                {
                    "name": "Milk",
                    "default_serving_size": Decimal("240"),
                    "default_serving_unit": "ml",
                    "ml_equivalent": Decimal("240"),
                    "nutrition": {
                        "serving_quantity": Decimal("240"),
                        "serving_unit": "ml",
                        "calories": Decimal("149"),
                        "protein_g": Decimal("8"),
                        "carbs_g": Decimal("12"),
                        "fat_g": Decimal("8"),
                        "fiber_g": Decimal("0"),
                        "sugar_g": Decimal("12"),
                    },
                    "icon": "🥛",
                },
                {
                    "name": "Cheese",
                    "default_serving_size": Decimal("28"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("28"),
                    "nutrition": {
                        "serving_quantity": Decimal("28"),
                        "serving_unit": "g",
                        "calories": Decimal("113"),
                        "protein_g": Decimal("7"),
                        "carbs_g": Decimal("1"),
                        "fat_g": Decimal("9"),
                        "fiber_g": Decimal("0"),
                        "sugar_g": Decimal("0"),
                    },
                    "icon": "🧀",
                },
            ],
        },
        {
            "category": "Vegetable",
            "slug": "vegetable",
            "foods": [
                {
                    "name": "Broccoli",
                    "default_serving_size": Decimal("91"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("91"),
                    "nutrition": {
                        "serving_quantity": Decimal("91"),
                        "serving_unit": "g",
                        "calories": Decimal("31"),
                        "protein_g": Decimal("2.5"),
                        "carbs_g": Decimal("6"),
                        "fat_g": Decimal("0.3"),
                        "fiber_g": Decimal("2.4"),
                        "sugar_g": Decimal("1.5"),
                    },
                    "icon": "🥦",
                },
                {
                    "name": "Spinach",
                    "default_serving_size": Decimal("30"),
                    "default_serving_unit": "g",
                    "gram_equivalent": Decimal("30"),
                    "nutrition": {
                        "serving_quantity": Decimal("30"),
                        "serving_unit": "g",
                        "calories": Decimal("7"),
                        "protein_g": Decimal("0.9"),
                        "carbs_g": Decimal("1.1"),
                        "fat_g": Decimal("0.1"),
                        "fiber_g": Decimal("0.7"),
                        "sugar_g": Decimal("0.1"),
                    },
                    "icon": "🥬",
                },
            ],
        },
    ]

    category_map = {}
    for spec in catalog_specs:
        category, _ = FoodCategory.objects.get_or_create(
            slug=spec["slug"],
            defaults={
                "name": spec["category"],
                "description": spec["category"] + " foods.",
            },
        )
        category_map[spec["category"]] = category
        for food_spec in spec["foods"]:
            food_defaults = {
                "category": category,
                "brand": "",
                "default_serving_size": food_spec["default_serving_size"],
                "default_serving_unit": food_spec["default_serving_unit"],
                "gram_equivalent": food_spec.get("gram_equivalent"),
                "ml_equivalent": food_spec.get("ml_equivalent"),
                "description": food_spec["name"] + " from seed catalog.",
                "is_active": True,
            }
            food, created = Food.objects.get_or_create(
                name=food_spec["name"],
                defaults=food_defaults,
            )
            if created:
                created_count += 1
            FoodNutrition.objects.update_or_create(
                food=food,
                defaults=food_spec["nutrition"],
            )

    # --- User profile ---
    profile, _ = UserProfile.objects.get_or_create(
        user=user,
        defaults={
            "height_cm": Decimal("170.00"),
            "weight_kg": Decimal("70.00"),
            "age": 30,
            "biological_sex": "male",
            "activity_level": "moderate",
        },
    )
    changed = False
    if not profile.height_cm:
        profile.height_cm = Decimal("170.00")
        changed = True
    if not profile.weight_kg:
        profile.weight_kg = Decimal("70.00")
        changed = True
    if not profile.age:
        profile.age = 30
        changed = True
    if not profile.biological_sex:
        profile.biological_sex = "male"
        changed = True
    if not profile.activity_level:
        profile.activity_level = "moderate"
        changed = True
    if changed:
        profile.save()

    # --- Nutrition goals ---
    goal, _ = NutritionGoal.objects.get_or_create(
        user=user,
        defaults={
            "daily_calories": Decimal("2200"),
            "protein_g": Decimal("150"),
            "carbs_g": Decimal("250"),
            "fat_g": Decimal("70"),
        },
    )
    changed = False
    if not goal.daily_calories:
        goal.daily_calories = Decimal("2200")
        changed = True
    if not goal.protein_g:
        goal.protein_g = Decimal("150")
        changed = True
    if not goal.carbs_g:
        goal.carbs_g = Decimal("250")
        changed = True
    if not goal.fat_g:
        goal.fat_g = Decimal("70")
        changed = True
    if changed:
        goal.save()

    # --- Health metrics for past 7 days ---
    today = timezone.now().date()
    metric_specs = [
        ("weight", Decimal("70.00"), "kg"),
        ("water", Decimal("2200"), "ml"),
        ("activity", Decimal("45"), "min"),
    ]
    for offset in range(7):
        day = today - timezone.timedelta(days=offset)
        for m_type, m_value, m_unit in metric_specs:
            HealthMetric.objects.update_or_create(
                user=user,
                type=m_type,
                date=day,
                defaults={
                    "value": m_value,
                    "unit": m_unit,
                    "notes": "Seed data.",
                },
            )
            created_count += 1

    # --- Sample meals for past 3 days ---
    meal_index = 0
    all_foods = list(Food.objects.filter(is_active=True))
    for offset in range(3):
        day = today - timezone.timedelta(days=offset)
        for meal_type in ("breakfast", "lunch", "dinner"):
            meal = Meal.objects.create(
                user=user,
                meal_date=day,
                meal_type=meal_type,
                notes="Seed data.",
            )
            if not all_foods:
                continue
            random.seed(meal_index)
            meal_index += 1
            selected = random.sample(all_foods, min(2, len(all_foods)))
            for food in selected:
                MealItem.objects.create(
                    meal=meal,
                    food=food,
                    quantity=Decimal("100"),
                    serving_unit="g",
                )
                created_count += 1

    return success_response(
        data={
            "created": created_count,
            "foods": Food.objects.filter(is_active=True).count(),
        },
        message="Development data generated successfully.",
    )


from django.urls import path

urlpatterns = [
    path("health/", health, name="api-health"),
    path("dev/seed/", seed_development_data, name="dev-seed"),
]
