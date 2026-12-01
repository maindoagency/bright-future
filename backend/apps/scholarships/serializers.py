from rest_framework import serializers

from apps.scholarships.models import Scholarship


class ScholarshipSerializer(serializers.ModelSerializer):
    provider_name = serializers.CharField(source="organisation.name", read_only=True)

    class Meta:
        model = Scholarship
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "provider_name",
            "organisation",
            "country",
            "eligible_countries",
            "education_levels",
            "fields_of_study",
            "interests",
            "funding_amount",
            "currency",
            "funding_type",
            "amount_display",
            "eligibility_summary",
            "application_instructions",
            "opens_at",
            "deadline_at",
            "status",
            "featured",
            "difficulty",
        ]
        read_only_fields = ["id", "slug", "status", "featured"]
