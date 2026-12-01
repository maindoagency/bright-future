from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import serializers

from apps.matching.services import score_mentor
from apps.mentors.models import MentorProfile
from apps.mentorships.models import (
    Mentorship,
    MentorshipRequest,
    MentorshipStatus,
    RequestStatus,
)
from apps.notifications.models import Notification


class MentorshipRequestSerializer(serializers.ModelSerializer):
    mentor_name = serializers.CharField(source="mentor.user.full_name", read_only=True)
    learner_name = serializers.CharField(source="learner.display_name", read_only=True)

    class Meta:
        model = MentorshipRequest
        fields = [
            "id",
            "learner",
            "mentor",
            "mentor_name",
            "learner_name",
            "message",
            "status",
            "match_score",
            "created_at",
            "responded_at",
        ]
        read_only_fields = ["id", "status", "match_score", "created_at", "responded_at"]


class MentorshipRequestListCreateView(APIView):
    def get(self, request):
        if hasattr(request.user, "mentor_profile"):
            qs = MentorshipRequest.objects.filter(mentor=request.user.mentor_profile)
        else:
            qs = MentorshipRequest.objects.filter(learner=request.user.learner_profile)
        return Response(
            MentorshipRequestSerializer(qs.select_related("mentor__user", "learner"), many=True).data
        )

    def post(self, request):
        learner = request.user.learner_profile
        mentor = MentorProfile.objects.get(pk=request.data.get("mentor_id"))
        match = score_mentor(learner, mentor)
        obj, created = MentorshipRequest.objects.get_or_create(
            learner=learner,
            mentor=mentor,
            defaults={
                "message": request.data.get("message", ""),
                "match_score": match["score"],
            },
        )
        if not created and obj.status == RequestStatus.PENDING:
            return Response(MentorshipRequestSerializer(obj).data)
        Notification.objects.create(
            user=mentor.user,
            title="New mentorship request",
            body=f"{learner.display_name or learner.user.email} requested mentorship.",
            category="mentorship",
            data={"request_id": str(obj.id)},
        )
        return Response(
            MentorshipRequestSerializer(obj).data, status=status.HTTP_201_CREATED
        )


class MentorshipRequestAcceptView(APIView):
    def post(self, request, request_id):
        req = MentorshipRequest.objects.get(
            pk=request_id, mentor=request.user.mentor_profile
        )
        req.status = RequestStatus.ACCEPTED
        req.responded_at = timezone.now()
        req.save()
        mentorship, _ = Mentorship.objects.get_or_create(
            learner=req.learner,
            mentor=req.mentor,
            defaults={"request": req, "status": MentorshipStatus.ACTIVE},
        )
        Notification.objects.create(
            user=req.learner.user,
            title="Mentorship accepted",
            body=f"{req.mentor.user.full_name} accepted your request.",
            category="mentorship",
            data={"mentorship_id": str(mentorship.id)},
        )
        return Response({"request": MentorshipRequestSerializer(req).data, "mentorship_id": mentorship.id})


class MentorshipRequestRejectView(APIView):
    def post(self, request, request_id):
        req = MentorshipRequest.objects.get(
            pk=request_id, mentor=request.user.mentor_profile
        )
        req.status = RequestStatus.REJECTED
        req.responded_at = timezone.now()
        req.save()
        return Response(MentorshipRequestSerializer(req).data)


class MentorshipListView(APIView):
    def get(self, request):
        if hasattr(request.user, "mentor_profile"):
            qs = Mentorship.objects.filter(mentor=request.user.mentor_profile)
        else:
            qs = Mentorship.objects.filter(learner=request.user.learner_profile)
        data = [
            {
                "id": m.id,
                "status": m.status,
                "learner": m.learner.display_name,
                "mentor": m.mentor.user.full_name,
                "started_at": m.started_at,
            }
            for m in qs.select_related("learner", "mentor__user")
        ]
        return Response(data)
