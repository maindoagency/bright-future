from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.learners.models import LearnerProfile
from apps.matching.services import score_mentor
from apps.mentors.models import MentorProfile
from apps.mentors.serializers import MentorProfileSerializer
from apps.providers.models import VerificationStatus


class MentorListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = MentorProfile.objects.filter(
            accepts_requests=True,
            verification_status__in=[
                VerificationStatus.APPROVED,
                VerificationStatus.PENDING,
            ],
        ).select_related("user")
        return Response(MentorProfileSerializer(qs[:50], many=True).data)


class MentorDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, mentor_id):
        mentor = MentorProfile.objects.select_related("user").get(pk=mentor_id)
        return Response(MentorProfileSerializer(mentor).data)


class MentorMeView(APIView):
    def get(self, request):
        profile, _ = MentorProfile.objects.get_or_create(user=request.user)
        return Response(MentorProfileSerializer(profile).data)

    def patch(self, request):
        profile, _ = MentorProfile.objects.get_or_create(user=request.user)
        serializer = MentorProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class MentorMatchesView(APIView):
    def get(self, request):
        try:
            learner = request.user.learner_profile
        except LearnerProfile.DoesNotExist:
            return Response(
                {"detail": "Complete learner onboarding first."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        results = []
        for mentor in MentorProfile.objects.filter(accepts_requests=True).select_related(
            "user"
        ):
            match = score_mentor(learner, mentor)
            payload = MentorProfileSerializer(mentor).data
            payload.update(match)
            results.append(payload)
        results.sort(key=lambda x: x["score"], reverse=True)
        return Response(results)
