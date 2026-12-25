"""Tests for development-only account utilities."""

from io import StringIO

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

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
            password="DifferentPassword123!",  # nosec: test-only credential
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


class AccountSecurityApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="security-user",
            email="security@example.com",
            password="OldPassword123!",  # nosec: test-only credential
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def test_password_change_requires_and_accepts_current_password(self):
        rejected = self.client.post(
            "/api/v1/auth/password/change/",
            {"current_password": "wrong", "new_password": "NewPassword123!"},  # nosec: test-only credentials
            format="json",
        )
        self.assertEqual(rejected.status_code, 400)

        accepted = self.client.post(
            "/api/v1/auth/password/change/",
            {"current_password": "OldPassword123!", "new_password": "NewPassword123!"},  # nosec: test-only credentials
            format="json",
        )
        self.assertEqual(accepted.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("NewPassword123!"))

    def test_account_deletion_requires_password_confirmation(self):
        rejected = self.client.post(
            "/api/v1/auth/delete/",
            {"password": "wrong"},  # nosec: test-only credential
            format="json",
        )
        self.assertEqual(rejected.status_code, 400)

        accepted = self.client.post(
            "/api/v1/auth/delete/",
            {"password": "OldPassword123!"},  # nosec: test-only credential
            format="json",
        )
        self.assertEqual(accepted.status_code, 200)
        self.assertFalse(User.objects.filter(id=self.user.id).exists())
