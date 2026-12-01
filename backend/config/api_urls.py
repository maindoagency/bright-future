from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from apps.accounts.views import (
    LanguagesView,
    LoginView,
    LogoutView,
    MeView,
    PreferredLanguageView,
    RegisterView,
)
from apps.applications.views import (
    ApplicationListCreateView,
    ApplicationStatusUpdateView,
    ApplicationSubmitView,
)
from apps.learners.views import LearnerMeView, LearnerOnboardingView
from apps.mentors.views import (
    MentorDetailView,
    MentorListView,
    MentorMatchesView,
    MentorMeView,
)
from apps.mentorships.views import (
    MentorshipListView,
    MentorshipRequestAcceptView,
    MentorshipRequestListCreateView,
    MentorshipRequestRejectView,
)
from apps.platform_admin.views import (
    PlatformDashboardView,
    PlatformUserListView,
    TranslationCompletenessView,
)
from apps.scholarships.views import (
    ProviderScholarshipCreateView,
    ProviderScholarshipPublishView,
    ScholarshipDetailView,
    ScholarshipListView,
    ScholarshipMatchesView,
    ScholarshipSaveView,
)
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([AllowAny])
def health(_request):
    return Response({"status": "ok", "service": "brightfuture-api", "version": "v1"})


urlpatterns = [
    path("health/", health, name="health"),
    path("auth/register/", RegisterView.as_view()),
    path("auth/login/", LoginView.as_view()),
    path("auth/refresh/", TokenRefreshView.as_view()),
    path("auth/logout/", LogoutView.as_view()),
    path("auth/me/", MeView.as_view()),
    path("auth/languages/", LanguagesView.as_view()),
    path("accounts/me/language/", PreferredLanguageView.as_view()),
    path("learners/me/", LearnerMeView.as_view()),
    path("learners/me/onboarding/", LearnerOnboardingView.as_view()),
    path("mentors/", MentorListView.as_view()),
    path("mentors/matches/", MentorMatchesView.as_view()),
    path("mentors/me/", MentorMeView.as_view()),
    path("mentors/<uuid:mentor_id>/", MentorDetailView.as_view()),
    path("scholarships/", ScholarshipListView.as_view()),
    path("scholarships/matches/", ScholarshipMatchesView.as_view()),
    path("scholarships/<uuid:scholarship_id>/", ScholarshipDetailView.as_view()),
    path("scholarships/<uuid:scholarship_id>/save/", ScholarshipSaveView.as_view()),
    path("providers/scholarships/", ProviderScholarshipCreateView.as_view()),
    path(
        "providers/scholarships/<uuid:scholarship_id>/publish/",
        ProviderScholarshipPublishView.as_view(),
    ),
    path("applications/", ApplicationListCreateView.as_view()),
    path("applications/<uuid:application_id>/submit/", ApplicationSubmitView.as_view()),
    path(
        "applications/<uuid:application_id>/status/",
        ApplicationStatusUpdateView.as_view(),
    ),
    path("mentorships/requests/", MentorshipRequestListCreateView.as_view()),
    path(
        "mentorships/requests/<uuid:request_id>/accept/",
        MentorshipRequestAcceptView.as_view(),
    ),
    path(
        "mentorships/requests/<uuid:request_id>/reject/",
        MentorshipRequestRejectView.as_view(),
    ),
    path("mentorships/", MentorshipListView.as_view()),
    path("platform-admin/dashboard/", PlatformDashboardView.as_view()),
    path("platform-admin/users/", PlatformUserListView.as_view()),
    path(
        "platform-admin/translations/completeness/",
        TranslationCompletenessView.as_view(),
    ),
]
