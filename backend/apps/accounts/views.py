from django.contrib.auth import authenticate
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.models import ApprovalStatus, AuthProvider, Role, SupportedLanguage
from apps.accounts.serializers import LoginSerializer, RegisterSerializer, UserSerializer
from apps.accounts.services import (
    assert_user_can_authenticate,
    attach_role_profile,
    get_or_create_google_user,
    notify_admins_of_pending_user,
    verify_google_id_token,
)
from apps.audit_logs.models import AuditLog
from apps.notifications.models import Notification
from apps.notifications.templates_i18n import render_notification
from common.i18n import LANGUAGE_NATIVE_NAMES, SUPPORTED_LANGUAGES
from django.conf import settings


def tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


def pending_response(user):
    copy = render_notification("account_pending", user.preferred_language)
    return Response(
        {
            "detail": copy["body"],
            "approval_status": user.approval_status,
            "user": UserSerializer(user).data,
            "tokens": None,
        },
        status=status.HTTP_202_ACCEPTED,
    )


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        notify_admins_of_pending_user(user)
        AuditLog.objects.create(
            actor=user,
            action="user.registered",
            object_type="User",
            object_id=str(user.id),
            metadata={"role": user.primary_role},
        )
        Notification.objects.create(
            user=user,
            **render_notification("account_pending", user.preferred_language),
            category="account_pending",
            channel=Notification.Channel.IN_APP,
        )
        return pending_response(user)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        email = request.data.get("email", "").lower()
        password = request.data.get("password", "")
        user = authenticate(request, username=email, password=password)
        if user is None:
            serializer.is_valid(raise_exception=True)
            user = serializer.validated_data["user"]
        try:
            assert_user_can_authenticate(user)
        except PermissionError as exc:
            code = status.HTTP_403_FORBIDDEN
            payload = {"detail": str(exc), "approval_status": user.approval_status}
            if user.approval_status == ApprovalStatus.PENDING:
                code = status.HTTP_403_FORBIDDEN
                payload["user"] = UserSerializer(user).data
            return Response(payload, status=code)
        return Response({"user": UserSerializer(user).data, "tokens": tokens_for_user(user)})


class GoogleConfigView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        client_id = getattr(settings, "GOOGLE_OAUTH_CLIENT_ID", "") or ""
        return Response(
            {
                "enabled": bool(client_id)
                or getattr(settings, "GOOGLE_AUTH_ALLOW_MOCK", False),
                "client_id": client_id,
                "mock_allowed": getattr(settings, "GOOGLE_AUTH_ALLOW_MOCK", False),
            }
        )


class GoogleAuthView(APIView):
    """Exchange a Google ID token for BrightFuture JWT (after admin approval)."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        id_token = (request.data.get("id_token") or request.data.get("credential") or "").strip()
        if not id_token:
            return Response(
                {"detail": "Google id_token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        role = request.data.get("role") or Role.LEARNER
        if role not in {Role.LEARNER, Role.MENTOR, Role.SCHOLARSHIP_PROVIDER}:
            role = Role.LEARNER
        preferred_language = request.data.get("preferred_language") or "en"
        try:
            claims = verify_google_id_token(id_token)
            user, created = get_or_create_google_user(
                claims,
                role=role,
                preferred_language=preferred_language,
                organisation_name=request.data.get("organisation_name") or "",
            )
            if not created and role != user.primary_role:
                # Existing account keeps its role; allow additive learner profile only.
                pass
            elif created:
                pass
            else:
                # Ensure learner/mentor profile exists for returning Google users.
                attach_role_profile(user, user.primary_role)
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        try:
            assert_user_can_authenticate(user)
        except PermissionError as exc:
            if user.approval_status == ApprovalStatus.PENDING:
                return pending_response(user)
            return Response(
                {"detail": str(exc), "approval_status": user.approval_status},
                status=status.HTTP_403_FORBIDDEN,
            )
        return Response(
            {
                "user": UserSerializer(user).data,
                "tokens": tokens_for_user(user),
                "created": created,
            }
        )


class MeView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)


class LogoutView(APIView):
    def post(self, request):
        refresh = request.data.get("refresh")
        if not refresh:
            return Response(
                {"detail": "refresh token required"}, status=status.HTTP_400_BAD_REQUEST
            )
        try:
            token = RefreshToken(refresh)
            token.blacklist()
        except Exception:
            return Response({"detail": "Invalid token"}, status=status.HTTP_400_BAD_REQUEST)
        return Response({"detail": "Logged out"})


class LanguagesView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(
            {
                "default": "en",
                "languages": [
                    {"code": code, "native_name": LANGUAGE_NATIVE_NAMES[code]}
                    for code in SUPPORTED_LANGUAGES
                ],
            }
        )


class PreferredLanguageView(APIView):
    def patch(self, request):
        language = request.data.get("preferred_language") or request.data.get("language")
        if language not in SupportedLanguage.values:
            return Response(
                {"detail": "Unsupported language. Use en, pt, es or fr."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = request.user
        user.preferred_language = language
        user.locale = language
        user.save(update_fields=["preferred_language", "locale", "updated_at"])
        AuditLog.objects.create(
            actor=user,
            action="user.language_updated",
            object_type="User",
            object_id=str(user.id),
            metadata={"preferred_language": language},
        )
        return Response(UserSerializer(user).data)
