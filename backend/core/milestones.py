from django.utils import timezone

from .models import Milestone

DEFAULT_MILESTONES = [
    {
        "key": "ms1",
        "title": "Complete your learner profile",
        "description": "Share your fields, interests, and goal so matches stay relevant.",
        "category": Milestone.Category.PERSONAL,
        "sort_order": 1,
    },
    {
        "key": "ms2",
        "title": "Connect with a mentor",
        "description": "Request at least one mentor who fits your pathway.",
        "category": Milestone.Category.MENTOR,
        "sort_order": 2,
    },
    {
        "key": "ms3",
        "title": "Save three scholarships",
        "description": "Shortlist scholarships that match your fields and timeline.",
        "category": Milestone.Category.SCHOLARSHIP,
        "sort_order": 3,
    },
    {
        "key": "ms4",
        "title": "Start a scholarship application",
        "description": "Mark one scholarship as applied and draft your materials.",
        "category": Milestone.Category.APPLICATION,
        "sort_order": 4,
    },
    {
        "key": "ms5",
        "title": "Hold your first mentor session",
        "description": "Meet once and capture next steps from the conversation.",
        "category": Milestone.Category.MENTOR,
        "sort_order": 5,
    },
    {
        "key": "ms6",
        "title": "Submit one application",
        "description": "Finish and send a complete scholarship application.",
        "category": Milestone.Category.APPLICATION,
        "sort_order": 6,
    },
]


def ensure_milestones(learner) -> None:
    for item in DEFAULT_MILESTONES:
        Milestone.objects.get_or_create(
            learner=learner,
            key=item["key"],
            defaults={
                "title": item["title"],
                "description": item["description"],
                "category": item["category"],
                "sort_order": item["sort_order"],
            },
        )


def complete_milestone(learner, key: str) -> None:
    try:
        milestone = learner.milestones.get(key=key)
    except Milestone.DoesNotExist:
        return
    if not milestone.completed:
        milestone.completed = True
        milestone.completed_at = timezone.now()
        milestone.save(update_fields=["completed", "completed_at"])


def sync_auto_milestones(learner) -> None:
    if learner.onboarded:
        complete_milestone(learner, "ms1")
    if learner.mentor_connections.exists():
        complete_milestone(learner, "ms2")
    if learner.saved_scholarships.count() >= 3:
        complete_milestone(learner, "ms3")
    if learner.applied_scholarships.exists():
        complete_milestone(learner, "ms4")
