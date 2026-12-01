from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import serializers

from apps.applications.models import (
    ApplicationStatus,
    ApplicationStatusHistory,
    ScholarshipApplication,
)
from apps.matching.services import score_scholarship
from apps.providers.models import OrganisationMembership
from apps.scholarships.models import Scholarship


class ApplicationSerializer(serializers.ModelSerializer):
    scholarship_title = serializers.CharField(source="scholarship.title", read_only=True)

    class Meta:
        model = ScholarshipApplication
        fields = [
            "id",
            "scholarship",
            "scholarship_title",
            "status",
            "answers",
            "match_score_at_submit",
            "submitted_at",
            "decision_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "status",
            "match_score_at_submit",
            "submitted_at",
            "decision_at",
            "created_at",
            "updated_at",
        ]


class ApplicationListCreateView(APIView):
    def get(self, request):
        if hasattr(request.user, "learner_profile"):
            qs = ScholarshipApplication.objects.filter(learner=request.user.learner_profile)
        else:
            org_ids = OrganisationMembership.objects.filter(user=request.user).values_list(
                "organisation_id", flat=True
            )
            qs = ScholarshipApplication.objects.filter(
                scholarship__organisation_id__in=org_ids
            )
        return Response(ApplicationSerializer(qs.select_related("scholarship"), many=True).data)

    def post(self, request):
        learner = request.user.learner_profile
        scholarship_id = request.data.get("scholarship_id")
        scholarship = Scholarship.objects.get(pk=scholarship_id)
        app, created = ScholarshipApplication.objects.get_or_create(
            learner=learner,
            scholarship=scholarship,
            defaults={"status": ApplicationStatus.DRAFT},
        )
        return Response(
            ApplicationSerializer(app).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class ApplicationSubmitView(APIView):
    def post(self, request, application_id):
        app = ScholarshipApplication.objects.get(
            pk=application_id, learner=request.user.learner_profile
        )
        if app.status != ApplicationStatus.DRAFT:
            return Response(
                {"detail": "Only draft applications can be submitted."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        match = score_scholarship(request.user.learner_profile, app.scholarship)
        previous = app.status
        app.status = ApplicationStatus.SUBMITTED
        app.submitted_at = timezone.now()
        app.match_score_at_submit = match["score"]
        app.save()
        ApplicationStatusHistory.objects.create(
            application=app,
            from_status=previous,
            to_status=app.status,
            changed_by=request.user,
            note="Learner submitted application",
        )
        return Response(ApplicationSerializer(app).data)


class ApplicationStatusUpdateView(APIView):
    def post(self, request, application_id):
        org_ids = OrganisationMembership.objects.filter(user=request.user).values_list(
            "organisation_id", flat=True
        )
        app = ScholarshipApplication.objects.get(
            pk=application_id, scholarship__organisation_id__in=org_ids
        )
        to_status = request.data.get("status")
        if to_status not in ApplicationStatus.values:
            return Response({"detail": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)
        previous = app.status
        app.status = to_status
        if to_status in {
            ApplicationStatus.APPROVED,
            ApplicationStatus.REJECTED,
            ApplicationStatus.AWARDED,
        }:
            app.decision_at = timezone.now()
        app.save()
        ApplicationStatusHistory.objects.create(
            application=app,
            from_status=previous,
            to_status=to_status,
            changed_by=request.user,
            note=request.data.get("note", ""),
        )
        return Response(ApplicationSerializer(app).data)
