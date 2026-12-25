"""Meal and meal-item models scoped to authenticated users."""

import uuid
from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Q

from foods.models import Food
from nutrition.units import UNIT_CHOICES


class MealType(models.TextChoices):
    BREAKFAST = "breakfast", "Breakfast"
    LUNCH = "lunch", "Lunch"
    DINNER = "dinner", "Dinner"
    SNACK = "snack", "Snack"


class Meal(models.Model):
    """A logged meal session belonging to a single user on a given date."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="meals",
    )
    meal_date = models.DateField(db_index=True)
    meal_type = models.CharField(max_length=20, choices=MealType.choices)
    recorded_time = models.TimeField(null=True, blank=True)
    notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "meals_meal"
        ordering = ["-meal_date", "recorded_time", "created_at"]
        indexes = [
            models.Index(
                fields=["user", "meal_date", "recorded_time"],
                name="meals_user_date_time_idx",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.user_id} | {self.meal_date} ({self.meal_type})"


class MealItem(models.Model):
    """An individual catalog food entry inside a meal with its own quantity and unit."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    meal = models.ForeignKey(
        Meal,
        on_delete=models.CASCADE,
        related_name="items",
    )
    food = models.ForeignKey(
        Food,
        on_delete=models.PROTECT,
        related_name="meal_items",
    )
    food_name_snapshot = models.CharField(max_length=200, blank=True, default="")
    calories_snapshot = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    protein_snapshot_g = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    carbs_snapshot_g = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    fat_snapshot_g = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    quantity = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    serving_unit = models.CharField(max_length=20, choices=UNIT_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "meals_meal_item"
        ordering = ["created_at", "id"]
        indexes = [
            models.Index(fields=["meal"], name="meals_item_meal_idx"),
            models.Index(fields=["food"], name="meals_item_food_idx"),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(quantity__gt=0),
                name="meals_item_quantity_gt_0",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.food.name}: {self.quantity} {self.serving_unit}"
