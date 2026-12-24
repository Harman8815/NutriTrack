"""URL routing for food catalog endpoints."""

from django.urls import path

from foods.views import (
    FoodCategoryListView,
    FoodDetailView,
    FoodFavoriteView,
    FoodListView,
)

urlpatterns = [
    path("", FoodListView.as_view(), name="food-list"),
    path("categories/", FoodCategoryListView.as_view(), name="food-category-list"),
    path("<str:food_id>/favorite/", FoodFavoriteView.as_view(), name="food-favorite"),
    path("<str:food_id>/", FoodDetailView.as_view(), name="food-detail"),
]
