"""Account registration helpers, Google verification and approval emails."""

from __future__ import annotations

import logging
from typing import Any

from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import (
    ApprovalStatus,
    AuthProvider,
    Role,
    RoleAssignment,
    SupportedLanguage,
    User,
)
from apps.audit_logs.models import AuditLog
from apps.learners.models import LearnerProfile
from apps.mentors.models import MentorProfile
from apps.notifications.models import Notification
from apps.notifications.templates_i18n import render_notification
from apps.providers.models import Organisation, OrganisationMembership

logger = logging.getLogger(__name__)


def attach_role_profile(
    user: User,
    role: str,
    *,
    organisation_name: str = "",
) -> None:
    org = None
    if role == Role.SCHOLARSHIP_PROVIDER:
        name = organisation_name or f"{user.email} Organisation"
        org = Organisation.objects.create(name=name, created_by=user)
        OrganisationMembership.objects.create(
            organisation=org, user=user, is_admin=True
        )
    RoleAssignment.objects.get_or_create(
        user=user, role=role, organisation=org, institution=None
    )
    if role == Role.LEARNER:
        LearnerProfile.objects.get_or_create(
            user=user, defaults={"display_name": user.full_name}
        )
    if role == Role.MENTOR:
        MentorProfile.objects.get_or_create(user=user)


def notify_admins_of_pending_user(user: User) -> None:
    from django.db.models import Q

    admins = User.objects.filter(approval_status=ApprovalStatus.APPROVED).filter(
        Q(is_superuser=True)
        | Q(primary_role=Role.PLATFORM_SUPER_ADMIN)
        | Q(role_assignments__role=Role.PLATFORM_SUPER_ADMIN)
    ).distinct()
    title = "New account awaiting approval"
    body = f"{user.email} registered as {user.primary_role} and needs approval."
    for admin in admins:
        Notification.objects.create(
            user=admin,
            title=title,
            body=body,
            category="account_approval",
            channel=Notification.Channel.IN_APP,
            data={"user_id": str(user.id)},
        )
        if admin.email:
            try:
                send_mail(
                    subject=title,
                    message=body,
                    from_email=getattr(
                        settings, "DEFAULT_FROM_EMAIL", "noreply@brightfuture.local"
                    ),
                    recipient_list=[admin.email],
                    fail_silently=True,
                )
            except Exception:  # noqa: BLE001
                logger.exception("Failed to email admin %s", admin.email)


def send_account_approved_email(user: User) -> None:
    copy = render_notification("account_approved", user.preferred_language)
    Notification.objects.create(
        user=user,
        title=copy["title"],
        body=copy["body"],
        category="account_approved",
        channel=Notification.Channel.EMAIL,
        data={"approval_status": user.approval_status},
    )
    try:
        send_mail(
            subject=copy["title"],
            message=copy["body"],
            from_email=getattr(
                settings, "DEFAULT_FROM_EMAIL", "noreply@brightfuture.local"
            ),
            recipient_list=[user.email],
            fail_silently=False,
        )
    except Exception:  # noqa: BLE001
        logger.exception("Failed to send approval email to %s", user.email)
        # Still keep in-app notification; console backend usually succeeds.


@transaction.atomic
def approve_user(user: User, admin: User, note: str = "") -> User:
    user.approval_status = ApprovalStatus.APPROVED
    user.approved_at = timezone.now()
    user.approved_by = admin
    user.approval_note = note or ""
    user.is_active = True
    user.save(
        update_fields=[
            "approval_status",
            "approved_at",
            "approved_by",
            "approval_note",
            "is_active",
            "updated_at",
        ]
    )
    AuditLog.objects.create(
        actor=admin,
        action="user.approved",
        object_type="User",
        object_id=str(user.id),
        metadata={"email": user.email},
    )
    send_account_approved_email(user)
    return user


@transaction.atomic
def reject_user(user: User, admin: User, note: str = "") -> User:
    user.approval_status = ApprovalStatus.REJECTED
    user.approved_at = timezone.now()
    user.approved_by = admin
    user.approval_note = note or ""
    user.save(
        update_fields=[
            "approval_status",
            "approved_at",
            "approved_by",
            "approval_note",
            "updated_at",
        ]
    )
    AuditLog.objects.create(
        actor=admin,
        action="user.rejected",
        object_type="User",
        object_id=str(user.id),
        metadata={"email": user.email, "note": note},
    )
    copy = render_notification("account_rejected", user.preferred_language)
    Notification.objects.create(
        user=user,
        title=copy["title"],
        body=copy["body"],
        category="account_rejected",
        channel=Notification.Channel.EMAIL,
    )
    send_mail(
        subject=copy["title"],
        message=copy["body"],
        from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@brightfuture.local"),
        recipient_list=[user.email],
        fail_silently=True,
    )
    return user


def verify_google_id_token(id_token: str) -> dict[str, Any]:
    """Verify a Google ID token. In DEBUG mock mode, accept structured mock tokens."""
    client_ids = [
        cid
        for cid in [
            getattr(settings, "GOOGLE_OAUTH_CLIENT_ID", ""),
            getattr(settings, "GOOGLE_OAUTH_ANDROID_CLIENT_ID", ""),
            getattr(settings, "GOOGLE_OAUTH_IOS_CLIENT_ID", ""),
        ]
        if cid
    ]

    if id_token.startswith("mock:") and getattr(settings, "GOOGLE_AUTH_ALLOW_MOCK", False):
        # mock:<email>:<given>:<family>
        parts = id_token.split(":", 3)
        email = parts[1] if len(parts) > 1 else "google.user@example.com"
        given = parts[2] if len(parts) > 2 else "Google"
        family = parts[3] if len(parts) > 3 else "User"
        return {
            "sub": f"mock-{email}",
            "email": email.lower(),
            "email_verified": True,
            "given_name": given,
            "family_name": family,
            "name": f"{given} {family}".strip(),
        }

    if not client_ids:
        raise ValueError("Google sign-in is not configured.")

    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token as google_id_token

    request = google_requests.Request()
    last_error: Exception | None = None
    for audience in client_ids:
        try:
            return google_id_token.verify_oauth2_token(id_token, request, audience)
        except Exception as exc:  # noqa: BLE001
            last_error = exc
            continue
    raise ValueError(str(last_error) if last_error else "Invalid Google token.")


@transaction.atomic
def get_or_create_google_user(
    claims: dict[str, Any],
    *,
    role: str = Role.LEARNER,
    preferred_language: str = SupportedLanguage.ENGLISH,
    organisation_name: str = "",
) -> tuple[User, bool]:
    email = (claims.get("email") or "").lower().strip()
    sub = str(claims.get("sub") or "")
    if not email or not sub:
        raise ValueError("Google account did not provide a verified email.")
    if not claims.get("email_verified", True):
        raise ValueError("Google email is not verified.")

    user = User.objects.filter(google_sub=sub).first()
    if not user:
        user = User.objects.filter(email__iexact=email).first()

    created = False
    if user:
        updates = []
        if not user.google_sub:
            user.google_sub = sub
            updates.append("google_sub")
        if user.auth_provider != AuthProvider.GOOGLE:
            user.auth_provider = AuthProvider.GOOGLE
            updates.append("auth_provider")
        if claims.get("email_verified") and not user.email_verified:
            user.email_verified = True
            updates.append("email_verified")
        if updates:
            updates.append("updated_at")
            user.save(update_fields=updates)
        return user, False

    lang = preferred_language if preferred_language in SupportedLanguage.values else "en"
    user = User.objects.create_user(
        email=email,
        password=None,
        first_name=claims.get("given_name") or (claims.get("name") or "").split(" ")[0],
        last_name=claims.get("family_name")
        or " ".join((claims.get("name") or "").split(" ")[1:]),
        primary_role=role if role in Role.values else Role.LEARNER,
        preferred_language=lang,
        locale=lang,
        email_verified=True,
        auth_provider=AuthProvider.GOOGLE,
        google_sub=sub,
        approval_status=ApprovalStatus.PENDING,
    )
    attach_role_profile(user, user.primary_role, organisation_name=organisation_name)
    created = True
    notify_admins_of_pending_user(user)
    AuditLog.objects.create(
        actor=user,
        action="user.registered_google",
        object_type="User",
        object_id=str(user.id),
        metadata={"role": user.primary_role},
    )
    return user, created


def assert_user_can_authenticate(user: User) -> None:
    if not user.is_active or user.suspended_at:
        raise PermissionError("This account is inactive.")
    if user.approval_status == ApprovalStatus.PENDING:
        raise PermissionError(
            "Your account is pending platform administrator approval. "
            "You will receive an email when it is approved."
        )
    if user.approval_status == ApprovalStatus.REJECTED:
        raise PermissionError("Your account registration was not approved.")
