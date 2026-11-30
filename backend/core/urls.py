from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.health, name="health"),
    path("meta/", views.meta, name="meta"),
    path("learner/me/", views.learner_me, name="learner-me"),
    path("learner/reset/", views.learner_reset, name="learner-reset"),
    path("dashboard/", views.dashboard, name="dashboard"),
    path("mentors/matches/", views.mentor_matches, name="mentor-matches"),
    path(
        "mentors/<int:mentor_id>/connect/",
        views.mentor_connect,
        name="mentor-connect",
    ),
    path(
        "scholarships/matches/",
        views.scholarship_matches,
        name="scholarship-matches",
    ),
    path(
        "scholarships/<int:scholarship_id>/save/",
        views.scholarship_save,
        name="scholarship-save",
    ),
    path(
        "scholarships/<int:scholarship_id>/apply/",
        views.scholarship_apply,
        name="scholarship-apply",
    ),
    path("progress/", views.progress, name="progress"),
    path(
        "milestones/<int:milestone_id>/toggle/",
        views.toggle_milestone,
        name="milestone-toggle",
    ),
]
