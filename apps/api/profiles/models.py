"""User profile, body measurement, and nutrition goal models."""

import uuid
from decimal import Decimal

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q


class ActivityLevel(models.TextChoices):
    SEDENTARY = "sedentary", "Sedentary"
    LIGHT = "light", "Lightly Active"
    MODERATE = "moderate", "Moderately Active"
    ACTIVE = "active", "Active"
    VERY_ACTIVE = "very_active", "Very Active"


class BiologicalSex(models.TextChoices):
    FEMALE = "female", "Female"
    MALE = "male", "Male"
    OTHER = "other", "Other"
    PREFER_NOT_TO_SAY = "prefer_not_to_say", "Prefer not to say"


class UserProfile(models.Model):
    """Personal profile and anthropometric measurements in metric units (cm, kg)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    height_cm = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal("50.00")),
            MaxValueValidator(Decimal("300.00")),
        ],
        help_text="Height in centimeters (cm).",
    )
    weight_kg = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal("20.00")),
            MaxValueValidator(Decimal("500.00")),
        ],
        help_text="Weight in kilograms (kg).",
    )
    age = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(1), MaxValueValidator(130)],
    )
    biological_sex = models.CharField(
        max_length=32,
        choices=BiologicalSex.choices,
        null=True,
        blank=True,
    )
    activity_level = models.CharField(
        max_length=20,
        choices=ActivityLevel.choices,
        null=True,
        blank=True,
    )
    date_of_birth = models.DateField(null=True, blank=True)
    location = models.CharField(max_length=150, blank=True, default="")
    bio = models.TextField(max_length=500, blank=True, default="")
    target_weight_kg = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal("20.00")),
            MaxValueValidator(Decimal("500.00")),
        ],
        help_text="Target weight in kilograms (kg).",
    )
    dietary_preferences = models.JSONField(default=list, blank=True)
    allergies = models.JSONField(default=list, blank=True)
    avatar_url = models.URLField(
        blank=True,
        default="",
        max_length=500,
        help_text="Public URL of the user's avatar image (WebP for uploads).",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "profiles_user_profile"
        constraints = [
            models.CheckConstraint(
                condition=Q(height_cm__isnull=True)
                | (Q(height_cm__gte=50) & Q(height_cm__lte=300)),
                name="profiles_height_cm_range",
            ),
            models.CheckConstraint(
                condition=Q(weight_kg__isnull=True)
                | (Q(weight_kg__gte=20) & Q(weight_kg__lte=500)),
                name="profiles_weight_kg_range",
            ),
            models.CheckConstraint(
                condition=Q(age__isnull=True) | (Q(age__gte=1) & Q(age__lte=130)),
                name="profiles_age_range",
            ),
        ]

    def __str__(self) -> str:
        return f"Profile for {self.user_id}"


class NutritionGoal(models.Model):
    """User-configured daily calorie (kcal) and macronutrient (g) targets."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="nutrition_goal",
    )
    daily_calories = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal("0.00")),
            MaxValueValidator(Decimal("15000.00")),
        ],
        help_text="Daily calorie target in kcal.",
    )
    protein_g = models.DecimalField(
        max_digits=7,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal("0.00")),
            MaxValueValidator(Decimal("1000.00")),
        ],
        help_text="Daily protein target in grams (g).",
    )
    carbs_g = models.DecimalField(
        max_digits=7,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal("0.00")),
            MaxValueValidator(Decimal("2000.00")),
        ],
        help_text="Daily carbohydrate target in grams (g).",
    )
    fat_g = models.DecimalField(
        max_digits=7,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal("0.00")),
            MaxValueValidator(Decimal("1000.00")),
        ],
        help_text="Daily fat target in grams (g).",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "profiles_nutrition_goal"
        constraints = [
            models.CheckConstraint(
                condition=Q(daily_calories__isnull=True)
                | (Q(daily_calories__gte=0) & Q(daily_calories__lte=15000)),
                name="profiles_goal_calories_range",
            ),
            models.CheckConstraint(
                condition=Q(protein_g__isnull=True)
                | (Q(protein_g__gte=0) & Q(protein_g__lte=1000)),
                name="profiles_goal_protein_range",
            ),
            models.CheckConstraint(
                condition=Q(carbs_g__isnull=True)
                | (Q(carbs_g__gte=0) & Q(carbs_g__lte=2000)),
                name="profiles_goal_carbs_range",
            ),
            models.CheckConstraint(
                condition=Q(fat_g__isnull=True)
                | (Q(fat_g__gte=0) & Q(fat_g__lte=1000)),
                name="profiles_goal_fat_range",
            ),
        ]

    def __str__(self) -> str:
        return f"NutritionGoal for {self.user_id}"
