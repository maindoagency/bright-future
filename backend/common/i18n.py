"""Locale helpers for BrightFuture (en, pt, es, fr)."""

from __future__ import annotations

from typing import Any

SUPPORTED_LANGUAGES = ("en", "pt", "es", "fr")
DEFAULT_LANGUAGE = "en"

LANGUAGE_NATIVE_NAMES = {
    "en": "English",
    "pt": "Português",
    "es": "Español",
    "fr": "Français",
}


def normalize_language(code: str | None) -> str:
    if not code:
        return DEFAULT_LANGUAGE
    base = code.strip().lower().replace("_", "-").split("-")[0]
    return base if base in SUPPORTED_LANGUAGES else DEFAULT_LANGUAGE


def language_from_request(request, user=None) -> str:
    query = request.query_params.get("lang") or request.query_params.get("locale")
    if query:
        return normalize_language(query)
    if user is not None and getattr(user, "is_authenticated", False):
        preferred = getattr(user, "preferred_language", None)
        if preferred:
            return normalize_language(preferred)
    header = request.META.get("HTTP_ACCEPT_LANGUAGE", "")
    if header:
        first = header.split(",")[0].strip()
        return normalize_language(first)
    return DEFAULT_LANGUAGE


def resolve_scholarship_locale(scholarship, language: str) -> dict[str, Any]:
    """Return localized fields without mutating the canonical scholarship."""
    lang = normalize_language(language)
    translation = None
    for item in scholarship.translations.all():
        if item.language == lang and item.published:
            translation = item
            break

    if translation:
        return {
            "locale": lang,
            "translation_status": "translated",
            "is_human_reviewed": translation.is_human_reviewed,
            "title": translation.title,
            "description": translation.description,
            "eligibility_summary": translation.eligibility_summary
            or scholarship.eligibility_summary,
            "application_instructions": translation.application_instructions
            or scholarship.application_instructions,
        }

    # Fallback to English translation if present, else canonical fields
    if lang != DEFAULT_LANGUAGE:
        en_tr = next(
            (
                t
                for t in scholarship.translations.all()
                if t.language == DEFAULT_LANGUAGE and t.published
            ),
            None,
        )
        if en_tr:
            return {
                "locale": DEFAULT_LANGUAGE,
                "requested_locale": lang,
                "translation_status": "fallback",
                "is_human_reviewed": en_tr.is_human_reviewed,
                "title": en_tr.title,
                "description": en_tr.description,
                "eligibility_summary": en_tr.eligibility_summary
                or scholarship.eligibility_summary,
                "application_instructions": en_tr.application_instructions
                or scholarship.application_instructions,
            }

    return {
        "locale": DEFAULT_LANGUAGE if lang != DEFAULT_LANGUAGE else lang,
        "requested_locale": lang,
        "translation_status": "canonical" if lang == DEFAULT_LANGUAGE else "missing",
        "is_human_reviewed": True,
        "title": scholarship.title,
        "description": scholarship.description,
        "eligibility_summary": scholarship.eligibility_summary,
        "application_instructions": scholarship.application_instructions,
    }
