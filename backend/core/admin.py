from django.contrib import admin

from .models import (
    AppliedScholarship,
    LearnerProfile,
    Mentor,
    MentorConnection,
    Milestone,
    SavedScholarship,
    Scholarship,
)


@admin.register(Mentor)
class MentorAdmin(admin.ModelAdmin):
    list_display = ("name", "title", "organization", "location")
    search_fields = ("name", "organization", "title")


@admin.register(Scholarship)
class ScholarshipAdmin(admin.ModelAdmin):
    list_display = ("name", "provider", "amount", "deadline", "difficulty")
    list_filter = ("difficulty",)
    search_fields = ("name", "provider")


@admin.register(LearnerProfile)
class LearnerProfileAdmin(admin.ModelAdmin):
    list_display = ("name", "device_id", "grade", "onboarded", "updated_at")
    search_fields = ("name", "device_id", "school")


admin.site.register(MentorConnection)
admin.site.register(SavedScholarship)
admin.site.register(AppliedScholarship)
admin.site.register(Milestone)
