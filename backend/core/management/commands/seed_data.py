from datetime import date

from django.core.management.base import BaseCommand

from core.models import Mentor, Scholarship

MENTORS = [
    {
        "name": "Thandiwe Nkosi",
        "title": "Software Engineer",
        "organization": "Cape Tech Labs",
        "fields": ["technology", "engineering"],
        "interests": ["stem", "career-guidance", "networking"],
        "bio": "Builds learning tools for underserved schools and mentors first-generation tech students through university applications.",
        "availability": "Wed evenings · 2 slots open",
        "sessions_completed": 48,
        "location": "Cape Town",
    },
    {
        "name": "Dr. Samuel Okeke",
        "title": "Clinical Researcher",
        "organization": "Johannesburg Health Institute",
        "fields": ["medicine", "science"],
        "interests": ["research", "applications", "study-skills"],
        "bio": "Guides aspiring doctors through entrance exams, research portfolios, and scholarship essays for health programmes.",
        "availability": "Sat mornings · 1 slot open",
        "sessions_completed": 62,
        "location": "Johannesburg",
    },
    {
        "name": "Lerato Molefe",
        "title": "Impact Founder",
        "organization": "Seed & Scale",
        "fields": ["business", "technology"],
        "interests": ["entrepreneurship", "leadership", "networking"],
        "bio": "Runs a youth venture studio and helps learners turn community problems into fundable project ideas.",
        "availability": "Thu afternoons · 3 slots open",
        "sessions_completed": 35,
        "location": "Pretoria",
    },
    {
        "name": "Amara Dlamini",
        "title": "Curriculum Designer",
        "organization": "Open Classroom SA",
        "fields": ["education", "arts"],
        "interests": ["study-skills", "career-guidance", "leadership"],
        "bio": "Designs after-school programmes and coaches learners who want to teach, facilitate, or build education ventures.",
        "availability": "Tue evenings · 2 slots open",
        "sessions_completed": 41,
        "location": "Durban",
    },
    {
        "name": "James van Wyk",
        "title": "Civil Engineer",
        "organization": "Horizon Infrastructure",
        "fields": ["engineering", "science"],
        "interests": ["stem", "applications", "career-guidance"],
        "bio": "Walks learners through engineering bursary applications and portfolio projects for civil and mechanical tracks.",
        "availability": "Mon lunchtimes · 1 slot open",
        "sessions_completed": 29,
        "location": "Gqeberha",
    },
    {
        "name": "Fatima Rahman",
        "title": "Human Rights Lawyer",
        "organization": "Equity Chambers",
        "fields": ["law", "education"],
        "interests": ["applications", "leadership", "networking"],
        "bio": "Mentors learners aiming for law school, with focus on personal statements, moot prep, and public-interest careers.",
        "availability": "Fri afternoons · 2 slots open",
        "sessions_completed": 53,
        "location": "Cape Town",
    },
    {
        "name": "Neo Petersen",
        "title": "Data Scientist",
        "organization": "Insight Analytics",
        "fields": ["technology", "science"],
        "interests": ["stem", "research", "study-skills"],
        "bio": "Helps learners build data portfolios, choose maths/stats pathways, and find STEM scholarships.",
        "availability": "Sun mornings · 2 slots open",
        "sessions_completed": 37,
        "location": "Remote",
    },
    {
        "name": "Zinhle Mabaso",
        "title": "Brand Strategist",
        "organization": "Studio North",
        "fields": ["arts", "business"],
        "interests": ["entrepreneurship", "networking", "applications"],
        "bio": "Coaches creatives on portfolios, brand scholarships, and turning design skills into paid opportunity.",
        "availability": "Wed mornings · 1 slot open",
        "sessions_completed": 22,
        "location": "Johannesburg",
    },
]

SCHOLARSHIPS = [
    {
        "name": "Horizon STEM Bursary",
        "provider": "Horizon Foundation",
        "amount": "R85,000 / year",
        "deadline": date(2027, 3, 15),
        "fields": ["technology", "engineering", "science"],
        "interests": ["stem", "applications"],
        "eligibility": "Grade 11–12 · strong maths · household income under R350k",
        "description": "Full tuition support plus mentorship for learners entering STEM degrees at South African universities.",
        "difficulty": "competitive",
    },
    {
        "name": "Healers Tomorrow Award",
        "provider": "National Health Trust",
        "amount": "R120,000 / year",
        "deadline": date(2027, 4, 1),
        "fields": ["medicine", "science"],
        "interests": ["research", "applications", "study-skills"],
        "eligibility": "Aspiring medicine or allied health · community service preferred",
        "description": "Covers tuition and living costs for learners committed to serving underserved clinics after graduation.",
        "difficulty": "highly-competitive",
    },
    {
        "name": "Young Founders Grant",
        "provider": "Seed & Scale Fund",
        "amount": "R40,000 + incubator seat",
        "deadline": date(2027, 2, 28),
        "fields": ["business", "technology"],
        "interests": ["entrepreneurship", "leadership"],
        "eligibility": "Learners with a working prototype or community pilot",
        "description": "Seed funding and a six-month incubator for learner-led ventures solving local problems.",
        "difficulty": "competitive",
    },
    {
        "name": "Classroom Leaders Fellowship",
        "provider": "Open Classroom SA",
        "amount": "R55,000 / year",
        "deadline": date(2027, 5, 10),
        "fields": ["education", "arts"],
        "interests": ["leadership", "career-guidance", "study-skills"],
        "eligibility": "Interest in teaching, facilitation, or education design",
        "description": "Supports future educators with tuition aid and placement in after-school mentoring programmes.",
        "difficulty": "open",
    },
    {
        "name": "Bridge to Law Scholarship",
        "provider": "Equity Chambers Trust",
        "amount": "R95,000 / year",
        "deadline": date(2027, 3, 30),
        "fields": ["law"],
        "interests": ["applications", "leadership", "networking"],
        "eligibility": "Grade 12 · demonstrated advocacy or debate experience",
        "description": "Funds LLB studies and pairs recipients with practising human-rights attorneys.",
        "difficulty": "competitive",
    },
    {
        "name": "Creative Futures Bursary",
        "provider": "Studio North Collective",
        "amount": "R45,000 / year",
        "deadline": date(2027, 4, 20),
        "fields": ["arts", "business"],
        "interests": ["entrepreneurship", "networking"],
        "eligibility": "Portfolio of design, film, music, or visual art work",
        "description": "Supports creative degrees and includes portfolio reviews with working creatives.",
        "difficulty": "open",
    },
    {
        "name": "Infrastructure Pathways Award",
        "provider": "Horizon Infrastructure",
        "amount": "R70,000 / year",
        "deadline": date(2027, 2, 15),
        "fields": ["engineering", "science"],
        "interests": ["stem", "career-guidance"],
        "eligibility": "Civil, mechanical, or environmental engineering track",
        "description": "Bursary plus paid vacation work for learners entering infrastructure-related degrees.",
        "difficulty": "competitive",
    },
    {
        "name": "Data for Good Scholarship",
        "provider": "Insight Analytics",
        "amount": "R60,000 / year",
        "deadline": date(2027, 5, 1),
        "fields": ["technology", "science"],
        "interests": ["stem", "research"],
        "eligibility": "Strong maths/stats · interest in social-impact data work",
        "description": "Funds data science and statistics degrees with mentorship on civic analytics projects.",
        "difficulty": "open",
    },
]


class Command(BaseCommand):
    help = "Seed mentors and scholarships for BrightFuture"

    def handle(self, *args, **options):
        Mentor.objects.all().delete()
        Scholarship.objects.all().delete()
        for item in MENTORS:
            Mentor.objects.create(**item)
        for item in SCHOLARSHIPS:
            Scholarship.objects.create(**item)
        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(MENTORS)} mentors and {len(SCHOLARSHIPS)} scholarships."
            )
        )
