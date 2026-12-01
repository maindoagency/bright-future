# BrightFuture API v1 — Contracts (Release 1)

Base path: `/api/v1/`  
Auth: `Authorization: Bearer <access_jwt>`  
Errors: `{ "detail": string, "code"?: string, "errors"?: Record<string, string[]> }`

## Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register/` | no | Register with role (`learner` \| `mentor` \| `provider`) |
| POST | `/auth/login/` | no | Email/password → access + refresh |
| POST | `/auth/refresh/` | no | Rotate refresh |
| POST | `/auth/logout/` | yes | Revoke refresh |
| POST | `/auth/verify-email/` | no | Token verify |
| POST | `/auth/password/forgot/` | no | Send reset |
| POST | `/auth/password/reset/` | no | Confirm reset |
| GET | `/auth/me/` | yes | Current user + roles + profile summary |
| GET | `/auth/languages/` | no | Supported languages (`en`, `pt`, `es`, `fr`) |
| PATCH | `/accounts/me/language/` | yes | Persist `preferred_language` |

## Learners

| Method | Path | Description |
|--------|------|-------------|
| GET/PATCH | `/learners/me/` | Own learner profile |
| POST | `/learners/me/onboarding/` | Complete onboarding payload |

## Mentors

| Method | Path | Description |
|--------|------|-------------|
| GET | `/mentors/` | Search/filter mentors |
| GET | `/mentors/{id}/` | Public mentor profile |
| GET/PATCH | `/mentors/me/` | Own mentor profile |
| GET | `/mentors/matches/` | Ranked mentors for current learner |

## Scholarships

| Method | Path | Description |
|--------|------|-------------|
| GET | `/scholarships/` | Public/authenticated discovery + filters |
| GET | `/scholarships/{id}/` | Detail + eligibility |
| GET | `/scholarships/matches/` | Ranked for current learner |
| POST | `/scholarships/{id}/save/` | Save |
| DELETE | `/scholarships/{id}/save/` | Unsave |

## Applications

| Method | Path | Description |
|--------|------|-------------|
| GET | `/applications/` | Own (learner) or org inbox (provider) |
| POST | `/applications/` | Start draft `{ scholarship_id }` |
| GET/PATCH | `/applications/{id}/` | Draft edit |
| POST | `/applications/{id}/submit/` | Submit |
| POST | `/applications/{id}/status/` | Provider/reviewer transition |
| POST | `/applications/{id}/documents/` | Upload metadata + S3 key |

## Mentorships

| Method | Path | Description |
|--------|------|-------------|
| POST | `/mentorships/requests/` | Learner → mentor |
| GET | `/mentorships/requests/` | Inbox / sent |
| POST | `/mentorships/requests/{id}/accept/` | Mentor |
| POST | `/mentorships/requests/{id}/reject/` | Mentor |
| GET | `/mentorships/` | Active mentorships |

## Providers

| Method | Path | Description |
|--------|------|-------------|
| POST | `/providers/organisations/` | Create org |
| GET/PATCH | `/providers/organisations/me/` | Own org |
| POST | `/providers/scholarships/` | Create draft |
| PATCH | `/providers/scholarships/{id}/` | Edit |
| POST | `/providers/scholarships/{id}/publish/` | Publish |

## Platform admin

| Method | Path | Description |
|--------|------|-------------|
| GET | `/platform-admin/dashboard/` | KPIs |
| GET | `/platform-admin/users/` | User list |
| POST | `/platform-admin/users/{id}/suspend/` | Suspend |
| GET | `/platform-admin/scholarships/` | Moderation queue |
| POST | `/platform-admin/verifications/{id}/approve/` | Approve |

## Localisation

- Pass `?lang=pt` (or `Accept-Language`) on scholarship reads to resolve `ScholarshipTranslation`.
- Responses include `locale`, `translation_status` (`translated` | `fallback` | `missing` | `canonical`), and `available_languages`.
- Admin: `GET /platform-admin/translations/completeness/` returns live module × language percentages.

## Matching payload shape

```json
{
  "id": "uuid",
  "score": 87,
  "reasons": ["Field of study matches Engineering", "Deadline within 60 days"],
  "missing_profile_fields": ["nationality"]
}
```

Scores are recommendations, never eligibility guarantees.
