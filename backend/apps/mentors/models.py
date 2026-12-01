import uuid

from django.conf import settings
from django.db import models

from apps.providers.models import VerificationStatus


class MentorProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mentor_profile"
    )
    headline = models.CharField(max_length=200, blank=True)
    bio = models.TextField(blank=True)
    organisation_name = models.CharField(max_length=200, blank=True)
    title = models.CharField(max_length=160, blank=True)
    qualifications = models.JSONField(default=list, blank=True)
    expertise = models.JSONField(default=list, blank=True)
    fields = models.JSONField(default=list, blank=True)
    interests = models.JSONField(default=list, blank=True)
    languages = models.JSONField(default=list, blank=True)
    location = models.CharField(max_length=120, blank=True)
    years_experience = models.PositiveSmallIntegerField(default=0)
    sessions_completed = models.PositiveIntegerField(default=0)
    max_mentees = models.PositiveSmallIntegerField(default=10)
    accepts_requests = models.BooleanField(default=True)
    availability_summary = models.CharField(max_length=200, blank=True)
    verification_status = models.CharField(
        max_length=32, choices=VerificationStatus.choices, default=VerificationStatus.PENDING
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return self.headline or str(self.user)


class MentorAvailability(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    mentor = models.ForeignKey(
        MentorProfile, on_delete=models.CASCADE, related_name="availability_slots"
    )
    weekday = models.PositiveSmallIntegerField(help_text="0=Monday … 6=Sunday")
    start_time = models.TimeField()
    end_time = models.TimeField()
    timezone = models.CharField(max_length=64, default="Africa/Johannesburg")
