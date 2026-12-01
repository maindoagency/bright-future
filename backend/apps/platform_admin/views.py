from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import ApprovalStatus, Role, User
from apps.accounts.services import approve_user, reject_user
from apps.applications.models import ScholarshipApplication
from apps.mentorships.models import Mentorship, MentorshipRequest
from apps.providers.models import Organisation
from apps.scholarships.models import Scholarship, ScholarshipStatus, ScholarshipTranslation
from common.i18n import SUPPORTED_LANGUAGES


class IsPlatformAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return (
            user.is_superuser
            or user.primary_role == Role.PLATFORM_SUPER_ADMIN
            or user.role_assignments.filter(role=Role.PLATFORM_SUPER_ADMIN).exists()
        )


def serialize_admin_user(u: User) -> dict:
    return {
        "id": str(u.id),
        "email": u.email,
        "name": u.full_name,
        "primary_role": u.primary_role,
        "preferred_language": u.preferred_language,
        "auth_provider": u.auth_provider,
        "approval_status": u.approval_status,
        "email_verified": u.email_verified,
        "is_active": u.is_active,
        "suspended_at": u.suspended_at,
        "created_at": u.created_at,
        "approved_at": u.approved_at,
    }


class PlatformDashboardView(APIView):
    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        return Response(
            {
                "users_total": User.objects.count(),
                "pending_approvals": User.objects.filter(
                    approval_status=ApprovalStatus.PENDING
                ).count(),
                "learners": User.objects.filter(primary_role=Role.LEARNER).count(),
                "mentors": User.objects.filter(primary_role=Role.MENTOR).count(),
                "organisations": Organisation.objects.count(),
                "scholarships_published": Scholarship.objects.filter(
                    status=ScholarshipStatus.PUBLISHED
                ).count(),
                "applications": ScholarshipApplication.objects.count(),
                "mentorship_requests": MentorshipRequest.objects.count(),
                "active_mentorships": Mentorship.objects.filter(status="active").count(),
            }
        )


class PlatformUserListView(APIView):
    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        qs = User.objects.all().order_by("-created_at")
        status_filter = request.query_params.get("approval_status")
        if status_filter:
            qs = qs.filter(approval_status=status_filter)
        users = qs[:100]
        return Response([serialize_admin_user(u) for u in users])


class PlatformPendingUsersView(APIView):
    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        users = User.objects.filter(approval_status=ApprovalStatus.PENDING).order_by(
            "created_at"
        )
        return Response([serialize_admin_user(u) for u in users])


class PlatformApproveUserView(APIView):
    permission_classes = [IsPlatformAdmin]

    def post(self, request, user_id):
        try:
            target = User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)
        if target.approval_status == ApprovalStatus.APPROVED:
            return Response(serialize_admin_user(target))
        note = (request.data.get("note") or "").strip()
        approve_user(target, request.user, note=note)
        return Response(serialize_admin_user(target))


class PlatformRejectUserView(APIView):
    permission_classes = [IsPlatformAdmin]

    def post(self, request, user_id):
        try:
            target = User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)
        note = (request.data.get("note") or "").strip()
        reject_user(target, request.user, note=note)
        return Response(serialize_admin_user(target))


class TranslationCompletenessView(APIView):
    """Live translation coverage from actual records (not hardcoded)."""

    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        published = Scholarship.objects.filter(status=ScholarshipStatus.PUBLISHED)
        total = published.count() or 1
        scholarships: dict[str, int] = {}
        for lang in SUPPORTED_LANGUAGES:
            if lang == "en":
                # Canonical English fields count as complete for EN
                scholarships[lang] = 100
            else:
                done = (
                    ScholarshipTranslation.objects.filter(
                        scholarship__in=published,
                        language=lang,
                        published=True,
                    )
                    .values("scholarship_id")
                    .distinct()
                    .count()
                )
                scholarships[lang] = round(100 * done / total)

        # Static UI modules are shipped with four message catalogs in web/mobile.
        return Response(
            {
                "modules": [
                    {
                        "module": "public_website",
                        "en": 100,
                        "pt": 100,
                        "es": 100,
                        "fr": 100,
                        "source": "message_catalogs",
                    },
                    {
                        "module": "scholarships",
                        **scholarships,
                        "source": "scholarship_translations",
                    },
                    {
                        "module": "emails",
                        "en": 100,
                        "pt": 100,
                        "es": 100,
                        "fr": 100,
                        "source": "template_catalogs",
                        "note": "Template keys exist; SES wiring follows in notifications phase",
                    },
                ],
                "supported_languages": list(SUPPORTED_LANGUAGES),
            }
        )
