from datetime import timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone
from django.utils.text import slugify

from apps.accounts.models import Role, RoleAssignment, User
from apps.learners.models import EducationLevel, LearnerProfile
from apps.mentors.models import MentorProfile
from apps.providers.models import Organisation, OrganisationMembership, VerificationStatus
from apps.scholarships.models import (
    FundingType,
    Scholarship,
    ScholarshipStatus,
    ScholarshipTranslation,
)


class Command(BaseCommand):
    help = "Seed Release-1 demo users, mentors and scholarships"

    def handle(self, *args, **options):
        admin, _ = User.objects.get_or_create(
            email="admin@brightfuture.local",
            defaults={
                "first_name": "Platform",
                "last_name": "Admin",
                "primary_role": Role.PLATFORM_SUPER_ADMIN,
                "is_staff": True,
                "is_superuser": True,
                "email_verified": True,
                "approval_status": "approved",
            },
        )
        admin.set_password("ChangeMeAdmin123!")
        admin.approval_status = "approved"
        admin.email_verified = True
        admin.save()
        RoleAssignment.objects.get_or_create(
            user=admin, role=Role.PLATFORM_SUPER_ADMIN, organisation=None, institution=None
        )

        learner_user, created = User.objects.get_or_create(
            email="learner@brightfuture.local",
            defaults={
                "first_name": "Aisha",
                "last_name": "Moeketsi",
                "primary_role": Role.LEARNER,
                "country": "ZA",
                "email_verified": True,
                "approval_status": "approved",
            },
        )
        if created or not learner_user.has_usable_password():
            learner_user.set_password("Learner123!")
            learner_user.save()
        RoleAssignment.objects.get_or_create(
            user=learner_user, role=Role.LEARNER, organisation=None, institution=None
        )
        learner, _ = LearnerProfile.objects.update_or_create(
            user=learner_user,
            defaults={
                "display_name": "Aisha Moeketsi",
                "education_level": EducationLevel.GRADE_12,
                "fields": ["technology", "engineering"],
                "interests": ["stem", "career-guidance", "applications"],
                "nationality": "ZA",
                "residence_country": "ZA",
                "school_name": "West Ridge High",
                "grade_or_year": "Grade 12",
                "goal": "Find a STEM bursary and a mentor for university applications",
            },
        )
        learner.recompute_completeness()
        learner.onboarding_completed_at = timezone.now()
        learner.save()

        mentors_data = [
            {
                "email": "thandiwe@brightfuture.local",
                "first_name": "Thandiwe",
                "last_name": "Nkosi",
                "headline": "Software Engineer · Cape Tech Labs",
                "title": "Software Engineer",
                "organisation_name": "Cape Tech Labs",
                "fields": ["technology", "engineering"],
                "interests": ["stem", "career-guidance", "networking"],
                "bio": "Mentors first-generation tech students through university applications.",
                "location": "Cape Town",
            },
            {
                "email": "samuel@brightfuture.local",
                "first_name": "Samuel",
                "last_name": "Okeke",
                "headline": "Clinical Researcher",
                "title": "Clinical Researcher",
                "organisation_name": "Johannesburg Health Institute",
                "fields": ["medicine", "science"],
                "interests": ["research", "applications", "study-skills"],
                "bio": "Guides aspiring doctors through exams and scholarship essays.",
                "location": "Johannesburg",
            },
            {
                "email": "neo@brightfuture.local",
                "first_name": "Neo",
                "last_name": "Petersen",
                "headline": "Data Scientist",
                "title": "Data Scientist",
                "organisation_name": "Insight Analytics",
                "fields": ["technology", "science"],
                "interests": ["stem", "research", "study-skills"],
                "bio": "Helps learners build data portfolios and find STEM scholarships.",
                "location": "Remote",
            },
        ]
        for item in mentors_data:
            user, created = User.objects.get_or_create(
                email=item["email"],
                defaults={
                    "first_name": item["first_name"],
                    "last_name": item["last_name"],
                    "primary_role": Role.MENTOR,
                    "country": "ZA",
                    "email_verified": True,
                "approval_status": "approved",
                },
            )
            if created or not user.has_usable_password():
                user.set_password("Mentor123!")
                user.save()
            RoleAssignment.objects.get_or_create(
                user=user, role=Role.MENTOR, organisation=None, institution=None
            )
            MentorProfile.objects.update_or_create(
                user=user,
                defaults={
                    "headline": item["headline"],
                    "title": item["title"],
                    "organisation_name": item["organisation_name"],
                    "fields": item["fields"],
                    "interests": item["interests"],
                    "bio": item["bio"],
                    "location": item["location"],
                    "accepts_requests": True,
                    "verification_status": VerificationStatus.APPROVED,
                    "availability_summary": "Weekday evenings",
                    "sessions_completed": 20,
                },
            )

        org, _ = Organisation.objects.get_or_create(
            name="Horizon Foundation",
            defaults={
                "org_type": "foundation",
                "country": "ZA",
                "verification_status": VerificationStatus.APPROVED,
                "created_by": admin,
            },
        )
        provider_user, created = User.objects.get_or_create(
            email="provider@brightfuture.local",
            defaults={
                "first_name": "Horizon",
                "last_name": "Provider",
                "primary_role": Role.SCHOLARSHIP_PROVIDER,
                "email_verified": True,
                "approval_status": "approved",
            },
        )
        if created or not provider_user.has_usable_password():
            provider_user.set_password("Provider123!")
            provider_user.save()
        RoleAssignment.objects.get_or_create(
            user=provider_user, role=Role.SCHOLARSHIP_PROVIDER, organisation=org, institution=None
        )
        OrganisationMembership.objects.get_or_create(
            organisation=org, user=provider_user, defaults={"is_admin": True}
        )

        scholarships = [
            {
                "title": "Horizon STEM Bursary",
                "fields_of_study": ["technology", "engineering", "science"],
                "interests": ["stem", "applications"],
                "amount_display": "R85,000 / year",
                "funding_amount": Decimal("85000"),
                "eligibility_summary": "Grade 11–12 · strong maths · household income under R350k",
            },
            {
                "title": "Data for Good Scholarship",
                "fields_of_study": ["technology", "science"],
                "interests": ["stem", "research"],
                "amount_display": "R60,000 / year",
                "funding_amount": Decimal("60000"),
                "eligibility_summary": "Strong maths/stats · interest in social-impact data work",
            },
            {
                "title": "Infrastructure Pathways Award",
                "fields_of_study": ["engineering", "science"],
                "interests": ["stem", "career-guidance"],
                "amount_display": "R70,000 / year",
                "funding_amount": Decimal("70000"),
                "eligibility_summary": "Civil, mechanical, or environmental engineering track",
            },
        ]
        deadline = timezone.now() + timedelta(days=120)
        translations = {
            "Horizon STEM Bursary": {
                "pt": {
                    "title": "Bolsa Horizon STEM",
                    "description": "Bolsa Horizon STEM — listagem verificada BrightFuture.",
                    "eligibility_summary": "10.º–12.º ano · forte em matemática · rendimento familiar abaixo de R350k",
                },
                "es": {
                    "title": "Beca Horizon STEM",
                    "description": "Beca Horizon STEM — listado verificado de BrightFuture.",
                    "eligibility_summary": "Grado 11–12 · matemáticas sólidas · ingreso familiar bajo R350k",
                },
                "fr": {
                    "title": "Bourse Horizon STEM",
                    "description": "Bourse Horizon STEM — annonce vérifiée BrightFuture.",
                    "eligibility_summary": "Niveau 11–12 · solides maths · revenu familial sous R350k",
                },
            },
            "Data for Good Scholarship": {
                "pt": {
                    "title": "Bolsa Data for Good",
                    "description": "Bolsa Data for Good — listagem verificada BrightFuture.",
                    "eligibility_summary": "Forte em matemática/estatística · interesse em impacto social",
                },
                "es": {
                    "title": "Beca Data for Good",
                    "description": "Beca Data for Good — listado verificado de BrightFuture.",
                    "eligibility_summary": "Fuertes matemáticas/estadística · interés en impacto social",
                },
                "fr": {
                    "title": "Bourse Data for Good",
                    "description": "Bourse Data for Good — annonce vérifiée BrightFuture.",
                    "eligibility_summary": "Maths/stats solides · intérêt pour l’impact social",
                },
            },
            "Infrastructure Pathways Award": {
                "pt": {
                    "title": "Prémio Infrastructure Pathways",
                    "description": "Prémio Infrastructure Pathways — listagem verificada BrightFuture.",
                    "eligibility_summary": "Percurso em engenharia civil, mecânica ou ambiental",
                },
                "es": {
                    "title": "Premio Infrastructure Pathways",
                    "description": "Premio Infrastructure Pathways — listado verificado de BrightFuture.",
                    "eligibility_summary": "Trayectoria en ingeniería civil, mecánica o ambiental",
                },
                "fr": {
                    "title": "Prix Infrastructure Pathways",
                    "description": "Prix Infrastructure Pathways — annonce vérifiée BrightFuture.",
                    "eligibility_summary": "Parcours génie civil, mécanique ou environnemental",
                },
            },
        }
        for item in scholarships:
            slug = slugify(item["title"])
            scholarship, _ = Scholarship.objects.update_or_create(
                slug=slug,
                defaults={
                    "organisation": org,
                    "title": item["title"],
                    "description": f"{item['title']} — verified BrightFuture listing.",
                    "country": "ZA",
                    "eligible_countries": ["ZA"],
                    "education_levels": ["grade_12", "undergraduate"],
                    "fields_of_study": item["fields_of_study"],
                    "interests": item["interests"],
                    "amount_display": item["amount_display"],
                    "funding_amount": item["funding_amount"],
                    "currency": "ZAR",
                    "funding_type": FundingType.PARTIAL,
                    "eligibility_summary": item["eligibility_summary"],
                    "deadline_at": deadline,
                    "status": ScholarshipStatus.PUBLISHED,
                    "featured": True,
                    "verified_at": timezone.now(),
                },
            )
            ScholarshipTranslation.objects.update_or_create(
                scholarship=scholarship,
                language="en",
                defaults={
                    "title": item["title"],
                    "description": f"{item['title']} — verified BrightFuture listing.",
                    "eligibility_summary": item["eligibility_summary"],
                    "is_human_reviewed": True,
                    "published": True,
                },
            )
            for lang, payload in translations.get(item["title"], {}).items():
                ScholarshipTranslation.objects.update_or_create(
                    scholarship=scholarship,
                    language=lang,
                    defaults={
                        **payload,
                        "is_human_reviewed": True,
                        "published": True,
                    },
                )

        self.stdout.write(self.style.SUCCESS("Release-1 seed complete."))
        self.stdout.write("admin@brightfuture.local / ChangeMeAdmin123!")
        self.stdout.write("learner@brightfuture.local / Learner123!")
        self.stdout.write("provider@brightfuture.local / Provider123!")
        
        # Ensure demo accounts remain usable after auth approval rollout
        User.objects.filter(
            email__in=[
                "admin@brightfuture.local",
                "learner@brightfuture.local",
                "provider@brightfuture.local",
                "thandiwe@brightfuture.local",
                "samuel@brightfuture.local",
                "neo@brightfuture.local",
            ]
        ).update(approval_status="approved", email_verified=True)

        self.stdout.write("mentor emails / Mentor123!")
