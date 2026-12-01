# BrightFuture — Architecture Blueprint

**Product:** BrightFuture — one platform for mentors, scholarships, AI guidance and progress.  
**Stack:** Django + DRF · Next.js · React Native (Expo) · PostgreSQL · Redis · Celery · AWS  

This document is the technical implementation blueprint for building BrightFuture from foundation to production. It is executable by phase; **Release 1** is the current implementation target.

---

## 1. System context

```text
┌─────────────┐   ┌─────────────┐   ┌──────────────────┐
│  Next.js    │   │ React Native│   │ Platform Admin   │
│  Web (SSR)  │   │ iOS/Android │   │ (web dashboard)  │
└──────┬──────┘   └──────┬──────┘   └────────┬─────────┘
       │                 │                    │
       └────────────┬────┴────────────────────┘
                    │ HTTPS / JWT
                    ▼
       ┌────────────────────────────┐
       │  Django REST API (/api/v1) │
       │  + Celery workers          │
       │  + Channels (realtime)     │
       └────────────┬───────────────┘
                    │
     ┌──────────────┼──────────────┐
     ▼              ▼              ▼
 PostgreSQL      Redis/S3      AI providers
 (RDS)        (ElastiCache)   (via backend)
```

**Source of truth:** Django + PostgreSQL. Web and mobile never hold business rules that contradict the API.

---

## 2. Repository layout

```text
brightfuture/
  backend/          # Django / DRF / Celery
  web/              # Next.js public site + role dashboards
  mobile/           # Expo React Native (learner / mentor / provider)
  infrastructure/   # Docker, Terraform/CDK, deploy
  docs/             # Architecture, API, runbooks
```

---

## 3. Backend application map

| App | Responsibility |
|-----|----------------|
| `accounts` | Custom user, roles, auth, verification |
| `learners` | Learner profiles, academic data, goals |
| `mentors` | Mentor profiles, availability, expertise |
| `institutions` | Schools/universities, memberships |
| `providers` | Scholarship organisations |
| `scholarships` | Listings, eligibility rules |
| `applications` | Applications, documents, reviews, status history |
| `mentorships` | Requests, active mentorships, sessions, goals |
| `matching` | Scholarship + mentor scoring services |
| `ai_mentoring` | AI chat, RAG, usage, safety |
| `messaging` | Conversations and messages |
| `scheduling` | Calendars, session booking |
| `progress` | Goals, activities, achievements |
| `notifications` | In-app, email, push fan-out |
| `documents` | Secure uploads (S3) |
| `content` | Articles, FAQs, resources |
| `support` | Tickets |
| `analytics` | Aggregates / reports |
| `audit_logs` | Immutable admin/security events |
| `platform_admin` | Settings, feature flags |

---

## 4. Role model (RBAC)

Roles (enum on membership / profile, not soft strings only):

1. `platform_super_admin`
2. `learner`
3. `mentor`
4. `scholarship_provider`
5. `institution_admin`
6. `parent_guardian`
7. `content_manager`
8. `scholarship_reviewer`
9. `support_agent`

**Rules**

- Organisation-scoped isolation for providers and institutions.
- Object-level permissions on applications, mentorships, documents.
- Minors: age-aware registration + guardian consent gates.
- Mentors/providers never see cross-org data.

---

## 5. Release plan

| Release | Focus | Status |
|---------|--------|--------|
| **R1** | Auth, roles, scholarships, applications, mentors, admin foundation | **In progress** |
| **R2** | AI mentoring, matching polish, progress, notifications | Planned |
| **R3** | Mobile parity, institution portals, analytics | Planned |
| **R4** | Group mentoring, partnerships, advanced AI | Planned |

See [development-roadmap.md](./development-roadmap.md) for ordered tasks.

---

## 6. Multi-country from day one

Every scholarship and profile carries:

- `country` / `eligible_countries`
- `currency`
- `timezone`
- locale-ready string fields (i18n later)

First launch may target one country; the schema must not require a rewrite to expand.

---

## 7. Security baselines

- Custom user + Argon2/PBKDF2 passwords
- JWT access + refresh with rotation/revocation
- Secrets via env / AWS Secrets Manager (never in git)
- Private S3 objects with short-lived signed URLs
- Rate limits on auth and AI endpoints
- Audit log on privileged actions
- POPIA-aware data handling for SA learners

---

## 8. Multilingual (core)

BrightFuture is multilingual from day one: **English, Português, Español, Français** across web, mobile, APIs, notifications and AI. See [multilingual.md](./multilingual.md).

## 9. Related docs

- [Multilingual architecture](./multilingual.md)
- [Database design](../database/schema.md)
- [API contracts (v1)](../api/v1-contracts.md)
- [Development roadmap](./development-roadmap.md)
- [Definition of done](./definition-of-done.md)
