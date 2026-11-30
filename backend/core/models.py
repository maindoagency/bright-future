from django.db import models


class FieldChoice(models.TextChoices):
    ENGINEERING = "engineering", "Engineering"
    MEDICINE = "medicine", "Medicine"
    BUSINESS = "business", "Business"
    EDUCATION = "education", "Education"
    ARTS = "arts", "Arts & Design"
    TECHNOLOGY = "technology", "Technology"
    LAW = "law", "Law"
    SCIENCE = "science", "Science"


class InterestChoice(models.TextChoices):
    CAREER_GUIDANCE = "career-guidance", "Career guidance"
    APPLICATIONS = "applications", "Applications & essays"
    RESEARCH = "research", "Research"
    LEADERSHIP = "leadership", "Leadership"
    ENTREPRENEURSHIP = "entrepreneurship", "Entrepreneurship"
    STUDY_SKILLS = "study-skills", "Study skills"
    NETWORKING = "networking", "Networking"
    STEM = "stem", "STEM pathways"


class Mentor(models.Model):
    name = models.CharField(max_length=120)
    title = models.CharField(max_length=120)
    organization = models.CharField(max_length=160)
    bio = models.TextField()
    availability = models.CharField(max_length=160)
    sessions_completed = models.PositiveIntegerField(default=0)
    location = models.CharField(max_length=120)
    fields = models.JSONField(default=list)
    interests = models.JSONField(default=list)

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Scholarship(models.Model):
    class Difficulty(models.TextChoices):
        OPEN = "open", "Open"
        COMPETITIVE = "competitive", "Competitive"
        HIGHLY_COMPETITIVE = "highly-competitive", "Highly competitive"

    name = models.CharField(max_length=160)
    provider = models.CharField(max_length=160)
    amount = models.CharField(max_length=80)
    deadline = models.DateField()
    eligibility = models.TextField()
    description = models.TextField()
    difficulty = models.CharField(
        max_length=32, choices=Difficulty.choices, default=Difficulty.OPEN
    )
    fields = models.JSONField(default=list)
    interests = models.JSONField(default=list)

    class Meta:
        ordering = ["deadline", "name"]

    def __str__(self) -> str:
        return self.name


class LearnerProfile(models.Model):
    device_id = models.CharField(max_length=64, unique=True, db_index=True)
    name = models.CharField(max_length=120)
    school = models.CharField(max_length=160, blank=True)
    grade = models.CharField(max_length=64, blank=True)
    goal = models.TextField(blank=True)
    fields = models.JSONField(default=list)
    interests = models.JSONField(default=list)
    onboarded = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"{self.name} ({self.device_id})"


class MentorConnection(models.Model):
    learner = models.ForeignKey(
        LearnerProfile, on_delete=models.CASCADE, related_name="mentor_connections"
    )
    mentor = models.ForeignKey(Mentor, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("learner", "mentor")


class SavedScholarship(models.Model):
    learner = models.ForeignKey(
        LearnerProfile, on_delete=models.CASCADE, related_name="saved_scholarships"
    )
    scholarship = models.ForeignKey(Scholarship, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("learner", "scholarship")


class AppliedScholarship(models.Model):
    learner = models.ForeignKey(
        LearnerProfile, on_delete=models.CASCADE, related_name="applied_scholarships"
    )
    scholarship = models.ForeignKey(Scholarship, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("learner", "scholarship")


class Milestone(models.Model):
    class Category(models.TextChoices):
        MENTOR = "mentor", "Mentor"
        SCHOLARSHIP = "scholarship", "Scholarship"
        APPLICATION = "application", "Application"
        PERSONAL = "personal", "Personal"

    learner = models.ForeignKey(
        LearnerProfile, on_delete=models.CASCADE, related_name="milestones"
    )
    key = models.CharField(max_length=32)
    title = models.CharField(max_length=160)
    description = models.TextField()
    category = models.CharField(max_length=32, choices=Category.choices)
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]
        unique_together = ("learner", "key")
