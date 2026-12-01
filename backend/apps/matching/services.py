"""Scholarship and mentor matching — recommendation scores, not eligibility guarantees."""

from __future__ import annotations

from typing import Any

FIELD_LABELS = {
    "engineering": "Engineering",
    "medicine": "Medicine",
    "business": "Business",
    "education": "Education",
    "arts": "Arts & Design",
    "technology": "Technology",
    "law": "Law",
    "science": "Science",
}


def _overlap(learner_vals: list[str], item_vals: list[str], weight: float) -> tuple[float, list[str]]:
    matches = [v for v in learner_vals if v in item_vals]
    if not learner_vals:
        return 0.0, []
    return (len(matches) / len(learner_vals)) * weight, matches


def missing_profile_fields(learner) -> list[str]:
    missing: list[str] = []
    if not learner.fields:
        missing.append("fields")
    if not learner.interests:
        missing.append("interests")
    if not (learner.nationality or learner.residence_country):
        missing.append("nationality")
    if not learner.education_level:
        missing.append("education_level")
    return missing


def score_scholarship(learner, scholarship) -> dict[str, Any]:
    field_score, field_matches = _overlap(
        list(learner.fields or []), list(scholarship.fields_of_study or []), 55
    )
    interest_score, interest_matches = _overlap(
        list(learner.interests or []), list(scholarship.interests or []), 35
    )
    country_bonus = 0.0
    if learner.residence_country and scholarship.eligible_countries:
        if learner.residence_country in scholarship.eligible_countries or not scholarship.eligible_countries:
            country_bonus = 10.0
    elif not scholarship.eligible_countries:
        country_bonus = 5.0

    score = min(100, round(field_score + interest_score + country_bonus))
    reasons: list[str] = []
    if field_matches:
        reasons.append(
            "Fits "
            + ", ".join(FIELD_LABELS.get(f, f) for f in field_matches)
        )
    if interest_matches:
        reasons.append("Aligned interests: " + ", ".join(interest_matches))
    if country_bonus >= 10:
        reasons.append("Eligible country overlap")
    if not reasons:
        reasons.append("Broad opportunity — complete your profile for a sharper score")

    return {
        "score": score,
        "reasons": reasons,
        "missing_profile_fields": missing_profile_fields(learner),
    }


def score_mentor(learner, mentor) -> dict[str, Any]:
    field_score, field_matches = _overlap(
        list(learner.fields or []), list(mentor.fields or []), 55
    )
    interest_score, interest_matches = _overlap(
        list(learner.interests or []), list(mentor.interests or []), 45
    )
    score = min(100, round(field_score + interest_score))
    reasons: list[str] = []
    if field_matches:
        reasons.append(
            "Shared fields: "
            + ", ".join(FIELD_LABELS.get(f, f) for f in field_matches)
        )
    if interest_matches:
        reasons.append("Aligned on " + ", ".join(interest_matches))
    if not reasons:
        reasons.append("Available mentor — refine interests for better matches")
    return {
        "score": score,
        "reasons": reasons,
        "missing_profile_fields": missing_profile_fields(learner),
    }
