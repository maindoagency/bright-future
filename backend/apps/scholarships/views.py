from django.db.models import Q
from django.utils.text import slugify
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.learners.models import LearnerProfile
from apps.matching.services import score_scholarship
from apps.providers.models import OrganisationMembership
from apps.scholarships.models import SavedScholarship, Scholarship, ScholarshipStatus
from apps.scholarships.serializers import ScholarshipSerializer
from common.i18n import language_from_request


def _scholarship_context(request):
    return {"language": language_from_request(request, request.user)}


class ScholarshipListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = (
            Scholarship.objects.filter(status=ScholarshipStatus.PUBLISHED)
            .select_related("organisation")
            .prefetch_related("translations")
        )
        country = request.query_params.get("country")
        if country:
            qs = qs.filter(country__iexact=country)
        q = request.query_params.get("q")
        if q:
            qs = qs.filter(
                Q(title__icontains=q)
                | Q(translations__title__icontains=q)
                | Q(translations__description__icontains=q)
            ).distinct()
        return Response(
            ScholarshipSerializer(
                qs[:50], many=True, context=_scholarship_context(request)
            ).data
        )


class ScholarshipDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, scholarship_id):
        try:
            item = (
                Scholarship.objects.select_related("organisation")
                .prefetch_related("translations")
                .get(pk=scholarship_id)
            )
        except Scholarship.DoesNotExist:
            return Response({"detail": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(
            ScholarshipSerializer(item, context=_scholarship_context(request)).data
        )


class ScholarshipMatchesView(APIView):
    def get(self, request):
        try:
            learner = request.user.learner_profile
        except LearnerProfile.DoesNotExist:
            return Response(
                {"detail": "Complete learner onboarding first."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        results = []
        qs = (
            Scholarship.objects.filter(status=ScholarshipStatus.PUBLISHED)
            .select_related("organisation")
            .prefetch_related("translations")
        )
        ctx = _scholarship_context(request)
        for scholarship in qs:
            match = score_scholarship(learner, scholarship)
            payload = ScholarshipSerializer(scholarship, context=ctx).data
            payload.update(match)
            results.append(payload)
        results.sort(key=lambda x: x["score"], reverse=True)
        return Response(results)


class ScholarshipSaveView(APIView):
    def post(self, request, scholarship_id):
        learner = request.user.learner_profile
        scholarship = Scholarship.objects.get(pk=scholarship_id)
        SavedScholarship.objects.get_or_create(learner=learner, scholarship=scholarship)
        return Response({"saved": True})

    def delete(self, request, scholarship_id):
        learner = request.user.learner_profile
        SavedScholarship.objects.filter(
            learner=learner, scholarship_id=scholarship_id
        ).delete()
        return Response({"saved": False})


class ProviderScholarshipCreateView(APIView):
    def post(self, request):
        membership = OrganisationMembership.objects.filter(
            user=request.user, is_admin=True
        ).select_related("organisation").first()
        if not membership:
            return Response(
                {"detail": "Provider organisation required."},
                status=status.HTTP_403_FORBIDDEN,
            )
        data = request.data.copy()
        title = data.get("title", "Untitled scholarship")
        base_slug = slugify(title)[:200] or "scholarship"
        slug = base_slug
        i = 1
        while Scholarship.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{i}"
            i += 1
        scholarship = Scholarship.objects.create(
            organisation=membership.organisation,
            title=title,
            slug=slug,
            description=data.get("description", ""),
            country=data.get("country", ""),
            eligible_countries=data.get("eligible_countries", []),
            education_levels=data.get("education_levels", []),
            fields_of_study=data.get("fields_of_study", []),
            interests=data.get("interests", []),
            amount_display=data.get("amount_display", ""),
            eligibility_summary=data.get("eligibility_summary", ""),
            deadline_at=data.get("deadline_at"),
            status=ScholarshipStatus.DRAFT,
        )
        return Response(
            ScholarshipSerializer(scholarship).data, status=status.HTTP_201_CREATED
        )


class ProviderScholarshipPublishView(APIView):
    def post(self, request, scholarship_id):
        membership_org_ids = OrganisationMembership.objects.filter(
            user=request.user
        ).values_list("organisation_id", flat=True)
        try:
            scholarship = Scholarship.objects.get(
                pk=scholarship_id, organisation_id__in=membership_org_ids
            )
        except Scholarship.DoesNotExist:
            return Response({"detail": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        scholarship.status = ScholarshipStatus.PUBLISHED
        scholarship.save(update_fields=["status", "updated_at"])
        return Response(ScholarshipSerializer(scholarship).data)
