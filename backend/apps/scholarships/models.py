import uuid

from django.db import models


class FundingType(models.TextChoices):
    FULL = "full", "Fully funded"
    PARTIAL = "partial", "Partially funded"
    OTHER = "other", "Other"


class ScholarshipStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    PENDING_REVIEW = "pending_review", "Pending review"
    PUBLISHED = "published", "Published"
    ARCHIVED = "archived", "Archived"


class Scholarship(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organisation = models.ForeignKey(
        "providers.Organisation",
        on_delete=models.CASCADE,
        related_name="scholarships",
    )
    title = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True)
    description = models.TextField()
    country = models.CharField(max_length=2, blank=True)
    eligible_countries = models.JSONField(default=list, blank=True)
    education_levels = models.JSONField(default=list, blank=True)
    fields_of_study = models.JSONField(default=list, blank=True)
    interests = models.JSONField(default=list, blank=True)
    funding_amount = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    currency = models.CharField(max_length=3, default="ZAR")
    funding_type = models.CharField(
        max_length=16, choices=FundingType.choices, default=FundingType.PARTIAL
    )
    amount_display = models.CharField(max_length=120, blank=True)
    eligibility_summary = models.TextField(blank=True)
    application_instructions = models.TextField(blank=True)
    application_url = models.URLField(blank=True)
    opens_at = models.DateTimeField(null=True, blank=True)
    deadline_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(
        max_length=32, choices=ScholarshipStatus.choices, default=ScholarshipStatus.DRAFT
    )
    featured = models.BooleanField(default=False)
    difficulty = models.CharField(max_length=32, blank=True)
    verified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["deadline_at", "title"]
        indexes = [
            models.Index(fields=["status", "deadline_at"]),
            models.Index(fields=["country", "status"]),
        ]

    def __str__(self) -> str:
        return self.title


class ScholarshipDocumentRequirement(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    scholarship = models.ForeignKey(
        Scholarship, on_delete=models.CASCADE, related_name="document_requirements"
    )
    name = models.CharField(max_length=160)
    description = models.TextField(blank=True)
    required = models.BooleanField(default=True)


class SavedScholarship(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    learner = models.ForeignKey(
        "learners.LearnerProfile",
        on_delete=models.CASCADE,
        related_name="saved_scholarships",
    )
    scholarship = models.ForeignKey(
        Scholarship, on_delete=models.CASCADE, related_name="saves"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("learner", "scholarship")


class ScholarshipTranslation(models.Model):
    """Localized copy for a scholarship. Canonical fields stay on Scholarship."""

    class Language(models.TextChoices):
        ENGLISH = "en", "English"
        PORTUGUESE = "pt", "Português"
        SPANISH = "es", "Español"
        FRENCH = "fr", "Français"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    scholarship = models.ForeignKey(
        Scholarship, on_delete=models.CASCADE, related_name="translations"
    )
    language = models.CharField(max_length=8, choices=Language.choices)
    title = models.CharField(max_length=220)
    description = models.TextField()
    eligibility_summary = models.TextField(blank=True)
    application_instructions = models.TextField(blank=True)
    is_human_reviewed = models.BooleanField(
        default=False,
        help_text="Official/legal translations must be human-reviewed before publish",
    )
    published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("scholarship", "language")
        indexes = [models.Index(fields=["language", "published"])]

    def __str__(self) -> str:
        return f"{self.scholarship_id}:{self.language}"
