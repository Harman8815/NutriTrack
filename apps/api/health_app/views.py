"""Shared API views for health_app."""

from datetime import time
from decimal import Decimal

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated

from accounts.models import User
from foods.models import Food, FoodCategory, FoodNutrition
from health_app.cache import invalidate_cache_entry
from health_app.responses import error_response, success_response
from meals.models import Meal, MealItem
from metrics.models import HealthMetric
from profiles.models import NutritionGoal, UserProfile

DEMO_SEED_NOTE = "Generated development demo data."
LEGACY_SEED_NOTE = "Seed data."


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    """Return service liveness status."""
    return success_response(data={"status": "ok"})


def _seed_annual_history(user, foods: list[Food], today) -> dict[str, int]:
    days = [today - timezone.timedelta(days=offset) for offset in range(364, -1, -1)]
    start_date = days[0]
    meal_types = ("breakfast", "lunch", "dinner")
    counts = {"meals": 0, "meal_items": 0, "metrics": 0}

    seeded_meals = Meal.objects.filter(
        user=user,
        meal_date__range=(start_date, today),
        notes__in=(DEMO_SEED_NOTE, LEGACY_SEED_NOTE),
    )
    existing_meal_keys = {
        (meal.meal_date, meal.meal_type)
        for meal in seeded_meals.only("meal_date", "meal_type")
    }
    seeded_meals.filter(notes=LEGACY_SEED_NOTE).update(notes=DEMO_SEED_NOTE)

    meal_times = {
        "breakfast": time(8, 0),
        "lunch": time(12, 30),
        "dinner": time(19, 0),
    }
    new_meals = [
        Meal(
            user=user,
            meal_date=day,
            meal_type=meal_type,
            recorded_time=meal_times[meal_type],
            notes=DEMO_SEED_NOTE,
        )
        for day in days
        for meal_type in meal_types
        if (day, meal_type) not in existing_meal_keys
    ]
    Meal.objects.bulk_create(new_meals, batch_size=500)
    counts["meals"] = len(new_meals)

    if not foods:
        raise RuntimeError("The demo food catalog is empty after seeding.")

    new_items = []
    for meal in new_meals:
        day_index = (meal.meal_date - start_date).days
        meal_index = meal_types.index(meal.meal_type)
        first_food_index = (day_index * 3 + meal_index * 5) % len(foods)
        second_food_index = (first_food_index + 4 + meal_index) % len(foods)
        for food in (foods[first_food_index], foods[second_food_index]):
            new_items.append(
                MealItem(
                    meal=meal,
                    food=food,
                    quantity=food.default_serving_size,
                    serving_unit=food.default_serving_unit,
                )
            )
    MealItem.objects.bulk_create(new_items, batch_size=1000)
    counts["meal_items"] = len(new_items)

    existing_metrics = HealthMetric.objects.filter(
        user=user,
        date__range=(start_date, today),
        type__in=("weight", "water", "activity"),
        notes__in=(DEMO_SEED_NOTE, LEGACY_SEED_NOTE),
    )
    existing_metric_keys = {
        (metric.date, metric.type) for metric in existing_metrics.only("date", "type")
    }
    existing_metrics.filter(notes=LEGACY_SEED_NOTE).update(notes=DEMO_SEED_NOTE)

    new_metrics = []
    for day_index, day in enumerate(days):
        metric_values = (
            ("weight", Decimal("70.00") + Decimal((day_index * 17) % 40) / 10, "kg"),
            ("water", Decimal(1500 + (day_index * 137) % 1800), "ml"),
            ("activity", Decimal(15 + (day_index * 11) % 90), "min"),
        )
        for metric_type, value, unit in metric_values:
            if (day, metric_type) not in existing_metric_keys:
                new_metrics.append(
                    HealthMetric(
                        user=user,
                        type=metric_type,
                        value=value,
                        unit=unit,
                        date=day,
                        notes=DEMO_SEED_NOTE,
                    )
                )
    HealthMetric.objects.bulk_create(new_metrics, batch_size=1000)
    counts["metrics"] = len(new_metrics)
    return counts


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@transaction.atomic
def seed_development_data(request):
    """Generate a repeatable year of development data for the authenticated user.

    Creates a public food catalog (categories + foods with nutrition) and,
    for the requesting user, a profile, nutrition goals, 365 days of meals,
    and 365 days of health metrics. Existing generated records are reused.
    """
    if not settings.DEBUG:
        return error_response(
            code="not_found",
            message="Development data generation is only available in debug mode.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    user = User.objects.select_for_update().get(pk=request.user.pk)
    created_counts = {
        "categories": 0,
        "foods": 0,
        "meals": 0,
        "meal_items": 0,
        "metrics": 0,
    }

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
        category, category_created = FoodCategory.objects.get_or_create(
            slug=spec["slug"],
            defaults={
                "name": spec["category"],
                "description": spec["category"] + " foods.",
            },
        )
        if category_created:
            created_counts["categories"] += 1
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
                created_counts["foods"] += 1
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

    today = timezone.localdate()
    history_counts = _seed_annual_history(
        user,
        list(Food.objects.filter(is_active=True).order_by("name", "id")),
        today,
    )
    created_counts.update(history_counts)

    invalidate_cache_entry(
        "meal-daily-history",
        request.user,
        f"/api/v1/meals/daily/?date={today.isoformat()}",
    )

    return success_response(
        data={
            "created": sum(created_counts.values()),
            "created_counts": created_counts,
            "days": 365,
            "from_date": (today - timezone.timedelta(days=364)).isoformat(),
            "through_date": today.isoformat(),
            "foods": Food.objects.filter(is_active=True).count(),
        },
        message="365 days of development data generated successfully.",
    )


from django.urls import path

urlpatterns = [
    path("health/", health, name="api-health"),
    path("dev/seed/", seed_development_data, name="dev-seed"),
]
