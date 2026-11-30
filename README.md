# BrightFuture

BrightFuture matches learners with mentors and scholarships and records progress.

This repo has two parts:

- **`backend/`** — Django + Django REST Framework API (SQLite for local use)
- **`mobile/`** — React Native (Expo) TypeScript app that talks to the API

## Quick start

### 1. Backend (Django)

```bash
cd backend
python3 -m pip install -r requirements.txt
python3 manage.py migrate
python3 manage.py seed_data
python3 manage.py runserver 8765
```

API base: `http://127.0.0.1:8765/api/`

Useful endpoints:

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/health/` | Health check |
| GET | `/api/meta/` | Fields, interests, grades |
| GET/PUT | `/api/learner/me/` | Learner profile (`X-Device-Id` header) |
| GET | `/api/dashboard/` | Ranked overview |
| GET | `/api/mentors/matches/` | Ranked mentors |
| POST/DELETE | `/api/mentors/<id>/connect/` | Connect / disconnect |
| GET | `/api/scholarships/matches/` | Ranked scholarships |
| POST/DELETE | `/api/scholarships/<id>/save/` | Save / unsave |
| POST | `/api/scholarships/<id>/apply/` | Start application |
| GET | `/api/progress/` | Milestones and activity |

Learners are keyed by the `X-Device-Id` header (created and stored on the device).

### 2. Mobile (React Native + TypeScript)

```bash
cd mobile
npm install
npx expo start
```

Then press `i` (iOS simulator), `a` (Android emulator), or `w` (web preview).

Optional API URL override:

```bash
EXPO_PUBLIC_API_URL=http://127.0.0.1:8765 npx expo start
```

Defaults:

- iOS / web → `http://127.0.0.1:8765`
- Android emulator → `http://10.0.2.2:8765`

### Web preview (Expo)

```bash
cd mobile
EXPO_PUBLIC_API_URL=http://127.0.0.1:8765 npm run web
```

## App flow

1. Open **BrightFuture** → **Get matched**
2. Save fields, interests, and a goal (stored via Django)
3. Browse ranked **Mentors** and **Scholarships**
4. Connect, save, and start applications
5. Track **Progress** milestones

Sample mentors and scholarships ship with `python3 manage.py seed_data`.
