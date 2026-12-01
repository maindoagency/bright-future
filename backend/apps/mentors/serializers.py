from rest_framework import serializers

from apps.mentors.models import MentorProfile


class MentorProfileSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="user.full_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = MentorProfile
        fields = [
            "id",
            "name",
            "email",
            "headline",
            "bio",
            "organisation_name",
            "title",
            "qualifications",
            "expertise",
            "fields",
            "interests",
            "languages",
            "location",
            "years_experience",
            "sessions_completed",
            "max_mentees",
            "accepts_requests",
            "availability_summary",
            "verification_status",
        ]
