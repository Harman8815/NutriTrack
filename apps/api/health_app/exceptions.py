"""Centralized DRF exception handling for consistent, safe error responses."""

import logging

from django.core.exceptions import PermissionDenied as DjangoPermissionDenied
from django.core.exceptions import ValidationError as DjangoValidationError
from django.http import Http404
from rest_framework import status
from rest_framework.exceptions import (
    APIException,
    AuthenticationFailed,
    MethodNotAllowed,
    NotAuthenticated,
    NotFound,
    PermissionDenied,
    ValidationError,
)
from rest_framework.views import exception_handler as drf_exception_handler

from health_app.responses import error_response

logger = logging.getLogger(__name__)


def _normalize_details(data):
    if isinstance(data, dict):
        return data
    if isinstance(data, list):
        return {"non_field_errors": data}
    if data is None:
        return None
    return {"detail": str(data)}


def custom_exception_handler(exc, context):
    """Map DRF, Django, and unexpected exceptions to the standard error envelope."""
    if isinstance(exc, DjangoValidationError):
        details = (
            exc.message_dict
            if hasattr(exc, "message_dict")
            else {"non_field_errors": exc.messages}
        )
        return error_response(
            code="validation_error",
            message="Validation failed for one or more fields.",
            status_code=status.HTTP_400_BAD_REQUEST,
            details=details,
        )

    if isinstance(exc, Http404):
        exc = NotFound()
    elif isinstance(exc, DjangoPermissionDenied):
        exc = PermissionDenied()

    response = drf_exception_handler(exc, context)
    if response is None:
        logger.exception("Unhandled exception in API view", exc_info=exc)
        return error_response(
            code="internal_error",
            message="An unexpected internal error occurred.",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    if isinstance(exc, ValidationError):
        return error_response(
            code="validation_error",
            message="Validation failed for one or more fields.",
            status_code=response.status_code,
            details=_normalize_details(response.data),
        )

    if isinstance(exc, NotAuthenticated):
        return error_response(
            code="not_authenticated",
            message="Authentication credentials were not provided.",
            status_code=status.HTTP_401_UNAUTHORIZED,
        )

    if isinstance(exc, AuthenticationFailed):
        return error_response(
            code="authentication_failed",
            message=str(getattr(exc, "detail", "Invalid authentication credentials.")),
            status_code=status.HTTP_401_UNAUTHORIZED,
        )

    if isinstance(exc, PermissionDenied):
        return error_response(
            code="permission_denied",
            message="You do not have permission to perform this action.",
            status_code=status.HTTP_403_FORBIDDEN,
        )

    if isinstance(exc, NotFound):
        return error_response(
            code="not_found",
            message="The requested resource was not found.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    if isinstance(exc, MethodNotAllowed):
        return error_response(
            code="method_not_allowed",
            message=f"Method '{context['request'].method}' is not allowed.",
            status_code=status.HTTP_405_METHOD_NOT_ALLOWED,
        )

    if isinstance(exc, APIException):
        code = getattr(exc, "default_code", "api_error")
        message = (
            str(exc.detail)
            if not isinstance(exc.detail, (dict, list))
            else "Request failed."
        )
        details = (
            _normalize_details(exc.detail)
            if isinstance(exc.detail, (dict, list))
            else None
        )
        return error_response(
            code=str(code),
            message=message,
            status_code=response.status_code,
            details=details,
        )

    return response
