"""Create a development-only account for trying the application."""

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from accounts.models import User

DEMO_EMAIL = "demo@healthtrack.local"
DEMO_PASSWORD = "HealthTrackDemo2026!"  # nosec: development-only demo credential


class Command(BaseCommand):
    help = "Create the development demo user."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset-password",
            action="store_true",
            help="Reset the password if the demo account already exists.",
        )

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError(
                "The demo user can only be created when DJANGO_DEBUG=true."
            )

        user, created = User.objects.get_or_create(
            email=DEMO_EMAIL,
            defaults={
                "username": DEMO_EMAIL,
                "first_name": "Demo",
                "last_name": "User",
            },
        )
        if created or options["reset_password"]:
            user.set_password(DEMO_PASSWORD)
            user.save(update_fields=["password"])
        else:
            raise CommandError(
                "The demo account already exists. Use --reset-password to "
                "set its password to the documented demo password."
            )

        self.stdout.write(
            self.style.SUCCESS(f"Demo account ready: {DEMO_EMAIL} / {DEMO_PASSWORD}")
        )
