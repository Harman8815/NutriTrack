from django.db import migrations, models


def backfill_meal_item_snapshots(apps, schema_editor):
    from nutrition.calculator import calculate_item_nutrition

    MealItem = apps.get_model("meals", "MealItem")
    for item in MealItem.objects.select_related("food").iterator():
        item.food_name_snapshot = item.food.name
        try:
            calculated = calculate_item_nutrition(
                item.food,
                item.quantity,
                item.serving_unit,
            )
        except Exception:  # noqa: BLE001
            item.calories_snapshot = None
            item.protein_snapshot_g = None
            item.carbs_snapshot_g = None
            item.fat_snapshot_g = None
        else:
            item.calories_snapshot = calculated["calories"]
            item.protein_snapshot_g = calculated["protein_g"]
            item.carbs_snapshot_g = calculated["carbs_g"]
            item.fat_snapshot_g = calculated["fat_g"]
        item.save(
            update_fields=[
                "food_name_snapshot",
                "calories_snapshot",
                "protein_snapshot_g",
                "carbs_snapshot_g",
                "fat_snapshot_g",
            ]
        )


class Migration(migrations.Migration):
    dependencies = [
        ("meals", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="mealitem",
            name="food_name_snapshot",
            field=models.CharField(blank=True, default="", max_length=200),
        ),
        migrations.AddField(
            model_name="mealitem",
            name="calories_snapshot",
            field=models.DecimalField(
                blank=True, decimal_places=2, max_digits=12, null=True
            ),
        ),
        migrations.AddField(
            model_name="mealitem",
            name="protein_snapshot_g",
            field=models.DecimalField(
                blank=True, decimal_places=2, max_digits=12, null=True
            ),
        ),
        migrations.AddField(
            model_name="mealitem",
            name="carbs_snapshot_g",
            field=models.DecimalField(
                blank=True, decimal_places=2, max_digits=12, null=True
            ),
        ),
        migrations.AddField(
            model_name="mealitem",
            name="fat_snapshot_g",
            field=models.DecimalField(
                blank=True, decimal_places=2, max_digits=12, null=True
            ),
        ),
        migrations.RunPython(backfill_meal_item_snapshots, migrations.RunPython.noop),
    ]
