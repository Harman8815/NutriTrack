from decimal import Decimal

import django.core.validators
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("profiles", "0002_userprofile_avatar_url"),
    ]

    operations = [
        migrations.AddField(
            model_name="userprofile",
            name="date_of_birth",
            field=models.DateField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="userprofile",
            name="location",
            field=models.CharField(blank=True, default="", max_length=150),
        ),
        migrations.AddField(
            model_name="userprofile",
            name="bio",
            field=models.TextField(blank=True, default="", max_length=500),
        ),
        migrations.AddField(
            model_name="userprofile",
            name="target_weight_kg",
            field=models.DecimalField(
                blank=True,
                decimal_places=2,
                help_text="Target weight in kilograms (kg).",
                max_digits=6,
                null=True,
                validators=[
                    django.core.validators.MinValueValidator(Decimal("20.00")),
                    django.core.validators.MaxValueValidator(Decimal("500.00")),
                ],
            ),
        ),
        migrations.AddField(
            model_name="userprofile",
            name="dietary_preferences",
            field=models.JSONField(blank=True, default=list),
        ),
        migrations.AddField(
            model_name="userprofile",
            name="allergies",
            field=models.JSONField(blank=True, default=list),
        ),
    ]
