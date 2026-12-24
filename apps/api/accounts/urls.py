"""URL routes for account authentication and identity."""

from django.urls import path

from accounts.views import (
    AccountDeletionView,
    CurrentUserView,
    LoginView,
    LogoutView,
    PasswordChangeView,
    RefreshTokenView,
    RegisterView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("refresh/", RefreshTokenView.as_view(), name="auth-refresh"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("password/change/", PasswordChangeView.as_view(), name="auth-password-change"),
    path("delete/", AccountDeletionView.as_view(), name="auth-delete"),
    path("me/", CurrentUserView.as_view(), name="auth-me"),
]
