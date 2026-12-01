from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import Role, User
from apps.applications.models import ScholarshipApplication
from apps.mentorships.models import Mentorship, MentorshipRequest
from apps.providers.models import Organisation
from apps.scholarships.models import Scholarship, ScholarshipStatus


class IsPlatformAdmin:
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return (
            user.is_superuser
            or user.primary_role == Role.PLATFORM_SUPER_ADMIN
            or user.role_assignments.filter(role=Role.PLATFORM_SUPER_ADMIN).exists()
        )


class PlatformDashboardView(APIView):
    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        return Response(
            {
                "users_total": User.objects.count(),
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
        users = User.objects.all().order_by("-created_at")[:100]
        return Response(
            [
                {
                    "id": u.id,
                    "email": u.email,
                    "name": u.full_name,
                    "primary_role": u.primary_role,
                    "is_active": u.is_active,
                    "suspended_at": u.suspended_at,
                }
                for u in users
            ]
        )
