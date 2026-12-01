from datetime import timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone
from django.utils.text import slugify

from apps.accounts.models import Role, RoleAssignment, User
from apps.businesses.models import Business, BusinessMembership
from apps.job_seekers.models import CandidateSkill, JobSeekerProfile
from apps.jobs.models import JobListing, JobRequiredSkill, JobStatus, JobTranslation
from apps.jobs.services import ensure_joblift_settings
from apps.providers.models import VerificationStatus
from apps.skills.models import Skill, SkillTranslation


SKILLS = [
    ("customer-service", {"en": "Customer Service", "pt": "Atendimento ao Cliente", "es": "Atención al Cliente", "fr": "Service à la clientèle"}),
    ("sales", {"en": "Sales", "pt": "Vendas", "es": "Ventas", "fr": "Ventes"}),
    ("microsoft-excel", {"en": "Microsoft Excel", "pt": "Microsoft Excel", "es": "Microsoft Excel", "fr": "Microsoft Excel"}),
    ("communication", {"en": "Communication", "pt": "Comunicação", "es": "Comunicación", "fr": "Communication"}),
    ("inventory-management", {"en": "Inventory Management", "pt": "Gestão de Inventário", "es": "Gestión de inventarios", "fr": "Gestion des stocks"}),
    ("data-entry", {"en": "Data Entry", "pt": "Introdução de Dados", "es": "Entrada de datos", "fr": "Saisie de données"}),
]


class Command(BaseCommand):
    help = "Seed JobLift skills, demo employer, jobs and job seeker"

    def handle(self, *args, **options):
        ensure_joblift_settings()
        for slug, labels in SKILLS:
            skill, _ = Skill.objects.get_or_create(slug=slug, defaults={"category": "general"})
            for lang, label in labels.items():
                SkillTranslation.objects.update_or_create(
                    skill=skill, language=lang, defaults={"label": label}
                )

        employer, created = User.objects.get_or_create(
            email="employer@brightfuture.local",
            defaults={
                "first_name": "Lerato",
                "last_name": "Mokoena",
                "primary_role": Role.EMPLOYER,
                "email_verified": True,
                "approval_status": "approved",
                "country": "ZA",
            },
        )
        if created or not employer.has_usable_password():
            employer.set_password("Employer123!")
            employer.save()
        RoleAssignment.objects.get_or_create(
            user=employer, role=Role.EMPLOYER, organisation=None, institution=None
        )
        business, _ = Business.objects.get_or_create(
            name="Sunrise Retail Co-op",
            defaults={
                "description": "Community retail co-operative hiring local talent.",
                "industry": "Retail",
                "category": "Small business",
                "country": "ZA",
                "city": "Johannesburg",
                "email": "careers@sunrise.example",
                "verification_status": VerificationStatus.APPROVED,
                "created_by": employer,
            },
        )
        BusinessMembership.objects.get_or_create(
            business=business, user=employer, defaults={"is_admin": True, "title": "Owner"}
        )

        seeker_user, created = User.objects.get_or_create(
            email="jobseeker@brightfuture.local",
            defaults={
                "first_name": "Kamal",
                "last_name": "Dlamini",
                "primary_role": Role.JOB_SEEKER,
                "email_verified": True,
                "approval_status": "approved",
                "country": "ZA",
            },
        )
        if created or not seeker_user.has_usable_password():
            seeker_user.set_password("JobSeeker123!")
            seeker_user.save()
        RoleAssignment.objects.get_or_create(
            user=seeker_user, role=Role.JOB_SEEKER, organisation=None, institution=None
        )
        seeker_profile, _ = JobSeekerProfile.objects.update_or_create(
            user=seeker_user,
            defaults={
                "headline": "Sales & customer service professional",
                "summary": "Retail and customer support experience with Excel fluency.",
                "city": "Johannesburg",
                "country": "ZA",
                "open_to_remote": True,
                "desired_roles": ["Sales Assistant", "Customer Support Agent"],
                "industries": ["Retail", "Services"],
                "preferred_employment_types": ["full_time"],
                "years_experience": 3,
            },
        )
        # Dual-role demo: existing learner can also be a job seeker
        learner = User.objects.filter(email="learner@brightfuture.local").first()
        if learner:
            RoleAssignment.objects.get_or_create(
                user=learner, role=Role.JOB_SEEKER, organisation=None, institution=None
            )
            JobSeekerProfile.objects.update_or_create(
                user=learner,
                defaults={
                    "headline": "Customer-focused Grade 12 graduate",
                    "summary": "Strong communication and retail experience through weekend work.",
                    "city": "Johannesburg",
                    "country": "ZA",
                    "open_to_remote": False,
                    "desired_roles": ["Sales Assistant", "Customer Support"],
                    "industries": ["Retail"],
                    "preferred_employment_types": ["full_time", "part_time"],
                    "years_experience": 1,
                },
            )
        for profile in JobSeekerProfile.objects.filter(
            user__email__in=["jobseeker@brightfuture.local", "learner@brightfuture.local"]
        ):
            profile.skills.all().delete()
            for slug in [
                "customer-service",
                "sales",
                "microsoft-excel",
                "communication",
                "inventory-management",
            ]:
                skill = Skill.objects.get(slug=slug)
                CandidateSkill.objects.create(job_seeker=profile, skill=skill)
            profile.recompute_completeness()
            profile.onboarding_completed_at = timezone.now()
            profile.save()

        jobs = [
            {
                "title": "Sales Assistant",
                "skills": ["customer-service", "sales", "microsoft-excel", "communication"],
                "preferred": ["inventory-management"],
                "description": "Help customers, support sales targets and maintain store excellence.",
            },
            {
                "title": "Customer Support Agent",
                "skills": ["customer-service", "communication", "microsoft-excel"],
                "preferred": ["sales"],
                "description": "Resolve customer queries with empathy and accurate record keeping.",
            },
            {
                "title": "Store Administrator",
                "skills": ["microsoft-excel", "data-entry", "communication"],
                "preferred": ["inventory-management"],
                "description": "Coordinate store admin, inventory logs and weekly reporting.",
            },
        ]
        deadline = timezone.now() + timedelta(days=45)
        for item in jobs:
            slug = slugify(item["title"])
            job, _ = JobListing.objects.update_or_create(
                slug=slug,
                defaults={
                    "business": business,
                    "title": item["title"],
                    "description": item["description"],
                    "industry": "Retail",
                    "category": "Frontline",
                    "employment_type": "full_time",
                    "working_arrangement": "on_site",
                    "country": "ZA",
                    "city": "Johannesburg",
                    "salary_min": Decimal("8500"),
                    "salary_max": Decimal("12000"),
                    "currency": "ZAR",
                    "deadline_at": deadline,
                    "status": JobStatus.PUBLISHED,
                    "featured": True,
                    "created_by": employer,
                },
            )
            job.required_skills.all().delete()
            for s in item["skills"]:
                JobRequiredSkill.objects.create(job=job, skill=Skill.objects.get(slug=s), required=True)
            for s in item["preferred"]:
                JobRequiredSkill.objects.create(job=job, skill=Skill.objects.get(slug=s), required=False)
            JobTranslation.objects.update_or_create(
                job=job,
                language="en",
                defaults={
                    "title": item["title"],
                    "description": item["description"],
                    "is_human_reviewed": True,
                    "published": True,
                },
            )
            JobTranslation.objects.update_or_create(
                job=job,
                language="pt",
                defaults={
                    "title": item["title"],
                    "description": f"{item['description']} (versão PT)",
                    "is_human_reviewed": True,
                    "published": True,
                },
            )

        self.stdout.write(self.style.SUCCESS("JobLift seed complete."))
        self.stdout.write("employer@brightfuture.local / Employer123!")
        self.stdout.write("jobseeker@brightfuture.local / JobSeeker123!")
        self.stdout.write("learner@brightfuture.local also has job_seeker role")
