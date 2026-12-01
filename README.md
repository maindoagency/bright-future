# BrightFuture

**One platform. More opportunities. Brighter futures.**

Production-oriented education platform: mentors, scholarships, applications, progress tracking and (roadmap) AI mentoring — shared Django API for web and mobile.

## Repository layout

| Path | App |
|------|-----|
| `backend/` | Django + DRF (`/api/v1`) |
| `web/` | Next.js public site + role dashboards |
| `mobile/` | Expo React Native (TypeScript) |
| `infrastructure/` | Docker Compose + Terraform skeleton |
| `docs/` | Architecture, DB schema, API contracts, roadmap |

## Quick start (local)

### 1. Backend

```bash
cd backend
python3 -m pip install -r requirements.txt
python3 manage.py migrate
python3 manage.py seed_r1
python3 manage.py runserver 8765
```

- API health: http://127.0.0.1:8765/api/v1/health/
- Swagger: http://127.0.0.1:8765/api/docs/

**Demo accounts (from `seed_r1`)**

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@brightfuture.local | ChangeMeAdmin123! |
| Learner | learner@brightfuture.local | Learner123! |
| Provider | provider@brightfuture.local | Provider123! |
| Mentors | thandiwe@… / neo@… / samuel@… | Mentor123! |

### 2. Web

```bash
cd web
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://127.0.0.1:8765
npm install
npm run dev -- --port 3851
```

### 3. Mobile

```bash
cd mobile
EXPO_PUBLIC_API_URL=http://127.0.0.1:8765 npx expo start
```

### Docker (API + Postgres + Redis)

```bash
docker compose -f infrastructure/docker/docker-compose.yml up --build
```

## Documentation

- [Architecture blueprint](docs/architecture/README.md)
- [Development roadmap](docs/architecture/development-roadmap.md)
- [Database schema](docs/database/schema.md)
- [API v1 contracts](docs/api/v1-contracts.md)

## Languages (core requirement)

BrightFuture is multilingual from day one — **English · Português · Español · Français** — with equal functionality.

- Web routes: `/en`, `/pt`, `/es`, `/fr` (next-intl; language switcher in nav)
- Mobile: i18next + device/detection + persisted preference
- API: `User.preferred_language`, `?lang=` / `Accept-Language`, `ScholarshipTranslation`, notification templates, admin completeness API
- Docs: [docs/architecture/multilingual.md](docs/architecture/multilingual.md)

## Release status

**Release 1 foundation is in progress:** auth, roles, scholarships, applications, mentorship requests, matching, admin KPIs, Next.js shell, mobile API v1 client, **four-language i18n foundation**, and **JobLift employment module foundation** (Coming Soon, early access, skills taxonomy, job listings API, matching engine, web/mobile entry).

```bash
# After seed_r1, seed JobLift demo data:
python3 manage.py seed_joblift
```

Feature flags (platform settings): `joblift_coming_soon` (default true), `joblift_enabled` (full marketplace).

Later releases: AI mentoring, full JobLift dashboards/interviews, AWS production, store builds — see the roadmap. Do not treat unfinished modules as production-complete.

Docs: [JobLift architecture](docs/architecture/joblift.md)
