"""Tests for development-only account utilities."""

from io import StringIO

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase, override_settings

from accounts.management.commands.create_demo_user import DEMO_EMAIL, DEMO_PASSWORD
from accounts.models import User


class CreateDemoUserCommandTests(TestCase):
    @override_settings(DEBUG=True)
    def test_creates_demo_user(self):
        call_command("create_demo_user", stdout=StringIO())

        user = User.objects.get(email=DEMO_EMAIL)
        self.assertEqual(user.username, DEMO_EMAIL)
        self.assertTrue(user.check_password(DEMO_PASSWORD))

    @override_settings(DEBUG=True)
    def test_existing_user_requires_explicit_password_reset(self):
        User.objects.create_user(
            username=DEMO_EMAIL,
            email=DEMO_EMAIL,
            password="DifferentPassword123!",
        )

        with self.assertRaises(CommandError):
            call_command("create_demo_user", stdout=StringIO())

        call_command(
            "create_demo_user",
            "--reset-password",
            stdout=StringIO(),
        )
        user = User.objects.get(email=DEMO_EMAIL)
        self.assertTrue(user.check_password(DEMO_PASSWORD))

    @override_settings(DEBUG=False)
    def test_refuses_to_run_outside_debug_mode(self):
        with self.assertRaises(CommandError):
            call_command("create_demo_user", stdout=StringIO())
