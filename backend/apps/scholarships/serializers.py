from rest_framework import serializers

from common.i18n import resolve_scholarship_locale
from apps.scholarships.models import Scholarship


class ScholarshipSerializer(serializers.ModelSerializer):
    provider_name = serializers.CharField(source="organisation.name", read_only=True)
    locale = serializers.SerializerMethodField()
    translation_status = serializers.SerializerMethodField()
    is_human_reviewed = serializers.SerializerMethodField()
    title = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    eligibility_summary = serializers.SerializerMethodField()
    application_instructions = serializers.SerializerMethodField()
    available_languages = serializers.SerializerMethodField()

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
            "locale",
            "translation_status",
            "is_human_reviewed",
            "available_languages",
        ]
        read_only_fields = ["id", "slug", "status", "featured"]

    def _locale_payload(self, obj: Scholarship) -> dict:
        language = self.context.get("language", "en")
        return resolve_scholarship_locale(obj, language)

    def get_locale(self, obj: Scholarship) -> str:
        return self._locale_payload(obj)["locale"]

    def get_translation_status(self, obj: Scholarship) -> str:
        return self._locale_payload(obj)["translation_status"]

    def get_is_human_reviewed(self, obj: Scholarship) -> bool:
        return bool(self._locale_payload(obj).get("is_human_reviewed"))

    def get_title(self, obj: Scholarship) -> str:
        return self._locale_payload(obj)["title"]

    def get_description(self, obj: Scholarship) -> str:
        return self._locale_payload(obj)["description"]

    def get_eligibility_summary(self, obj: Scholarship) -> str:
        return self._locale_payload(obj)["eligibility_summary"]

    def get_application_instructions(self, obj: Scholarship) -> str:
        return self._locale_payload(obj)["application_instructions"]

    def get_available_languages(self, obj: Scholarship) -> list[str]:
        langs = list(
            obj.translations.filter(published=True).values_list("language", flat=True)
        )
        if "en" not in langs:
            langs = ["en", *langs]
        return langs
