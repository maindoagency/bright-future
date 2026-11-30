from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .matching import FIELD_LABELS, INTEREST_LABELS, score_mentor, score_scholarship
from .milestones import ensure_milestones, sync_auto_milestones
from .models import (
    AppliedScholarship,
    LearnerProfile,
    Mentor,
    MentorConnection,
    Milestone,
    SavedScholarship,
    Scholarship,
)
from .serializers import (
    LearnerProfileSerializer,
    LearnerUpsertSerializer,
    MentorSerializer,
    MilestoneSerializer,
    ScholarshipSerializer,
)


def _device_id(request) -> str | None:
    return request.headers.get("X-Device-Id") or request.query_params.get("device_id")


def _get_learner(request, require: bool = True) -> LearnerProfile | None:
    device_id = _device_id(request)
    if not device_id:
        if require:
            raise ValueError("X-Device-Id header is required")
        return None
    try:
        return LearnerProfile.objects.get(device_id=device_id)
    except LearnerProfile.DoesNotExist:
        if require:
            raise LearnerProfile.DoesNotExist
        return None


@api_view(["GET"])
def health(request):
    return Response({"status": "ok", "service": "brightfuture-api"})


@api_view(["GET"])
def meta(request):
    return Response(
        {
            "fields": [
                {"value": value, "label": label}
                for value, label in FIELD_LABELS.items()
            ],
            "interests": [
                {"value": value, "label": label}
                for value, label in INTEREST_LABELS.items()
            ],
            "grades": [
                "Grade 10",
                "Grade 11",
                "Grade 12",
                "Gap year",
                "First-year university",
            ],
        }
    )


@api_view(["GET", "PUT"])
def learner_me(request):
    device_id = _device_id(request)
    if not device_id:
        return Response(
            {"detail": "X-Device-Id header is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if request.method == "GET":
        learner = LearnerProfile.objects.filter(device_id=device_id).first()
        if not learner:
            return Response(
                {
                    "device_id": device_id,
                    "onboarded": False,
                    "name": "",
                    "school": "",
                    "grade": "",
                    "goal": "",
                    "fields": [],
                    "interests": [],
                    "connected_mentor_ids": [],
                    "saved_scholarship_ids": [],
                    "applied_scholarship_ids": [],
                    "milestones": [],
                }
            )
        sync_auto_milestones(learner)
        return Response(LearnerProfileSerializer(learner).data)

    serializer = LearnerUpsertSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    learner, _created = LearnerProfile.objects.update_or_create(
        device_id=device_id,
        defaults={
            "name": data["name"],
            "school": data.get("school", ""),
            "grade": data.get("grade", ""),
            "goal": data.get("goal", ""),
            "fields": data["fields"],
            "interests": data["interests"],
            "onboarded": True,
        },
    )
    ensure_milestones(learner)
    sync_auto_milestones(learner)
    return Response(LearnerProfileSerializer(learner).data)


@api_view(["POST"])
def learner_reset(request):
    device_id = _device_id(request)
    if not device_id:
        return Response(
            {"detail": "X-Device-Id header is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    LearnerProfile.objects.filter(device_id=device_id).delete()
    return Response({"detail": "Reset complete.", "device_id": device_id})


@api_view(["GET"])
def mentor_matches(request):
    try:
        learner = _get_learner(request, require=True)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except LearnerProfile.DoesNotExist:
        return Response(
            {"detail": "Complete onboarding first."},
            status=status.HTTP_404_NOT_FOUND,
        )

    q = (request.query_params.get("q") or "").strip().lower()
    connected = set(
        learner.mentor_connections.values_list("mentor_id", flat=True)
    )
    results = []
    for mentor in Mentor.objects.all():
        if q:
            hay = " ".join(
                [
                    mentor.name,
                    mentor.title,
                    mentor.organization,
                    mentor.bio,
                    mentor.location,
                ]
            ).lower()
            if q not in hay:
                continue
        match = score_mentor(learner.fields, learner.interests, mentor)
        if match["score"] == 0 and learner.fields:
            continue
        payload = MentorSerializer(mentor).data
        payload["score"] = match["score"]
        payload["reasons"] = match["reasons"]
        payload["connected"] = mentor.id in connected
        results.append(payload)
    results.sort(key=lambda item: item["score"], reverse=True)
    return Response(results)


@api_view(["POST", "DELETE"])
def mentor_connect(request, mentor_id: int):
    try:
        learner = _get_learner(request, require=True)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except LearnerProfile.DoesNotExist:
        return Response(
            {"detail": "Complete onboarding first."},
            status=status.HTTP_404_NOT_FOUND,
        )

    mentor = get_object_or_404(Mentor, pk=mentor_id)
    if request.method == "POST":
        MentorConnection.objects.get_or_create(learner=learner, mentor=mentor)
        sync_auto_milestones(learner)
        return Response({"connected": True, "mentor_id": mentor.id})
    MentorConnection.objects.filter(learner=learner, mentor=mentor).delete()
    return Response({"connected": False, "mentor_id": mentor.id})


@api_view(["GET"])
def scholarship_matches(request):
    try:
        learner = _get_learner(request, require=True)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except LearnerProfile.DoesNotExist:
        return Response(
            {"detail": "Complete onboarding first."},
            status=status.HTTP_404_NOT_FOUND,
        )

    q = (request.query_params.get("q") or "").strip().lower()
    saved_only = request.query_params.get("saved_only") == "1"
    saved = set(learner.saved_scholarships.values_list("scholarship_id", flat=True))
    applied = set(
        learner.applied_scholarships.values_list("scholarship_id", flat=True)
    )

    results = []
    for scholarship in Scholarship.objects.all():
        if saved_only and scholarship.id not in saved:
            continue
        if q:
            hay = " ".join(
                [
                    scholarship.name,
                    scholarship.provider,
                    scholarship.description,
                    scholarship.eligibility,
                ]
            ).lower()
            if q not in hay:
                continue
        match = score_scholarship(learner.fields, learner.interests, scholarship)
        if match["score"] == 0 and learner.fields:
            continue
        payload = ScholarshipSerializer(scholarship).data
        payload["score"] = match["score"]
        payload["reasons"] = match["reasons"]
        payload["saved"] = scholarship.id in saved
        payload["applied"] = scholarship.id in applied
        results.append(payload)
    results.sort(key=lambda item: item["score"], reverse=True)
    return Response(results)


@api_view(["POST", "DELETE"])
def scholarship_save(request, scholarship_id: int):
    try:
        learner = _get_learner(request, require=True)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except LearnerProfile.DoesNotExist:
        return Response(
            {"detail": "Complete onboarding first."},
            status=status.HTTP_404_NOT_FOUND,
        )

    scholarship = get_object_or_404(Scholarship, pk=scholarship_id)
    if request.method == "POST":
        SavedScholarship.objects.get_or_create(
            learner=learner, scholarship=scholarship
        )
        sync_auto_milestones(learner)
        return Response({"saved": True, "scholarship_id": scholarship.id})
    SavedScholarship.objects.filter(
        learner=learner, scholarship=scholarship
    ).delete()
    return Response({"saved": False, "scholarship_id": scholarship.id})


@api_view(["POST"])
def scholarship_apply(request, scholarship_id: int):
    try:
        learner = _get_learner(request, require=True)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except LearnerProfile.DoesNotExist:
        return Response(
            {"detail": "Complete onboarding first."},
            status=status.HTTP_404_NOT_FOUND,
        )

    scholarship = get_object_or_404(Scholarship, pk=scholarship_id)
    SavedScholarship.objects.get_or_create(learner=learner, scholarship=scholarship)
    AppliedScholarship.objects.get_or_create(
        learner=learner, scholarship=scholarship
    )
    sync_auto_milestones(learner)
    return Response({"applied": True, "scholarship_id": scholarship.id})


@api_view(["GET"])
def progress(request):
    try:
        learner = _get_learner(request, require=True)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except LearnerProfile.DoesNotExist:
        return Response(
            {"detail": "Complete onboarding first."},
            status=status.HTTP_404_NOT_FOUND,
        )

    ensure_milestones(learner)
    sync_auto_milestones(learner)
    milestones = list(learner.milestones.all())
    total = len(milestones) or 1
    done = sum(1 for m in milestones if m.completed)
    connected = Mentor.objects.filter(
        id__in=learner.mentor_connections.values_list("mentor_id", flat=True)
    )
    applied = Scholarship.objects.filter(
        id__in=learner.applied_scholarships.values_list("scholarship_id", flat=True)
    )
    return Response(
        {
            "percent": round((done / total) * 100),
            "completed_count": done,
            "total_count": len(milestones),
            "milestones": MilestoneSerializer(milestones, many=True).data,
            "connected_mentors": MentorSerializer(connected, many=True).data,
            "applied_scholarships": ScholarshipSerializer(applied, many=True).data,
            "saved_count": learner.saved_scholarships.count(),
        }
    )


@api_view(["POST"])
def toggle_milestone(request, milestone_id: int):
    try:
        learner = _get_learner(request, require=True)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except LearnerProfile.DoesNotExist:
        return Response(
            {"detail": "Complete onboarding first."},
            status=status.HTTP_404_NOT_FOUND,
        )

    milestone = get_object_or_404(Milestone, pk=milestone_id, learner=learner)
    if milestone.completed:
        milestone.completed = False
        milestone.completed_at = None
    else:
        milestone.completed = True
        milestone.completed_at = timezone.now()
    milestone.save(update_fields=["completed", "completed_at"])
    return Response(MilestoneSerializer(milestone).data)


@api_view(["GET"])
def dashboard(request):
    try:
        learner = _get_learner(request, require=True)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except LearnerProfile.DoesNotExist:
        return Response(
            {"detail": "Complete onboarding first."},
            status=status.HTTP_404_NOT_FOUND,
        )

    ensure_milestones(learner)
    sync_auto_milestones(learner)

    mentors = []
    for mentor in Mentor.objects.all():
        match = score_mentor(learner.fields, learner.interests, mentor)
        if match["score"] == 0 and learner.fields:
            continue
        payload = MentorSerializer(mentor).data
        payload["score"] = match["score"]
        payload["reasons"] = match["reasons"]
        mentors.append(payload)
    mentors.sort(key=lambda item: item["score"], reverse=True)

    scholarships = []
    for scholarship in Scholarship.objects.all():
        match = score_scholarship(learner.fields, learner.interests, scholarship)
        if match["score"] == 0 and learner.fields:
            continue
        payload = ScholarshipSerializer(scholarship).data
        payload["score"] = match["score"]
        payload["reasons"] = match["reasons"]
        scholarships.append(payload)
    scholarships.sort(key=lambda item: item["score"], reverse=True)

    milestones = list(learner.milestones.all())
    total = len(milestones) or 1
    done = sum(1 for m in milestones if m.completed)
    next_milestone = next((m for m in milestones if not m.completed), None)

    return Response(
        {
            "learner": LearnerProfileSerializer(learner).data,
            "top_mentors": mentors[:3],
            "top_scholarships": scholarships[:3],
            "progress_percent": round((done / total) * 100),
            "next_milestone": (
                MilestoneSerializer(next_milestone).data if next_milestone else None
            ),
            "connected_count": learner.mentor_connections.count(),
            "saved_count": learner.saved_scholarships.count(),
            "applied_count": learner.applied_scholarships.count(),
        }
    )
