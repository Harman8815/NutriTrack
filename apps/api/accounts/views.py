"""Account authentication and profile identity views."""

from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.serializers import (
    AccountDeletionSerializer,
    LoginSerializer,
    PasswordChangeSerializer,
    RegisterSerializer,
    UserSerializer,
)
from health_app.responses import error_response, success_response


def _build_tokens(user) -> dict[str, str]:
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }


class RegisterView(APIView):
    """Register a new user and issue JWT tokens."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return success_response(
            data={
                "user": UserSerializer(user).data,
                "tokens": _build_tokens(user),
            },
            message="Account created successfully.",
            status_code=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    """Authenticate an existing user and return JWT tokens."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        return success_response(
            data={
                "user": UserSerializer(user).data,
                "tokens": _build_tokens(user),
            },
            message="Authenticated successfully.",
        )


class RefreshTokenView(APIView):
    """Refresh an access token using a valid refresh token."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = TokenRefreshSerializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError:
            return error_response(
                code="invalid_token",
                message="Refresh token is invalid or expired.",
                status_code=status.HTTP_401_UNAUTHORIZED,
            )
        return success_response(data=serializer.validated_data)


class LogoutView(APIView):
    """Blacklist a refresh token to log out."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        raw_refresh = request.data.get("refresh")
        if not raw_refresh:
            return error_response(
                code="validation_error",
                message="Refresh token is required.",
                details={"refresh": ["This field is required."]},
                status_code=status.HTTP_400_BAD_REQUEST,
            )
        try:
            token = RefreshToken(raw_refresh)
            token.blacklist()
        except TokenError:
            return error_response(
                code="invalid_token",
                message="Refresh token is invalid or expired.",
                status_code=status.HTTP_400_BAD_REQUEST,
            )
        return success_response(data=None, message="Logged out successfully.")


class PasswordChangeView(APIView):
    """Change the authenticated user's password."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PasswordChangeSerializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=None, message="Password changed successfully.")


class AccountDeletionView(APIView):
    """Delete the authenticated account after password confirmation."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = AccountDeletionSerializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        request.user.delete()
        return success_response(data=None, message="Account deleted successfully.")


class CurrentUserView(APIView):
    """Retrieve or update basic fields on the authenticated user."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return success_response(data=UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(
            request.user,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(
            data=serializer.data,
            message="Account updated successfully.",
        )
