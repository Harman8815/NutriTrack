"""URL routing for meal tracking endpoints."""

from django.urls import path

from meals.views import (
    CopyDayMealsView,
    DailyMealHistoryView,
    DuplicateMealView,
    MealDetailView,
    MealItemAddView,
    MealItemDetailView,
    MealListCreateView,
)

urlpatterns = [
    path("", MealListCreateView.as_view(), name="meal-list-create"),
    path("daily/", DailyMealHistoryView.as_view(), name="meal-daily-history"),
    path("copy-day/", CopyDayMealsView.as_view(), name="meal-copy-day"),
    path(
        "<str:meal_id>/duplicate/", DuplicateMealView.as_view(), name="meal-duplicate"
    ),
    path("<str:meal_id>/", MealDetailView.as_view(), name="meal-detail"),
    path("<str:meal_id>/items/", MealItemAddView.as_view(), name="meal-item-add"),
    path(
        "<str:meal_id>/items/<str:item_id>/",
        MealItemDetailView.as_view(),
        name="meal-item-detail",
    ),
]
