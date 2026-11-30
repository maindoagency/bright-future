from rest_framework import serializers

from .models import LearnerProfile, Mentor, Milestone, Scholarship


class MentorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Mentor
        fields = [
            "id",
            "name",
            "title",
            "organization",
            "bio",
            "availability",
            "sessions_completed",
            "location",
            "fields",
            "interests",
        ]


class ScholarshipSerializer(serializers.ModelSerializer):
    class Meta:
        model = Scholarship
        fields = [
            "id",
            "name",
            "provider",
            "amount",
            "deadline",
            "eligibility",
            "description",
            "difficulty",
            "fields",
            "interests",
        ]


class MilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Milestone
        fields = [
            "id",
            "key",
            "title",
            "description",
            "category",
            "completed",
            "completed_at",
            "sort_order",
        ]


class LearnerProfileSerializer(serializers.ModelSerializer):
    connected_mentor_ids = serializers.SerializerMethodField()
    saved_scholarship_ids = serializers.SerializerMethodField()
    applied_scholarship_ids = serializers.SerializerMethodField()
    milestones = MilestoneSerializer(many=True, read_only=True)

    class Meta:
        model = LearnerProfile
        fields = [
            "id",
            "device_id",
            "name",
            "school",
            "grade",
            "goal",
            "fields",
            "interests",
            "onboarded",
            "connected_mentor_ids",
            "saved_scholarship_ids",
            "applied_scholarship_ids",
            "milestones",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "device_id", "created_at", "updated_at"]

    def get_connected_mentor_ids(self, obj):
        return list(obj.mentor_connections.values_list("mentor_id", flat=True))

    def get_saved_scholarship_ids(self, obj):
        return list(obj.saved_scholarships.values_list("scholarship_id", flat=True))

    def get_applied_scholarship_ids(self, obj):
        return list(obj.applied_scholarships.values_list("scholarship_id", flat=True))


class LearnerUpsertSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=120)
    school = serializers.CharField(max_length=160, required=False, allow_blank=True)
    grade = serializers.CharField(max_length=64, required=False, allow_blank=True)
    goal = serializers.CharField(required=False, allow_blank=True)
    fields = serializers.ListField(
        child=serializers.CharField(max_length=64), allow_empty=False
    )
    interests = serializers.ListField(
        child=serializers.CharField(max_length=64), allow_empty=False
    )
