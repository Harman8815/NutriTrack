"""Admin configuration for profile and nutrition goal models."""

from django.contrib import admin

from profiles.models import NutritionGoal, UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "height_cm",
        "weight_kg",
        "age",
        "activity_level",
        "updated_at",
    )
    search_fields = ("user__email", "user__username")


@admin.register(NutritionGoal)
class NutritionGoalAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "daily_calories",
        "protein_g",
        "carbs_g",
        "fat_g",
        "updated_at",
    )
    search_fields = ("user__email", "user__username")
