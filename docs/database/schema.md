# BrightFuture — Database Design (Release 1+)

PostgreSQL. UUIDs for public identifiers on domain entities. Soft-delete sparingly; prefer status enums.

## Entity relationship (core)

```text
User 1──1 UserProfile
User 1──* RoleAssignment (role, organisation?)
User 1──0..1 LearnerProfile
User 1──0..1 MentorProfile
User 1──0..1 GuardianProfile

Organisation 1──* ScholarshipProviderProfile
Organisation 1──* Scholarship
Organisation 1──* OrganisationMembership

Institution 1──* InstitutionMembership
Institution 1──* LearnerProfile (optional link)

Scholarship 1──* ScholarshipEligibilityRule
Scholarship 1──* ScholarshipDocumentRequirement
Scholarship 1──* ScholarshipApplication
ScholarshipApplication 1──* ApplicationDocument
ScholarshipApplication 1──* ApplicationStatusHistory
ScholarshipApplication 1──* ApplicationReview

MentorProfile 1──* MentorAvailability
LearnerProfile + MentorProfile ── MentorshipRequest ── Mentorship
Mentorship 1──* MentorshipGoal / MentorshipSession / SessionFeedback

User 1──* Notification
User 1──* AuditLog (actor)
PlatformSetting (key/value)
```

## Key tables (R1)

### accounts_user
- id (UUID PK), email (unique), password, is_active, is_staff, date_joined
- role_primary (enum) — convenience; authoritative grants in RoleAssignment
- email_verified_at, last_login_at
- country, timezone, locale

### accounts_roleassignment
- user_id, role, organisation_id nullable, institution_id nullable, created_at

### learners_learnerprofile
- user_id, display_name, date_of_birth, education_level, field_of_study
- nationality, residence_country, school_name, grade_or_year
- academic_summary, skills JSON, interests JSON, career_interests JSON
- profile_completeness (0–100), onboarding_completed_at

### mentors_mentorprofile
- user_id, headline, bio, qualifications JSON, expertise JSON
- languages JSON, years_experience, verification_status
- max_mentees, accepts_requests

### providers_organisation
- id, name, type, country, website, verification_status, created_by

### scholarships_scholarship
- organisation_id, title, slug, description
- country, eligible_countries JSON, education_levels JSON, fields_of_study JSON
- funding_amount, currency, funding_type (full/partial/other)
- opens_at, deadline_at, status (draft/published/archived)
- featured, verified_at

### applications_scholarshipapplication
- scholarship_id, learner_id, status, match_score_at_submit
- submitted_at, decision_at, unique(scholarship, learner) when rules require

### mentorships_mentorshiprequest / mentorship
- learner, mentor, message, status
- mentorship: started_at, status, goals summary

### matching scores
Computed in services; optional `MatchSnapshot` for audit (learner, target_type, target_id, score, reasons JSON, created_at).

## Indexes

- User.email
- Scholarship (status, deadline_at, country)
- Application (scholarship_id, status), (learner_id, status)
- MentorshipRequest (mentor_id, status)
- Notification (user_id, read_at)

## Migrations policy

Never delete or squash production migrations in place. Expand-contract for breaking changes.
