import uuid

from django.conf import settings
from django.db import models


class EducationLevel(models.TextChoices):
    GRADE_10 = "grade_10", "Grade 10"
    GRADE_11 = "grade_11", "Grade 11"
    GRADE_12 = "grade_12", "Grade 12"
    GAP_YEAR = "gap_year", "Gap year"
    UNDERGRADUATE = "undergraduate", "Undergraduate"
    POSTGRADUATE = "postgraduate", "Postgraduate"
    OTHER = "other", "Other"


class LearnerProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="learner_profile"
    )
    display_name = models.CharField(max_length=160, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    education_level = models.CharField(
        max_length=32, choices=EducationLevel.choices, blank=True
    )
    field_of_study = models.CharField(max_length=160, blank=True)
    fields = models.JSONField(default=list, blank=True)
    interests = models.JSONField(default=list, blank=True)
    career_interests = models.JSONField(default=list, blank=True)
    skills = models.JSONField(default=list, blank=True)
    nationality = models.CharField(max_length=2, blank=True)
    residence_country = models.CharField(max_length=2, blank=True)
    school_name = models.CharField(max_length=200, blank=True)
    grade_or_year = models.CharField(max_length=64, blank=True)
    academic_summary = models.TextField(blank=True)
    goal = models.TextField(blank=True)
    institution = models.ForeignKey(
        "providers.Institution",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="learners",
    )
    profile_completeness = models.PositiveSmallIntegerField(default=0)
    onboarding_completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def recompute_completeness(self) -> int:
        checks = [
            bool(self.display_name or self.user.full_name),
            bool(self.education_level),
            bool(self.fields),
            bool(self.interests),
            bool(self.nationality or self.residence_country),
            bool(self.goal),
        ]
        score = round(100 * sum(1 for c in checks if c) / len(checks))
        self.profile_completeness = score
        return score

    def __str__(self) -> str:
        return self.display_name or str(self.user)
