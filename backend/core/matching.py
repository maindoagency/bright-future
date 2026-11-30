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

INTEREST_LABELS = {
    "career-guidance": "Career guidance",
    "applications": "Applications & essays",
    "research": "Research",
    "leadership": "Leadership",
    "entrepreneurship": "Entrepreneurship",
    "study-skills": "Study skills",
    "networking": "Networking",
    "stem": "STEM pathways",
}


def _overlap(learner_values: list[str], item_values: list[str], weight: float) -> tuple[float, list[str]]:
    matches = [v for v in learner_values if v in item_values]
    if not learner_values:
        return 0.0, []
    return (len(matches) / len(learner_values)) * weight, matches


def score_mentor(learner_fields: list[str], learner_interests: list[str], mentor) -> dict[str, Any]:
    field_score, field_matches = _overlap(learner_fields, mentor.fields, 55)
    interest_score, interest_matches = _overlap(learner_interests, mentor.interests, 45)
    score = round(field_score + interest_score)
    reasons: list[str] = []
    if field_matches:
        reasons.append(
            "Shared fields: " + ", ".join(FIELD_LABELS.get(f, f) for f in field_matches)
        )
    if interest_matches:
        reasons.append(
            "Aligned on "
            + ", ".join(INTEREST_LABELS.get(i, i) for i in interest_matches)
        )
    if not reasons:
        reasons.append("Broad mentoring availability")
    return {"score": score, "reasons": reasons}


def score_scholarship(
    learner_fields: list[str], learner_interests: list[str], scholarship
) -> dict[str, Any]:
    field_score, field_matches = _overlap(learner_fields, scholarship.fields, 60)
    interest_score, interest_matches = _overlap(
        learner_interests, scholarship.interests, 40
    )
    score = round(field_score + interest_score)
    reasons: list[str] = []
    if field_matches:
        reasons.append(
            "Fits " + ", ".join(FIELD_LABELS.get(f, f) for f in field_matches)
        )
    if interest_matches:
        reasons.append(
            "Supports "
            + ", ".join(INTEREST_LABELS.get(i, i) for i in interest_matches)
        )
    if not reasons:
        reasons.append("Open to a wide range of learners")
    return {"score": score, "reasons": reasons}
