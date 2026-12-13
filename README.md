# Axiom

A personal university for mathematics, from foundations to graduate level. The plan lives in the
Claude Doc "Axiom: plan for a personal mathematics university"; the curriculum is in
`lib/curriculum.ts`.

## Stack

Next.js (App Router) and TypeScript, hosted on Vercel. Neon Postgres will hold study records.

## Commands

| Command         | What it does                     |
| --------------- | -------------------------------- |
| `npm run dev`   | Local development server         |
| `npm run build` | Production build                 |
| `npm run lint`  | Lint                             |

## Pages

- `/`: every programme and course.
- `/courses/<code>`: a course's three textbooks, what it needs and what uses it.
- `/api/health`: returns `{ "ok": true }`.
