"""Skills-based job matching — recommendations only, never hiring decisions."""

from __future__ import annotations

from typing import Any


def score_job_for_seeker(job_seeker, job) -> dict[str, Any]:
    seeker_skills = {
        cs.skill_id: cs
        for cs in job_seeker.skills.select_related("skill").all()
    }
    required = list(job.required_skills.select_related("skill").filter(required=True))
    preferred = list(job.required_skills.select_related("skill").filter(required=False))

    matched_required: list[str] = []
    missing_required: list[str] = []
    for item in required:
        slug = item.skill.slug
        if item.skill_id in seeker_skills:
            matched_required.append(slug)
        else:
            missing_required.append(slug)

    matched_preferred: list[str] = []
    for item in preferred:
        if item.skill_id in seeker_skills:
            matched_preferred.append(item.skill.slug)

    required_weight = 70.0
    preferred_weight = 20.0
    location_weight = 10.0

    req_score = (
        (len(matched_required) / len(required)) * required_weight if required else required_weight
    )
    pref_score = (
        (len(matched_preferred) / len(preferred)) * preferred_weight if preferred else preferred_weight * 0.5
    )

    location_score = 0.0
    if job.working_arrangement == "remote" and job_seeker.open_to_remote:
        location_score = location_weight
    elif job.country and job_seeker.country and job.country == job_seeker.country:
        location_score = location_weight
    elif job.city and job_seeker.city and job.city.lower() == job_seeker.city.lower():
        location_score = location_weight
    else:
        location_score = location_weight * 0.3

    score = min(100, round(req_score + pref_score + location_score))

    reasons: list[str] = []
    if matched_required:
        reasons.append(
            f"You match {len(matched_required)} of {len(required) or len(matched_required)} essential skills"
            if required
            else "Strong skill overlap"
        )
    if matched_preferred:
        reasons.append(f"Preferred skills matched: {', '.join(matched_preferred[:4])}")
    if location_score >= location_weight * 0.9:
        reasons.append("Location / remote preferences align")
    if missing_required:
        reasons.append(f"Skills to develop: {', '.join(missing_required[:4])}")
    if not reasons:
        reasons.append("Complete your skills profile for a sharper match score")

    return {
        "score": score,
        "reasons": reasons,
        "skills_matched": matched_required + matched_preferred,
        "skills_missing": missing_required,
        "location_compatible": location_score >= location_weight * 0.9,
    }


def score_candidate_for_job(job, job_seeker) -> dict[str, Any]:
    return score_job_for_seeker(job_seeker, job)
