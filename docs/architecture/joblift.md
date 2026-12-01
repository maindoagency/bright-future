# JobLift — Employment Module Architecture

JobLift is an integrated BrightFuture module for skills-based employment and small-business recruitment.

## Integration rules

- Shared `accounts.User`, JWT auth, notifications, multilingual stack, platform admin, AWS.
- Dedicated Django apps under `backend/apps/` for employment domains.
- Feature flags: `joblift_coming_soon` (default true), `joblift_enabled` (full marketplace).

## Roles (additive)

| Code | Label |
|------|-------|
| `job_seeker` | Job Seeker |
| `employer` | Small Business / Employer |

Users may hold multiple roles via `RoleAssignment` (e.g. learner + job_seeker).

## Apps (foundation)

| App | Responsibility |
|-----|----------------|
| `skills` | Multilingual skill taxonomy |
| `businesses` | Employer organisations + membership + verification |
| `job_seekers` | Professional profiles, skills, experience |
| `jobs` | Listings, translations, saves, early-access waitlist |
| `job_applications` | Applications + status history |
| `candidate_matching` | Skills-based scoring services |
| `interviews` | Interview invitations (R1 stub models) |

## Matching

Score = weighted overlap of required/preferred skills + location/remote + employment type + experience signals. Explanations list matched/missing skills. Scores are recommendations only — never auto-reject.

## Launch UX

Coming Soon page + early-access registration + social share metadata until `joblift_enabled` is true.
