import uuid

from django.conf import settings
from django.db import models


class EmploymentType(models.TextChoices):
    FULL_TIME = "full_time", "Full-time"
    PART_TIME = "part_time", "Part-time"
    CONTRACT = "contract", "Contract"
    TEMPORARY = "temporary", "Temporary"
    CASUAL = "casual", "Casual"
    INTERNSHIP = "internship", "Internship"
    APPRENTICESHIP = "apprenticeship", "Apprenticeship"
    FREELANCE = "freelance", "Freelance"


class WorkingArrangement(models.TextChoices):
    ON_SITE = "on_site", "On-site"
    REMOTE = "remote", "Remote"
    HYBRID = "hybrid", "Hybrid"


class JobStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    PENDING_APPROVAL = "pending_approval", "Pending Approval"
    PUBLISHED = "published", "Published"
    PAUSED = "paused", "Paused"
    EXPIRED = "expired", "Expired"
    CLOSED = "closed", "Closed"
    REJECTED = "rejected", "Rejected"
    ARCHIVED = "archived", "Archived"


class JobListing(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    business = models.ForeignKey(
        "businesses.Business", on_delete=models.CASCADE, related_name="jobs"
    )
    title = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True)
    description = models.TextField()
    responsibilities = models.TextField(blank=True)
    industry = models.CharField(max_length=120, blank=True)
    category = models.CharField(max_length=120, blank=True)
    employment_type = models.CharField(
        max_length=32, choices=EmploymentType.choices, default=EmploymentType.FULL_TIME
    )
    working_arrangement = models.CharField(
        max_length=32, choices=WorkingArrangement.choices, default=WorkingArrangement.ON_SITE
    )
    country = models.CharField(max_length=2, blank=True)
    city = models.CharField(max_length=120, blank=True)
    salary_min = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    salary_max = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    currency = models.CharField(max_length=3, default="ZAR")
    salary_frequency = models.CharField(max_length=32, default="monthly")
    positions = models.PositiveSmallIntegerField(default=1)
    experience_years_min = models.PositiveSmallIntegerField(default=0)
    opens_at = models.DateTimeField(null=True, blank=True)
    deadline_at = models.DateTimeField(null=True, blank=True)
    application_instructions = models.TextField(blank=True)
    status = models.CharField(max_length=32, choices=JobStatus.choices, default=JobStatus.DRAFT)
    featured = models.BooleanField(default=False)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        on_delete=models.SET_NULL,
        related_name="created_jobs",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "deadline_at"]),
            models.Index(fields=["country", "status"]),
        ]

    def __str__(self) -> str:
        return self.title


class JobTranslation(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    job = models.ForeignKey(JobListing, on_delete=models.CASCADE, related_name="translations")
    language = models.CharField(max_length=8)
    title = models.CharField(max_length=220)
    description = models.TextField()
    responsibilities = models.TextField(blank=True)
    application_instructions = models.TextField(blank=True)
    is_human_reviewed = models.BooleanField(default=False)
    published = models.BooleanField(default=True)

    class Meta:
        unique_together = ("job", "language")


class JobRequiredSkill(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    job = models.ForeignKey(JobListing, on_delete=models.CASCADE, related_name="required_skills")
    skill = models.ForeignKey("skills.Skill", on_delete=models.CASCADE)
    required = models.BooleanField(default=True)
    min_proficiency = models.CharField(max_length=32, blank=True)

    class Meta:
        unique_together = ("job", "skill")


class SavedJob(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    job_seeker = models.ForeignKey(
        "job_seekers.JobSeekerProfile", on_delete=models.CASCADE, related_name="saved_jobs"
    )
    job = models.ForeignKey(JobListing, on_delete=models.CASCADE, related_name="saves")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("job_seeker", "job")


class EarlyAccessSignup(models.Model):
    class Intent(models.TextChoices):
        JOB_SEEKER = "job_seeker", "Job Seeker"
        EMPLOYER = "employer", "Small Business / Employer"
        PARTNER = "partner", "Partner / Organisation"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=160)
    email = models.EmailField()
    country = models.CharField(max_length=2, blank=True)
    preferred_language = models.CharField(max_length=8, default="en")
    intent = models.CharField(max_length=32, choices=Intent.choices)
    consent_communications = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [models.Index(fields=["email", "intent"])]
