# BrightFuture

BrightFuture matches learners with mentors and scholarships, then records progress so opportunities stop getting lost across scattered lists.

## What it does

1. **Learner profile** — fields of study, interests, and a yearly goal  
2. **Mentor matching** — ranked by shared fields and interests, with connect/disconnect  
3. **Scholarship matching** — ranked fits with deadlines, save lists, and application tracking  
4. **Progress** — milestones that update as you connect, save, and apply  

Sample mentor and scholarship data ships with the app. Your profile and progress are stored in the browser (`localStorage`) on this device.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3847](http://localhost:3847).

## Scripts

| Command        | Description                |
|----------------|----------------------------|
| `npm run dev`  | Dev server on port 3847    |
| `npm run build`| Production build           |
| `npm run start`| Serve production build     |
| `npm run lint` | ESLint                     |

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui.
