# BrightFuture — Multilingual Architecture (core requirement)

Supported locales (equal functionality; English is default, not a technical dependency):

| Code | Native name | BCP 47 |
|------|-------------|--------|
| `en` | English | en |
| `pt` | Português | pt |
| `es` | Español | es |
| `fr` | Français | fr |

## Surfaces

All four languages must work across web (`/en`, `/pt`, `/es`, `/fr`), mobile, dashboards, AI mentoring, emails, push, in-app notifications, reports and admin tools.

## Storage

- **User preference:** `User.preferred_language` (`en`|`pt`|`es`|`fr`), synced across devices via API.
- **Unauthenticated:** cookie / `localStorage` / AsyncStorage.
- **Static UI:** next-intl (web), i18next (mobile), Django gettext / message catalogs (backend).
- **Dynamic content:** `*Translation` tables (e.g. `ScholarshipTranslation`) — never overwrite the canonical record.
- **Fallback:** configured default (`en`); UI must indicate when a translation is missing (never silently invent official legal text).

## API

- `Accept-Language` and/or `?lang=` on read endpoints.
- `PATCH /api/v1/accounts/me/language/` to persist preference.
- Scholarship payloads include `locale`, `title`, `description`, … resolved for the requested language plus `translation_status`.
- `GET /api/v1/platform-admin/translations/completeness/` returns live percentages per module/language.

## AI

Respond in the learner’s message language by default; respect preferred language for system prompts. Do not alter verified scholarship facts when explaining them in another language.

## Acceptance

A learner can register in Portuguese, use the full product in PT, discover EN-sourced scholarships (with PT translation when present), receive PT notifications, switch to ES/EN/FR, and keep the same account — then repeat for all four languages.
