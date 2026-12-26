"""URL routing for profile and nutrition goal endpoints."""

from django.urls import path

from profiles.views import NutritionGoalView, UserProfileImageView, UserProfileView

urlpatterns = [
    path("profile/", UserProfileView.as_view(), name="user-profile"),
    path("profile/image/", UserProfileImageView.as_view(), name="user-profile-image"),
    path("goals/", NutritionGoalView.as_view(), name="nutrition-goals"),
]
