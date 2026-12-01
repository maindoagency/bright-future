from django.contrib.auth import authenticate
from django.db import transaction
from rest_framework import serializers  # noqa: I001

from apps.accounts.models import (
    ApprovalStatus,
    AuthProvider,
    Role,
    SupportedLanguage,
    User,
)
from apps.accounts.services import attach_role_profile


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(min_length=8, write_only=True)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    role = serializers.ChoiceField(
        choices=[
            Role.LEARNER,
            Role.MENTOR,
            Role.SCHOLARSHIP_PROVIDER,
        ]
    )
    preferred_language = serializers.ChoiceField(
        choices=SupportedLanguage.choices,
        required=False,
        default=SupportedLanguage.ENGLISH,
    )
    organisation_name = serializers.CharField(required=False, allow_blank=True)

    def validate_email(self, value: str) -> str:
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value.lower()

    @transaction.atomic
    def create(self, validated_data):
        role = validated_data["role"]
        preferred_language = validated_data.get(
            "preferred_language", SupportedLanguage.ENGLISH
        )
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
            primary_role=role,
            preferred_language=preferred_language,
            locale=preferred_language,
            auth_provider=AuthProvider.PASSWORD,
            approval_status=ApprovalStatus.PENDING,
        )
        attach_role_profile(
            user,
            role,
            organisation_name=validated_data.get("organisation_name") or "",
        )
        return user


class UserSerializer(serializers.ModelSerializer):
    roles = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "primary_role",
            "roles",
            "country",
            "timezone",
            "locale",
            "preferred_language",
            "email_verified",
            "auth_provider",
            "approval_status",
            "created_at",
        ]

    def get_roles(self, obj: User) -> list[str]:
        return list(obj.role_assignments.values_list("role", flat=True))


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(
            request=self.context.get("request"),
            email=attrs["email"].lower(),
            password=attrs["password"],
        )
        if not user:
            # AbstractBaseUser auth backend expects USERNAME_FIELD
            try:
                candidate = User.objects.get(email__iexact=attrs["email"])
            except User.DoesNotExist as exc:
                raise serializers.ValidationError("Invalid email or password.") from exc
            if not candidate.check_password(attrs["password"]):
                raise serializers.ValidationError("Invalid email or password.")
            if not candidate.is_active or candidate.suspended_at:
                raise serializers.ValidationError("This account is inactive.")
            user = candidate
        if not user.is_active or user.suspended_at:
            raise serializers.ValidationError("This account is inactive.")
        attrs["user"] = user
        return attrs
