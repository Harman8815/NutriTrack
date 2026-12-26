from django.db import migrations

from foods.enrichment import ENRICHMENTS


def backfill_enrichments(apps, schema_editor):
    Food = apps.get_model("foods", "Food")
    FoodNutrition = apps.get_model("foods", "FoodNutrition")
    for name, entry in ENRICHMENTS.items():
        food = Food.objects.filter(name=name).first()
        if food is None:
            continue
        if entry.get("description"):
            Food.objects.filter(pk=food.pk).update(description=entry["description"])
        if entry.get("best_enjoyed"):
            Food.objects.filter(pk=food.pk).update(best_enjoyed=entry["best_enjoyed"])
        micros = entry.get("micronutrients") or {}
        if micros:
            nutrition = FoodNutrition.objects.filter(food_id=food.id).first()
            if nutrition is not None:
                for field, value in micros.items():
                    if getattr(nutrition, field, None) is None:
                        FoodNutrition.objects.filter(pk=nutrition.pk).update(
                            **{field: value}
                        )


class Migration(migrations.Migration):

    dependencies = [
        ("foods", "0005_food_best_enjoyed_food_image"),
    ]

    operations = [
        migrations.RunPython(backfill_enrichments, migrations.RunPython.noop),
    ]
