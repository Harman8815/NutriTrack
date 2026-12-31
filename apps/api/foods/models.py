"""Food catalog and nutrition basis models (independent of user meal records)."""

import re
import uuid
from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Q

from nutrition.units import UNIT_CHOICES


def generate_fullname(name: str) -> str:
    """Build a lowercase, underscore-separated identifier from a food name."""
    slug = name.lower()
    slug = re.sub(r"[^a-z0-9\s]", "", slug)
    slug = re.sub(r"\s+", "_", slug.strip())
    slug = re.sub(r"_+", "_", slug)
    return slug.strip("_") or "food"


class FoodCategory(models.Model):
    """Classification group for catalog foods (e.g., Fruit, Protein, Grain)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    description = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "foods_category"
        ordering = ["name"]
        verbose_name_plural = "food categories"

    def __str__(self) -> str:
        return self.name


class FoodSource(models.TextChoices):
    VERIFIED = "verified", "Verified database"
    MANUAL = "manual", "Manually created"
    IMPORTED = "imported", "Imported"


class DietaryType(models.TextChoices):
    VEGETARIAN = "vegetarian", "Vegetarian"
    VEGAN = "vegan", "Vegan"
    NON_VEGETARIAN = "non_vegetarian", "Non-vegetarian"


class Food(models.Model):
    """Catalog food entry with default serving definition and conversion equivalents."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.ForeignKey(
        FoodCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="foods",
    )
    name = models.CharField(max_length=200, db_index=True)
    fullname = models.CharField(max_length=200, unique=True)
    brand = models.CharField(max_length=150, blank=True, null=True)
    default_serving_size = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    default_serving_unit = models.CharField(max_length=20, choices=UNIT_CHOICES)
    gram_equivalent = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal("0.01"))],
        help_text="Grams per default serving, used for cross-unit and serving conversions.",
    )
    ml_equivalent = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal("0.01"))],
        help_text="Milliliters per default serving, used for volume conversions.",
    )
    description = models.TextField(blank=True, default="")
    image = models.URLField(blank=True, default="")
    best_enjoyed = models.TextField(blank=True, default="")
    cuisine = models.CharField(max_length=100, blank=True, default="")
    dietary_type = models.CharField(
        max_length=20,
        choices=DietaryType.choices,
        blank=True,
        default="",
    )
    source = models.CharField(
        max_length=20,
        choices=FoodSource.choices,
        default=FoodSource.VERIFIED,
        db_index=True,
    )
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "foods_food"
        ordering = ["name", "id"]
        indexes = [
            models.Index(fields=["category", "name"], name="foods_cat_name_idx"),
            models.Index(fields=["is_active", "name"], name="foods_active_name_idx"),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(default_serving_size__gt=0),
                name="foods_default_serving_size_gt_0",
            ),
            models.CheckConstraint(
                condition=Q(gram_equivalent__isnull=True) | Q(gram_equivalent__gt=0),
                name="foods_gram_equivalent_gt_0",
            ),
            models.CheckConstraint(
                condition=Q(ml_equivalent__isnull=True) | Q(ml_equivalent__gt=0),
                name="foods_ml_equivalent_gt_0",
            ),
        ]

    def _compute_fullname(self) -> str:
        base = generate_fullname(self.name)[:200].rstrip("_")
        candidate = base
        counter = 1
        while True:
            queryset = Food.objects.filter(fullname=candidate)
            if self.pk is not None:
                queryset = queryset.exclude(pk=self.pk)
            if not queryset.exists():
                break
            counter += 1
            candidate = f"{base[:190]}_{counter}"[:200]
        return candidate

    def save(self, *args, **kwargs):
        self.fullname = self._compute_fullname()
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.name} ({self.default_serving_size} {self.default_serving_unit})"


class FoodNutrition(models.Model):
    """Macronutrient and micronutrient values anchored to an explicit serving basis."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    food = models.OneToOneField(
        Food,
        on_delete=models.CASCADE,
        related_name="nutrition",
    )
    serving_quantity = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    serving_unit = models.CharField(max_length=20, choices=UNIT_CHOICES)

    # Core macronutrients (nullable so unverified values are never treated as zero)
    calories = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    protein_g = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    carbs_g = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    fat_g = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )

    # Extended micronutrients and breakdown fields
    fiber_g = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    sugar_g = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    saturated_fat_g = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    sodium_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    potassium_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    cholesterol_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    calcium_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    iron_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    vitamin_a_mcg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    vitamin_c_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    vitamin_d_mcg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    vitamin_e_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    vitamin_k_mcg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    thiamin_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    riboflavin_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    niacin_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    vitamin_b6_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    folate_mcg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    vitamin_b12_mcg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    magnesium_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    phosphorus_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    zinc_mg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )
    selenium_mcg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal(0))],
    )

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "foods_nutrition"
        constraints = [
            models.CheckConstraint(
                condition=Q(serving_quantity__gt=0),
                name="foods_nutrition_serving_qty_gt_0",
            ),
            models.CheckConstraint(
                condition=Q(calories__isnull=True) | Q(calories__gte=0),
                name="foods_nutrition_calories_gte_0",
            ),
            models.CheckConstraint(
                condition=Q(protein_g__isnull=True) | Q(protein_g__gte=0),
                name="foods_nutrition_protein_gte_0",
            ),
            models.CheckConstraint(
                condition=Q(carbs_g__isnull=True) | Q(carbs_g__gte=0),
                name="foods_nutrition_carbs_gte_0",
            ),
            models.CheckConstraint(
                condition=Q(fat_g__isnull=True) | Q(fat_g__gte=0),
                name="foods_nutrition_fat_gte_0",
            ),
        ]

    def __str__(self) -> str:
        return f"Nutrition for {self.food.name} per {self.serving_quantity} {self.serving_unit}"


class FoodFavorite(models.Model):
    """A user's catalog food bookmark."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favorite_foods",
    )
    food = models.ForeignKey(
        Food,
        on_delete=models.CASCADE,
        related_name="favorited_by",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "foods_food_favorite"
        ordering = ["-created_at", "food__name"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "food"],
                name="foods_favorite_user_food_unique",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.user_id} favorites {self.food_id}"
