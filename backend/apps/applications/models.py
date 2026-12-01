import uuid

from django.db import models


class ApplicationStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    SUBMITTED = "submitted", "Submitted"
    UNDER_REVIEW = "under_review", "Under Review"
    ADDITIONAL_INFO = "additional_info", "Additional Information Required"
    SHORTLISTED = "shortlisted", "Shortlisted"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"
    WITHDRAWN = "withdrawn", "Withdrawn"
    AWARDED = "awarded", "Awarded"


class ScholarshipApplication(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    scholarship = models.ForeignKey(
        "scholarships.Scholarship",
        on_delete=models.CASCADE,
        related_name="applications",
    )
    learner = models.ForeignKey(
        "learners.LearnerProfile",
        on_delete=models.CASCADE,
        related_name="applications",
    )
    status = models.CharField(
        max_length=32, choices=ApplicationStatus.choices, default=ApplicationStatus.DRAFT
    )
    answers = models.JSONField(default=dict, blank=True)
    match_score_at_submit = models.PositiveSmallIntegerField(null=True, blank=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    decision_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("scholarship", "learner")
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["learner", "status"]),
        ]

    def __str__(self) -> str:
        return f"{self.learner} → {self.scholarship}"


class ApplicationStatusHistory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey(
        ScholarshipApplication, on_delete=models.CASCADE, related_name="status_history"
    )
    from_status = models.CharField(max_length=32, blank=True)
    to_status = models.CharField(max_length=32)
    note = models.TextField(blank=True)
    changed_by = models.ForeignKey(
        "accounts.User", null=True, on_delete=models.SET_NULL, related_name="+"
    )
    created_at = models.DateTimeField(auto_now_add=True)


class ApplicationDocument(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey(
        ScholarshipApplication, on_delete=models.CASCADE, related_name="documents"
    )
    requirement = models.ForeignKey(
        "scholarships.ScholarshipDocumentRequirement",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    file_name = models.CharField(max_length=255)
    content_type = models.CharField(max_length=120, blank=True)
    storage_key = models.CharField(max_length=512)
    uploaded_at = models.DateTimeField(auto_now_add=True)
