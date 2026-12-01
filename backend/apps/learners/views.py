from django.utils import timezone
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.learners.models import LearnerProfile
from apps.learners.serializers import LearnerProfileSerializer


class LearnerMeView(APIView):
    def get(self, request):
        profile, _ = LearnerProfile.objects.get_or_create(
            user=request.user,
            defaults={"display_name": request.user.full_name},
        )
        return Response(LearnerProfileSerializer(profile).data)

    def patch(self, request):
        profile, _ = LearnerProfile.objects.get_or_create(user=request.user)
        serializer = LearnerProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        profile = serializer.save()
        profile.recompute_completeness()
        profile.save(update_fields=["profile_completeness", "updated_at"])
        return Response(LearnerProfileSerializer(profile).data)


class LearnerOnboardingView(APIView):
    def post(self, request):
        profile, _ = LearnerProfile.objects.get_or_create(user=request.user)
        serializer = LearnerProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        profile = serializer.save()
        profile.recompute_completeness()
        profile.onboarding_completed_at = timezone.now()
        profile.save(
            update_fields=["profile_completeness", "onboarding_completed_at", "updated_at"]
        )
        return Response(LearnerProfileSerializer(profile).data)
