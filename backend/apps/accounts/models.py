import uuid

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class Role(models.TextChoices):
    PLATFORM_SUPER_ADMIN = "platform_super_admin", "Platform Super Administrator"
    LEARNER = "learner", "Learner"
    MENTOR = "mentor", "Mentor"
    SCHOLARSHIP_PROVIDER = "scholarship_provider", "Scholarship Provider"
    INSTITUTION_ADMIN = "institution_admin", "Institution Administrator"
    PARENT_GUARDIAN = "parent_guardian", "Parent / Guardian"
    CONTENT_MANAGER = "content_manager", "Content Manager"
    SCHOLARSHIP_REVIEWER = "scholarship_reviewer", "Scholarship Reviewer"
    SUPPORT_AGENT = "support_agent", "Customer Support Agent"
    JOB_SEEKER = "job_seeker", "Job Seeker"
    EMPLOYER = "employer", "Small Business / Employer"


class SupportedLanguage(models.TextChoices):
    ENGLISH = "en", "English"
    PORTUGUESE = "pt", "Português"
    SPANISH = "es", "Español"
    FRENCH = "fr", "Français"


class ApprovalStatus(models.TextChoices):
    PENDING = "pending", "Pending approval"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"


class AuthProvider(models.TextChoices):
    PASSWORD = "password", "Email and password"
    GOOGLE = "google", "Google"


class UserManager(BaseUserManager):
    def create_user(self, email: str, password: str | None = None, **extra):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email: str, password: str | None = None, **extra):
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        extra.setdefault("primary_role", Role.PLATFORM_SUPER_ADMIN)
        extra.setdefault("email_verified", True)
        extra.setdefault("approval_status", ApprovalStatus.APPROVED)
        return self.create_user(email, password, **extra)


class User(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    first_name = models.CharField(max_length=120, blank=True)
    last_name = models.CharField(max_length=120, blank=True)
    primary_role = models.CharField(
        max_length=64, choices=Role.choices, default=Role.LEARNER
    )
    country = models.CharField(max_length=2, blank=True, help_text="ISO 3166-1 alpha-2")
    timezone = models.CharField(max_length=64, default="Africa/Johannesburg")
    locale = models.CharField(max_length=16, default="en")
    preferred_language = models.CharField(
        max_length=8,
        choices=SupportedLanguage.choices,
        default=SupportedLanguage.ENGLISH,
        db_index=True,
        help_text="UI, notifications and AI response preference",
    )
    email_verified = models.BooleanField(default=False)
    auth_provider = models.CharField(
        max_length=32, choices=AuthProvider.choices, default=AuthProvider.PASSWORD
    )
    google_sub = models.CharField(max_length=255, blank=True, db_index=True)
    approval_status = models.CharField(
        max_length=32,
        choices=ApprovalStatus.choices,
        default=ApprovalStatus.PENDING,
        db_index=True,
    )
    approved_at = models.DateTimeField(null=True, blank=True)
    approved_by = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="approved_users",
    )
    approval_note = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    suspended_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS: list[str] = []

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.email

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip() or self.email


class RoleAssignment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="role_assignments")
    role = models.CharField(max_length=64, choices=Role.choices)
    organisation = models.ForeignKey(
        "providers.Organisation",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="role_assignments",
    )
    institution = models.ForeignKey(
        "providers.Institution",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="role_assignments",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "role", "organisation", "institution")
