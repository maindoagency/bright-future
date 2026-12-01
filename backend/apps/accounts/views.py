from django.contrib.auth import authenticate
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.models import SupportedLanguage
from apps.accounts.serializers import LoginSerializer, RegisterSerializer, UserSerializer
from apps.audit_logs.models import AuditLog
from common.i18n import LANGUAGE_NATIVE_NAMES, SUPPORTED_LANGUAGES


def tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        AuditLog.objects.create(
            actor=user,
            action="user.registered",
            object_type="User",
            object_id=str(user.id),
            metadata={"role": user.primary_role},
        )
        return Response(
            {"user": UserSerializer(user).data, "tokens": tokens_for_user(user)},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        # Prefer Django authenticate with USERNAME_FIELD
        email = request.data.get("email", "").lower()
        password = request.data.get("password", "")
        user = authenticate(request, username=email, password=password)
        if user is None:
            serializer.is_valid(raise_exception=True)
            user = serializer.validated_data["user"]
        elif not user.is_active or user.suspended_at:
            return Response(
                {"detail": "This account is inactive."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return Response({"user": UserSerializer(user).data, "tokens": tokens_for_user(user)})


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
