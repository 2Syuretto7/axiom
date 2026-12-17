# Axiom

A personal university for mathematics, from foundations to graduate level. The plan lives in the
Claude Doc "Axiom: plan for a personal mathematics university"; the curriculum is in
`lib/curriculum.ts`.

## Stack

Next.js (App Router) and TypeScript, hosted on Vercel. Neon Postgres will hold study records.

## Look and feel

The frontend follows the Frontend UI/UX specification of 17 December 2026: a quiet, engineered
document, dark first, monochrome with one cyan accent (OKLCH hue 212), square, drawn with 1 px
hairlines, in Geist and Geist Mono. It is built with Tailwind CSS 4; the specification's token
layer is at the top of `app/globals.css`, and components use the semantic tokens (`bg-canvas`,
`text-ink-faint`, `border-hairline`), never raw colours. Lesson text is styled in `app/lesson.css`
and the visualisations' own pieces in `app/viz.css`.

- **Shell.** A fixed 56 px top bar: the wordmark (home) on the left, Programmes, Lesson and
  Settings on the right from 768 px, and a Menu that drops down below that. Signed-out pages show
  the wordmark alone.
- **Themes.** Dark (the default), Light or Match device, chosen in Settings and kept in this
  browser. An inline script applies the choice before first paint.
- **Lessons.** Set as a printed textbook, as before the new design: a centred 760 px column;
  the title, headings, displayed formulas, tables and visualisations centred; running text
  justified and hyphenated, with indented paragraphs. `lib/blocks.ts` turns each `<div class="block ...">` into
  a framed block whose run-in head becomes its mono label (EXAMPLE 2 · a median), each
  `<details>` into a SHOW ANSWER line, and each table into a scrolling wrapper.
- **Motion.** The headline burn, label roll, button wipe and menu drop run only without
  reduced motion.
- **Focus.** As the specification's owner chose, nothing shows keyboard focus.

## Commands

| Command         | What it does             |
| --------------- | ------------------------ |
| `npm run dev`   | Local development server |
| `npm run build` | Production build         |
| `npm run lint`  | Lint                     |

## Pages

- `/`: the title and a "My lesson" button that opens the lesson you are on (remembered in this browser).
- `/programmes`: the six programmes and their courses, with how much of each is written.
- `/courses/<code>`: a course's textbooks (only those Arnav has provided, never others), what it needs and what uses it, and its units
  and lessons (from `lib/units.ts`).
- `/courses/<code>/<lesson>`: a lesson, written in Markdown in `content/lessons/<code>/<lesson>.md`
  with LaTeX mathematics (rendered by KaTeX at build time), blocks as `<div class="block definition">`
  and similar, and solutions in `<details>`. Put display formulas on their
  own lines with a blank line either side (a one-line `$$…$$` is turned into a display block). Keep `katex` at the same version as `rehype-katex`'s.
- `/settings`: the theme, the place this device remembers, and sign-out.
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
- **Sources at the end.** An exercise taken from a textbook names its source at the end of the
  question, in brackets: "... find two more perfect numbers. (Velleman, Introduction, exercise 5)".
  Never at the start.
