"""Generate repeatable demo data for local development."""

from decimal import Decimal

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from accounts.management.commands.create_demo_user import DEMO_EMAIL
from accounts.models import User
from foods.models import Food
from health_app.views import _seed_annual_history
from profiles.models import NutritionGoal, UserProfile


class Command(BaseCommand):
    help = "Generate default development data for the demo account."

    @transaction.atomic
    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError(
                "Demo data can only be generated when DJANGO_DEBUG=true."
            )

        call_command("seed_foods")

        call_command("create_demo_user", "--reset-password")

        user = User.objects.get(email=DEMO_EMAIL)

        profile, _ = UserProfile.objects.get_or_create(user=user)
        profile_changed = False
        if not profile.height_cm:
            profile.height_cm = Decimal("170.00")
            profile_changed = True
        if not profile.weight_kg:
            profile.weight_kg = Decimal("70.00")
            profile_changed = True
        if not profile.age:
            profile.age = 30
            profile_changed = True
        if not profile.biological_sex:
            profile.biological_sex = "male"
            profile_changed = True
        if not profile.activity_level:
            profile.activity_level = "moderate"
            profile_changed = True
        if profile_changed:
            profile.save()

        goal, _ = NutritionGoal.objects.get_or_create(
            user=user,
            defaults={
                "daily_calories": Decimal("2200"),
                "protein_g": Decimal("150"),
                "carbs_g": Decimal("250"),
                "fat_g": Decimal("70"),
            },
        )
        goal_changed = False
        for field, value in (
            ("daily_calories", Decimal("2200")),
            ("protein_g", Decimal("150")),
            ("carbs_g", Decimal("250")),
            ("fat_g", Decimal("70")),
        ):
            if not getattr(goal, field):
                setattr(goal, field, value)
                goal_changed = True
        if goal_changed:
            goal.save()

        today = timezone.localdate()
        counts = _seed_annual_history(
            user,
            list(Food.objects.filter(is_active=True).order_by("name", "id")),
            today,
        )

        self.stdout.write(
            self.style.SUCCESS(
                "Default demo data generated for "
                f"{DEMO_EMAIL}: {counts['meals']} meals, "
                f"{counts['meal_items']} meal items, and "
                f"{counts['metrics']} health metrics."
            )
        )
