from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from django.utils.text import slugify
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import Role, RoleAssignment
from apps.businesses.models import Business, BusinessMembership
from apps.candidate_matching.services import score_candidate_for_job, score_job_for_seeker
from apps.job_applications.models import (
    JobApplication,
    JobApplicationStatus,
    JobApplicationStatusHistory,
)
from apps.job_seekers.models import CandidateSkill, JobSeekerProfile
from apps.jobs.models import (
    EarlyAccessSignup,
    JobListing,
    JobRequiredSkill,
    JobStatus,
    JobTranslation,
    SavedJob,
)
from apps.jobs.services import ensure_joblift_settings, get_joblift_flags
from apps.notifications.models import Notification
from apps.providers.models import VerificationStatus
from apps.skills.models import Skill, SkillTranslation
from common.i18n import language_from_request, normalize_language


def _localized_job(job: JobListing, language: str) -> dict:
    lang = normalize_language(language)
    translation = next(
        (t for t in job.translations.all() if t.language == lang and t.published),
        None,
    )
    if translation:
        title = translation.title
        description = translation.description
        responsibilities = translation.responsibilities or job.responsibilities
        translation_status = "translated"
    else:
        title = job.title
        description = job.description
        responsibilities = job.responsibilities
        translation_status = "canonical" if lang == "en" else "fallback"
    return {
        "id": str(job.id),
        "title": title,
        "slug": job.slug,
        "description": description,
        "responsibilities": responsibilities,
        "business_name": job.business.name,
        "business_id": str(job.business_id),
        "industry": job.industry,
        "category": job.category,
        "employment_type": job.employment_type,
        "working_arrangement": job.working_arrangement,
        "country": job.country,
        "city": job.city,
        "salary_min": str(job.salary_min) if job.salary_min is not None else None,
        "salary_max": str(job.salary_max) if job.salary_max is not None else None,
        "currency": job.currency,
        "deadline_at": job.deadline_at,
        "status": job.status,
        "featured": job.featured,
        "locale": lang if translation else "en",
        "translation_status": translation_status,
        "required_skills": [
            {"slug": rs.skill.slug, "required": rs.required}
            for rs in job.required_skills.select_related("skill")
        ],
    }


class JobLiftFlagsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        ensure_joblift_settings()
        return Response(get_joblift_flags())


class EarlyAccessView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        name = (request.data.get("name") or "").strip()
        email = (request.data.get("email") or "").strip().lower()
        intent = request.data.get("intent") or EarlyAccessSignup.Intent.JOB_SEEKER
        if not name or not email:
            return Response(
                {"detail": "Name and email are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if intent not in EarlyAccessSignup.Intent.values:
            return Response({"detail": "Invalid intent."}, status=status.HTTP_400_BAD_REQUEST)
        row = EarlyAccessSignup.objects.create(
            name=name,
            email=email,
            country=(request.data.get("country") or "").upper()[:2],
            preferred_language=normalize_language(
                request.data.get("preferred_language") or language_from_request(request)
            ),
            intent=intent,
            consent_communications=bool(request.data.get("consent_communications")),
        )
        return Response(
            {"id": str(row.id), "email": row.email, "intent": row.intent},
            status=status.HTTP_201_CREATED,
        )


class SkillListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        lang = language_from_request(request, request.user)
        rows = []
        for skill in Skill.objects.filter(is_active=True).prefetch_related("translations"):
            label = skill.slug.replace("-", " ").title()
            for tr in skill.translations.all():
                if tr.language == lang:
                    label = tr.label
                    break
            rows.append({"id": str(skill.id), "slug": skill.slug, "label": label, "category": skill.category})
        return Response(rows)


class JobListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        flags = get_joblift_flags()
        if not flags.get("joblift_enabled") and not request.user.is_authenticated:
            # Public browse still allowed for published jobs when coming soon is marketing-only;
            # full marketplace gated for write actions.
            pass
        qs = (
            JobListing.objects.filter(status=JobStatus.PUBLISHED)
            .select_related("business")
            .prefetch_related("translations", "required_skills__skill")
        )
        q = request.query_params.get("q")
        if q:
            qs = qs.filter(
                Q(title__icontains=q) | Q(translations__title__icontains=q)
            ).distinct()
        if request.query_params.get("country"):
            qs = qs.filter(country__iexact=request.query_params["country"])
        if request.query_params.get("employment_type"):
            qs = qs.filter(employment_type=request.query_params["employment_type"])
        if request.query_params.get("working_arrangement"):
            qs = qs.filter(working_arrangement=request.query_params["working_arrangement"])
        lang = language_from_request(request, request.user)
        return Response([_localized_job(job, lang) for job in qs[:50]])


class JobDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, job_id):
        job = (
            JobListing.objects.select_related("business")
            .prefetch_related("translations", "required_skills__skill")
            .get(pk=job_id)
        )
        lang = language_from_request(request, request.user)
        payload = _localized_job(job, lang)
        if hasattr(request.user, "job_seeker_profile"):
            payload.update(score_job_for_seeker(request.user.job_seeker_profile, job))
        return Response(payload)


class JobMatchesView(APIView):
    def get(self, request):
        seeker = request.user.job_seeker_profile
        lang = language_from_request(request, request.user)
        results = []
        for job in (
            JobListing.objects.filter(status=JobStatus.PUBLISHED)
            .select_related("business")
            .prefetch_related("translations", "required_skills__skill")
        ):
            payload = _localized_job(job, lang)
            payload.update(score_job_for_seeker(seeker, job))
            results.append(payload)
        results.sort(key=lambda x: x["score"], reverse=True)
        return Response(results)


class ActivateJobSeekerView(APIView):
    @transaction.atomic
    def post(self, request):
        RoleAssignment.objects.get_or_create(
            user=request.user,
            role=Role.JOB_SEEKER,
            organisation=None,
            institution=None,
        )
        if request.user.primary_role not in {Role.PLATFORM_SUPER_ADMIN, Role.EMPLOYER}:
            # Keep existing primary; job seeker is additive.
            pass
        profile, _ = JobSeekerProfile.objects.get_or_create(user=request.user)
        return Response(
            {
                "id": str(profile.id),
                "headline": profile.headline,
                "profile_completeness": profile.profile_completeness,
                "roles": list(request.user.role_assignments.values_list("role", flat=True)),
            }
        )


class JobSeekerMeView(APIView):
    def get(self, request):
        profile, _ = JobSeekerProfile.objects.get_or_create(user=request.user)
        skills = [
            {"slug": cs.skill.slug, "proficiency": cs.proficiency}
            for cs in profile.skills.select_related("skill")
        ]
        return Response(
            {
                "id": str(profile.id),
                "headline": profile.headline,
                "summary": profile.summary,
                "city": profile.city,
                "country": profile.country,
                "open_to_remote": profile.open_to_remote,
                "desired_roles": profile.desired_roles,
                "industries": profile.industries,
                "preferred_employment_types": profile.preferred_employment_types,
                "years_experience": profile.years_experience,
                "profile_completeness": profile.profile_completeness,
                "skills": skills,
            }
        )

    def patch(self, request):
        profile, _ = JobSeekerProfile.objects.get_or_create(user=request.user)
        for field in [
            "headline",
            "summary",
            "city",
            "country",
            "open_to_remote",
            "desired_roles",
            "industries",
            "preferred_employment_types",
            "years_experience",
            "availability",
        ]:
            if field in request.data:
                setattr(profile, field, request.data[field])
        skill_slugs = request.data.get("skills")
        if isinstance(skill_slugs, list):
            profile.skills.all().delete()
            for slug in skill_slugs:
                skill = Skill.objects.filter(slug=slug).first()
                if skill:
                    CandidateSkill.objects.create(job_seeker=profile, skill=skill)
        profile.recompute_completeness()
        if profile.profile_completeness >= 60 and not profile.onboarding_completed_at:
            profile.onboarding_completed_at = timezone.now()
        profile.save()
        return self.get(request)


class EmployerRegisterBusinessView(APIView):
    @transaction.atomic
    def post(self, request):
        name = (request.data.get("name") or "").strip()
        if not name:
            return Response({"detail": "Business name required."}, status=400)
        business = Business.objects.create(
            name=name,
            legal_name=request.data.get("legal_name", ""),
            description=request.data.get("description", ""),
            category=request.data.get("category", ""),
            industry=request.data.get("industry", ""),
            country=(request.data.get("country") or "").upper()[:2],
            city=request.data.get("city", ""),
            email=request.data.get("email", request.user.email),
            website=request.data.get("website", ""),
            created_by=request.user,
            verification_status=VerificationStatus.PENDING,
        )
        BusinessMembership.objects.create(
            business=business, user=request.user, is_admin=True, title="Owner"
        )
        RoleAssignment.objects.get_or_create(
            user=request.user,
            role=Role.EMPLOYER,
            organisation=None,
            institution=None,
        )
        return Response(
            {"id": str(business.id), "name": business.name, "verification_status": business.verification_status},
            status=201,
        )


class EmployerJobCreateView(APIView):
    def post(self, request):
        membership = (
            BusinessMembership.objects.filter(user=request.user, is_admin=True)
            .select_related("business")
            .first()
        )
        if not membership:
            return Response({"detail": "Employer business required."}, status=403)
        title = request.data.get("title") or "Untitled role"
        base = slugify(title)[:200] or "job"
        slug = base
        i = 1
        while JobListing.objects.filter(slug=slug).exists():
            slug = f"{base}-{i}"
            i += 1
        job = JobListing.objects.create(
            business=membership.business,
            title=title,
            slug=slug,
            description=request.data.get("description", ""),
            responsibilities=request.data.get("responsibilities", ""),
            industry=request.data.get("industry", ""),
            category=request.data.get("category", ""),
            employment_type=request.data.get("employment_type", "full_time"),
            working_arrangement=request.data.get("working_arrangement", "on_site"),
            country=request.data.get("country", membership.business.country),
            city=request.data.get("city", membership.business.city),
            status=JobStatus.DRAFT,
            created_by=request.user,
        )
        for slug_skill in request.data.get("required_skills", []):
            skill = Skill.objects.filter(slug=slug_skill).first()
            if skill:
                JobRequiredSkill.objects.create(job=job, skill=skill, required=True)
        for slug_skill in request.data.get("preferred_skills", []):
            skill = Skill.objects.filter(slug=slug_skill).first()
            if skill:
                JobRequiredSkill.objects.create(job=job, skill=skill, required=False)
        return Response(_localized_job(job, "en"), status=201)


class EmployerJobPublishView(APIView):
    def post(self, request, job_id):
        membership_ids = BusinessMembership.objects.filter(user=request.user).values_list(
            "business_id", flat=True
        )
        job = JobListing.objects.get(pk=job_id, business_id__in=membership_ids)
        job.status = JobStatus.PUBLISHED
        job.save(update_fields=["status", "updated_at"])
        return Response(_localized_job(job, language_from_request(request, request.user)))


class JobApplicationListCreateView(APIView):
    def get(self, request):
        if hasattr(request.user, "job_seeker_profile"):
            apps = JobApplication.objects.filter(
                job_seeker=request.user.job_seeker_profile
            ).select_related("job")
        else:
            org_ids = BusinessMembership.objects.filter(user=request.user).values_list(
                "business_id", flat=True
            )
            apps = JobApplication.objects.filter(
                job__business_id__in=org_ids
            ).select_related("job", "job_seeker__user")
        return Response(
            [
                {
                    "id": str(a.id),
                    "job_id": str(a.job_id),
                    "job_title": a.job.title,
                    "status": a.status,
                    "match_score_at_submit": a.match_score_at_submit,
                    "submitted_at": a.submitted_at,
                }
                for a in apps[:100]
            ]
        )

    def post(self, request):
        seeker = request.user.job_seeker_profile
        job = JobListing.objects.get(pk=request.data.get("job_id"), status=JobStatus.PUBLISHED)
        app, created = JobApplication.objects.get_or_create(
            job=job,
            job_seeker=seeker,
            defaults={
                "status": JobApplicationStatus.DRAFT,
                "cover_letter": request.data.get("cover_letter", ""),
            },
        )
        return Response(
            {"id": str(app.id), "status": app.status, "created": created},
            status=201 if created else 200,
        )


class JobApplicationSubmitView(APIView):
    def post(self, request, application_id):
        app = JobApplication.objects.select_related("job").get(
            pk=application_id, job_seeker=request.user.job_seeker_profile
        )
        if app.status != JobApplicationStatus.DRAFT:
            return Response({"detail": "Only draft applications can be submitted."}, status=400)
        match = score_job_for_seeker(request.user.job_seeker_profile, app.job)
        previous = app.status
        app.status = JobApplicationStatus.SUBMITTED
        app.submitted_at = timezone.now()
        app.match_score_at_submit = match["score"]
        if "cover_letter" in request.data:
            app.cover_letter = request.data["cover_letter"]
        app.save()
        JobApplicationStatusHistory.objects.create(
            application=app,
            from_status=previous,
            to_status=app.status,
            changed_by=request.user,
            note="Job seeker submitted application",
        )
        # Notify business admins
        for membership in app.job.business.memberships.filter(is_admin=True):
            Notification.objects.create(
                user=membership.user,
                title="New JobLift application",
                body=f"New application for {app.job.title}",
                category="joblift",
                data={"application_id": str(app.id)},
            )
        return Response({"id": str(app.id), "status": app.status, "match_score": match["score"]})


class CandidateRecommendationsView(APIView):
    def get(self, request, job_id):
        membership_ids = BusinessMembership.objects.filter(user=request.user).values_list(
            "business_id", flat=True
        )
        job = JobListing.objects.prefetch_related("required_skills__skill").get(
            pk=job_id, business_id__in=membership_ids
        )
        results = []
        for seeker in JobSeekerProfile.objects.filter(
            profile_visibility__in=["public", "employers_only"]
        ).prefetch_related("skills__skill"):
            match = score_candidate_for_job(job, seeker)
            results.append(
                {
                    "job_seeker_id": str(seeker.id),
                    "headline": seeker.headline,
                    "city": seeker.city,
                    "country": seeker.country,
                    "years_experience": seeker.years_experience,
                    "skills": [cs.skill.slug for cs in seeker.skills.all()],
                    **match,
                }
            )
        results.sort(key=lambda x: x["score"], reverse=True)
        return Response(results[:25])


class JobLiftAdminOverviewView(APIView):
    def get(self, request):
        from apps.platform_admin.views import IsPlatformAdmin

        if not IsPlatformAdmin().has_permission(request, self):
            return Response({"detail": "Forbidden"}, status=403)
        ensure_joblift_settings()
        return Response(
            {
                "flags": get_joblift_flags(),
                "job_seekers": JobSeekerProfile.objects.count(),
                "businesses": Business.objects.count(),
                "verified_businesses": Business.objects.filter(
                    verification_status=VerificationStatus.APPROVED
                ).count(),
                "jobs_published": JobListing.objects.filter(status=JobStatus.PUBLISHED).count(),
                "applications": JobApplication.objects.count(),
                "early_access_signups": EarlyAccessSignup.objects.count(),
            }
        )
