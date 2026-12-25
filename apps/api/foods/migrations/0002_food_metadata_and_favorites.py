import uuid

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("foods", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.AddField(
            model_name="food",
            name="cuisine",
            field=models.CharField(blank=True, default="", max_length=100),
        ),
        migrations.AddField(
            model_name="food",
            name="dietary_type",
            field=models.CharField(
                blank=True,
                choices=[
                    ("vegetarian", "Vegetarian"),
                    ("vegan", "Vegan"),
                    ("non_vegetarian", "Non-vegetarian"),
                ],
                default="",
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name="food",
            name="source",
            field=models.CharField(
                choices=[
                    ("verified", "Verified database"),
                    ("manual", "Manually created"),
                    ("imported", "Imported"),
                ],
                db_index=True,
                default="verified",
                max_length=20,
            ),
        ),
        migrations.CreateModel(
            name="FoodFavorite",
            fields=[
                (
                    "id",
                    models.UUIDField(
                        default=uuid.uuid4,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "food",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="favorited_by",
                        to="foods.food",
                    ),
                ),
                (
                    "user",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="favorite_foods",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "db_table": "foods_food_favorite",
                "ordering": ["-created_at", "food__name"],
            },
        ),
        migrations.AddConstraint(
            model_name="foodfavorite",
            constraint=models.UniqueConstraint(
                fields=("user", "food"),
                name="foods_favorite_user_food_unique",
            ),
        ),
    ]
