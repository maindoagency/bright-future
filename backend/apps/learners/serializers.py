from rest_framework import serializers

from apps.learners.models import LearnerProfile


class LearnerProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = LearnerProfile
        fields = [
            "id",
            "email",
            "display_name",
            "date_of_birth",
            "education_level",
            "field_of_study",
            "fields",
            "interests",
            "career_interests",
            "skills",
            "nationality",
            "residence_country",
            "school_name",
            "grade_or_year",
            "academic_summary",
            "goal",
            "profile_completeness",
            "onboarding_completed_at",
        ]
        read_only_fields = ["id", "profile_completeness", "onboarding_completed_at"]
