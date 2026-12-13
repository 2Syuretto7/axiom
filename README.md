# Axiom

A personal university for mathematics, from foundations to graduate level. The plan lives in the
Claude Doc "Axiom: plan for a personal mathematics university"; the curriculum is in
`lib/curriculum.ts`.

## Stack

Next.js (App Router) and TypeScript, hosted on Vercel. Neon Postgres will hold study records.

## Look and feel

The frontend follows the UI/UX specification: dark first (a Light/Dark switch in the header, kept
in this browser), near-black surfaces, hairline structure, Geist and Geist Mono, square controls
with 2 px corners, one cobalt accent in place of the specification's violet, and the "burn"
headline reveal with a reduced-motion fallback. Tokens are CSS custom properties at the top of
`app/globals.css`; components use the semantic tokens (`--bg`, `--text`, `--border`, `--link`),
never raw colours. Tables become stacked key and value rows below 1024 px.

## Commands

| Command         | What it does             |
| --------------- | ------------------------ |
| `npm run dev`   | Local development server |
| `npm run build` | Production build         |
| `npm run lint`  | Lint                     |

## Pages

- `/`: hero, the six programmes, and every course with its anchor textbook.
- `/courses/<code>`: a course's three textbooks, what it needs and what uses it, and its units
  and lessons (from `lib/units.ts`).
- `/courses/<code>/<lesson>`: a lesson, written in Markdown in `content/lessons/<code>/<lesson>.md`
  with LaTeX mathematics (rendered by KaTeX at build time), blocks as `<div class="block definition">`
  and similar, diagrams as inline SVG, and solutions in `<details>`. Put display formulas on their
  own lines with a blank line either side. Keep `katex` at the same version as `rehype-katex`'s.
- `/api/health`: returns `{ "ok": true }`.
