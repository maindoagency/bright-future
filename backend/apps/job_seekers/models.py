import uuid

from django.conf import settings
from django.db import models


class Proficiency(models.TextChoices):
    BEGINNER = "beginner", "Beginner"
    INTERMEDIATE = "intermediate", "Intermediate"
    ADVANCED = "advanced", "Advanced"
    EXPERT = "expert", "Expert"


class JobSeekerProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="job_seeker_profile"
    )
    headline = models.CharField(max_length=200, blank=True)
    summary = models.TextField(blank=True)
    city = models.CharField(max_length=120, blank=True)
    country = models.CharField(max_length=2, blank=True)
    open_to_remote = models.BooleanField(default=True)
    open_to_relocation = models.BooleanField(default=False)
    preferred_employment_types = models.JSONField(default=list, blank=True)
    desired_roles = models.JSONField(default=list, blank=True)
    industries = models.JSONField(default=list, blank=True)
    expected_salary_min = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    expected_salary_currency = models.CharField(max_length=3, default="ZAR")
    availability = models.CharField(max_length=80, blank=True)
    years_experience = models.PositiveSmallIntegerField(default=0)
    profile_visibility = models.CharField(
        max_length=32,
        default="employers_only",
        help_text="public | employers_only | private",
    )
    profile_completeness = models.PositiveSmallIntegerField(default=0)
    onboarding_completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def recompute_completeness(self) -> int:
        checks = [
            bool(self.headline),
            bool(self.summary),
            bool(self.country or self.city),
            self.skills.exists(),
            bool(self.desired_roles or self.industries),
        ]
        score = round(100 * sum(1 for c in checks if c) / len(checks))
        self.profile_completeness = score
        return score


class CandidateSkill(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    job_seeker = models.ForeignKey(
        JobSeekerProfile, on_delete=models.CASCADE, related_name="skills"
    )
    skill = models.ForeignKey("skills.Skill", on_delete=models.CASCADE)
    proficiency = models.CharField(
        max_length=32, choices=Proficiency.choices, default=Proficiency.INTERMEDIATE
    )
    years_used = models.PositiveSmallIntegerField(default=0)

    class Meta:
        unique_together = ("job_seeker", "skill")


class CandidateExperience(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    job_seeker = models.ForeignKey(
        JobSeekerProfile, on_delete=models.CASCADE, related_name="experiences"
    )
    title = models.CharField(max_length=160)
    organisation = models.CharField(max_length=160, blank=True)
    description = models.TextField(blank=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
