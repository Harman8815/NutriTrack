"""Views for authenticated user profile, avatar image, and nutrition goals management."""

from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from health_app.cache import cache_get
from health_app.responses import success_response
from profiles.models import NutritionGoal, UserProfile
from profiles.serializers import NutritionGoalSerializer, UserProfileSerializer
from profiles.services import (
    build_absolute_media_url,
    process_uploaded_image,
    remove_avatar_file,
    validate_image_url,
)


@cache_get()
class UserProfileView(APIView):
    """Retrieve or update the authenticated user's profile and BMI."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = UserProfile.objects.filter(user=request.user).first()
        if profile is None:
            return success_response(
                data={
                    "height_cm": None,
                    "weight_kg": None,
                    "age": None,
                    "biological_sex": None,
                    "activity_level": None,
                    "date_of_birth": None,
                    "location": "",
                    "bio": "",
                    "target_weight_kg": None,
                    "dietary_preferences": [],
                    "allergies": [],
                    "avatar_url": "",
                    "units": {"height": "cm", "weight": "kg"},
                    "bmi": None,
                    "updated_at": None,
                }
            )
        return success_response(data=UserProfileSerializer(profile).data)

    def put(self, request):
        return self._save(request, partial=False)

    def patch(self, request):
        return self._save(request, partial=True)

    def _save(self, request, partial: bool):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(
            instance=profile,
            data=request.data,
            partial=partial,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(
            data=serializer.data,
            message="Profile updated successfully.",
        )


class UserProfileImageView(APIView):
    """Change the authenticated user's avatar image.

    Accepts either a multipart file upload (``image``) which is converted to
    WebP, or a JSON body with ``image_url`` which is verified to point to a
    real image before being stored as a preview URL.
    """

    permission_classes = [IsAuthenticated]

    def patch(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)

        uploaded_file = request.FILES.get("image")
        image_url = request.data.get("image_url")

        if bool(uploaded_file) == bool(image_url):
            return success_response(
                data=None,
                message="Provide either an image file or an image_url, not both.",
                status_code=400,
            )

        if uploaded_file is not None:
            storage_name = process_uploaded_image(uploaded_file, request.user.id)
            new_url = build_absolute_media_url(request, storage_name)
            remove_avatar_file(profile.avatar_url)
            profile.avatar_url = new_url
            profile.save(update_fields=["avatar_url"])
        else:
            profile.avatar_url = validate_image_url(image_url)
            profile.save(update_fields=["avatar_url"])

        return success_response(
            data=UserProfileSerializer(profile).data,
            message="Avatar image updated successfully.",
        )

    def delete(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        remove_avatar_file(profile.avatar_url)
        profile.avatar_url = ""
        profile.save(update_fields=["avatar_url"])
        return success_response(
            data=UserProfileSerializer(profile).data,
            message="Avatar image removed successfully.",
        )


@cache_get()
class NutritionGoalView(APIView):
    """Retrieve or update the authenticated user's daily nutrition targets."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        goal = NutritionGoal.objects.filter(user=request.user).first()
        if goal is None:
            return success_response(
                data={
                    "daily_calories": None,
                    "protein_g": None,
                    "carbs_g": None,
                    "fat_g": None,
                    "units": {
                        "daily_calories": "kcal",
                        "protein_g": "g",
                        "carbs_g": "g",
                        "fat_g": "g",
                    },
                    "updated_at": None,
                }
            )
        return success_response(data=NutritionGoalSerializer(goal).data)

    def put(self, request):
        return self._save(request, partial=False)

    def patch(self, request):
        return self._save(request, partial=True)

    def _save(self, request, partial: bool):
        goal, _ = NutritionGoal.objects.get_or_create(user=request.user)
        serializer = NutritionGoalSerializer(
            instance=goal,
            data=request.data,
            partial=partial,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(
            data=serializer.data,
            message="Nutrition goals updated successfully.",
        )
