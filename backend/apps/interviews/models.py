import uuid

from django.db import models


class InterviewType(models.TextChoices):
    IN_PERSON = "in_person", "In-person"
    VIDEO = "video", "Video"
    TELEPHONE = "telephone", "Telephone"


class InterviewStatus(models.TextChoices):
    INVITED = "invited", "Invited"
    ACCEPTED = "accepted", "Accepted"
    DECLINED = "declined", "Declined"
    SCHEDULED = "scheduled", "Scheduled"
    COMPLETED = "completed", "Completed"
    CANCELLED = "cancelled", "Cancelled"


class Interview(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey(
        "job_applications.JobApplication",
        on_delete=models.CASCADE,
        related_name="interviews",
    )
    interview_type = models.CharField(
        max_length=32, choices=InterviewType.choices, default=InterviewType.VIDEO
    )
    status = models.CharField(
        max_length=32, choices=InterviewStatus.choices, default=InterviewStatus.INVITED
    )
    scheduled_at = models.DateTimeField(null=True, blank=True)
    timezone = models.CharField(max_length=64, default="Africa/Johannesburg")
    location = models.CharField(max_length=255, blank=True)
    meeting_url = models.URLField(blank=True)
    instructions = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
