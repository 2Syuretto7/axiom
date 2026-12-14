# Axiom

A personal university for mathematics, from foundations to graduate level. The plan lives in the
Claude Doc "Axiom: plan for a personal mathematics university"; the curriculum is in
`lib/curriculum.ts`.

## Stack

Next.js (App Router) and TypeScript, hosted on Vercel. Neon Postgres will hold study records.

## Look and feel

The frontend follows the UI/UX specification: two themes, Dark (the default) and Light,
flipped by one button in the header and kept in this browser, near-black surfaces, hairline structure, Geist and Geist Mono, square controls
with 2 px corners, one cobalt accent in place of the specification's violet, and the "burn"
headline reveal with a reduced-motion fallback. Tokens are CSS custom properties at the top of
`app/globals.css`; components use the semantic tokens (`--bg`, `--text`, `--border`, `--link`),
never raw colours. Tables become stacked key and value rows below 1024 px. Text follows a good printed
textbook: titles, headings and displayed equations are centred; running text sits in a centred
column, justified and hyphenated, with indented paragraphs; tables and lists align as they would
in print.

## Commands

| Command         | What it does             |
| --------------- | ------------------------ |
| `npm run dev`   | Local development server |
| `npm run build` | Production build         |
| `npm run lint`  | Lint                     |

## Pages

- `/`: the title and a "My lesson" button that opens the lesson you are on (remembered in this browser).
- `/programmes`: a contents list of the six programmes and their courses.
- `/courses/<code>`: a course's textbooks (only those Arnav has provided, never others), what it needs and what uses it, and its units
  and lessons (from `lib/units.ts`).
- `/courses/<code>/<lesson>`: a lesson, written in Markdown in `content/lessons/<code>/<lesson>.md`
  with LaTeX mathematics (rendered by KaTeX at build time), blocks as `<div class="block definition">`
  and similar, and solutions in `<details>`. Put display formulas on their
  own lines with a blank line either side (a one-line `$$…$$` is turned into a display block). Keep `katex` at the same version as `rehype-katex`'s.
- `/signin`: sign-in, or the one-time sign-up while no account exists.
- `/api/health`: returns `{ "ok": true }`.

## Sign-in

Axiom is private. `proxy.ts` sends every request without a valid session cookie to `/signin`;
only that page, `/api/health`, icons, the manifest and built assets are open.

- **One account.** `axiom_account` in Neon holds at most one row (its key must be `true`), with a
  salted scrypt hash of the passphrase, never the passphrase. Sign-up needs a one-time setup code,
  stored only as a SHA-256 hash in `axiom_setup` and deleted when the account is made; after
  that, sign-up is closed.
- **Stays signed in.** A signed, HttpOnly cookie lasts 400 days (the browser maximum) and is
  renewed daily while in use, so each device stays signed in. The signing key is made at random
  by the app and kept in `axiom_secret`; deleting that row signs out every device.
- **Wrong tries.** Five wrong passphrases in a row pause sign-in for fifteen minutes.

## Lesson rules

- **Visualisations are always interactive.** Never a static picture. Place one with
  `<div data-viz="name" data-key="value"></div>` on its own line; `name` is a client component
  registered in `components/viz/index.tsx`, and each `data-` attribute arrives as a string prop.
  Every visualisation works from the keyboard, says what changed in an `aria-live` line, and keeps
  its motion behind `prefers-reduced-motion`.
- **Exercises are natural in number.** As many as the material asks for, neither padded nor cut.
- **Sizes are natural.** Courses, units and lessons are as long as their material.
- **Clear and simple.** Short sentences, plain words, one idea at a time. Cut anything that does
  not help the learner understand.
- **Slightly fun.** A light touch: a quick puzzle, a surprising fact, a small challenge in a
  visualisation. Never at the cost of clarity or rigour.
- **One voice, in Feynman's style.** Every lesson is written in Axiom's own consistent voice,
  independent of the voice of whatever textbook it follows: plain and conversational, curious,
  building from concrete cases to the idea, honest about what is hard or subtle, playful without
  losing rigour. It is an original voice in his manner; never quote or attribute words to him, and
  use no physics anecdotes or references unless the mathematics genuinely requires them.
  Definitions, theorems and proofs stay exact.
- **One continuous story.** Definitions, theorems and proofs, worked examples and common slips
  appear where the story needs them, under headings named for ideas ("Place value", "Why it
  always works"), never gathered into sections by type. Only Recall, Exercises, Solutions and
  Bridge stand apart.
- **A simple header.** Course, title, and lesson number with time.
- **Connections in prose.** A lesson's links to earlier and later work are written into its Recall
  and Bridge sections, as a textbook would, not listed. The page ends with the next lesson.
- No explain-it-back or teach-it-back exercises.
