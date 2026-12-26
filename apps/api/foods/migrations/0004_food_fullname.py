from django.db import migrations, models

from foods.models import generate_fullname


def backfill_fullnames(apps, schema_editor):
    Food = apps.get_model("foods", "Food")
    used = set()
    for food in Food.objects.order_by("created_at", "name").iterator():
        base = generate_fullname(food.name)[:200].rstrip("_")
        candidate = base
        counter = 1
        while candidate in used:
            counter += 1
            candidate = f"{base[:190]}_{counter}"[:200]
        used.add(candidate)
        Food.objects.filter(pk=food.pk).update(fullname=candidate)


class Migration(migrations.Migration):
    dependencies = [
        ("foods", "0002_food_metadata_and_favorites"),
    ]

    operations = [
        migrations.AddField(
            model_name="food",
            name="fullname",
            field=models.CharField(max_length=200, null=True, blank=True),
        ),
        migrations.RunPython(backfill_fullnames, migrations.RunPython.noop),
        migrations.AlterField(
            model_name="food",
            name="fullname",
            field=models.CharField(max_length=200, unique=True),
        ),
    ]
