# BrightFuture — Development Roadmap (ordered)

Work top-to-bottom. Do not mark a phase complete until its exit criteria pass.

## Phase 0 — Spec lock (done when docs exist)

- [x] Product vision and roles documented
- [x] Monorepo layout agreed (`backend/`, `web/`, `mobile/`, `infrastructure/`, `docs/`)
- [x] Architecture blueprint
- [x] Database schema draft
- [x] API v1 contract draft

## Phase 1 — Foundation (Release 1 start)

### Backend

1. Custom `User` model + JWT auth (register, login, refresh, verify email, reset password)
2. Roles / permissions framework + organisation membership
3. Learner + mentor profile models
4. Provider + institution stubs
5. Scholarship CRUD + eligibility fields
6. Application workflow + status history
7. Mentorship request / accept / active link
8. Matching service (scholarships + mentors) with scores + reasons
9. Notifications model + email stub (console/SES later)
10. Platform admin settings + audit log
11. OpenAPI/Swagger
12. Pytest suite for auth, RBAC, scholarships, applications, mentorship

### Web (Next.js)

1. Design tokens + layout primitives
2. Public site: Home, About, How it works, Scholarships list/detail, Mentors list/detail, Become a mentor, For providers, FAQ, Contact, Legal
3. Auth pages: Login, Register (role-aware), Forgot password
4. Learner dashboard shell + profile/onboarding
5. Mentor dashboard shell
6. Provider dashboard shell (scholarship create/list, applications inbox)
7. Platform admin shell (users, scholarships, verification queue)

### Mobile

1. Align API client to `/api/v1`
2. Auth + learner flows parity for R1
3. Mentor request / connect
4. Scholarship browse / save / apply (draft→submit)

### Infrastructure

1. Docker Compose (Postgres, Redis, API, web) for local
2. `.env.example` files
3. Terraform skeleton (VPC, RDS, S3, ECS placeholders)

**Exit criteria:** Learner can register, complete profile, see matched scholarships/mentors, save/apply, request mentor; provider can publish scholarship and change application status; admin can list users and scholarships — all against PostgreSQL.

## Phase 2 — Intelligence & engagement

- AI mentoring service layer + RAG over scholarships/resources
- Smart scholarship alerts (Celery)
- Progress / goals / achievements
- Push + SES email templates
- Video provider integration (e.g. Daily/Zoom)

## Phase 3 — Institutions & mobile depth

- Institution portal
- Parent/guardian + consent
- Full store-ready mobile apps
- Analytics dashboards

## Phase 4 — Community & scale

- Group mentoring / webinars
- Partnerships
- Advanced AI roadmaps / portfolios
- Multi-language

## Parallel rules (every phase)

- Strict TypeScript (no `any`)
- No dead buttons
- No mock-only core flows in “done” modules
- Migrations only forward
- Security review on auth/docs/permissions before production
