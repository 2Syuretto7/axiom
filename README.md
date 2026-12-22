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

- **Shell.** A fixed 56 px top bar: the wordmark (home) on the left, Map and Settings on
  the right from 768 px, and a Menu that drops down below that. Signed-out pages show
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
| `npm test`      | Unit tests               |

## Pages

- `/`: the title, a "Learn" button and today's session in one line (see Study plan).
- `/learn`: where Learn goes. It opens the next step of today's session at once, or shows the day when it is done. There are no rest days: every day offers a session.
- `/map`: the Map, the six programmes and their courses, with how much of each is written.
- `/courses/<code>`: a course's textbooks (only those Arnav has provided, never others), what it needs and what uses it, and its units
  and lessons (from `lib/units.ts`).
- `/courses/<code>/<lesson>`: a lesson, written in Markdown in `content/lessons/<code>/<lesson>.md`
  with LaTeX mathematics (rendered by KaTeX at build time), blocks as `<div class="block definition">`
  and similar, and solutions in `<details>`. Put display formulas on their
  own lines with a blank line either side (a one-line `$$…$$` is turned into a display block). Keep `katex` at the same version as `rehype-katex`'s.
- `/courses/<code>/quiz/<unit>`: a unit's quiz (see Quizzes, exams and review).
- `/courses/<code>/exam`: a course's timed exam.
- `/review`: review of completed units: a timed fast round and an untimed slow round.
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

## Tutor

A chat beside each lesson, built from the Tutor specification of 17 December 2026. It gives hints
of whatever size the learner needs and never the answer or a solution: there is no Solution button,
and the tutor discusses a question openly only once the learner's own working reaches the answer.
Each exercise has an "Ask the tutor" icon, and so does each worked solution: from the exercise the
question is unsolved and the tutor gives hints only; from the worked solution it counts as solved
and the tutor discusses the solution freely (a separate conversation, question id `sol-N`). The server decides the mode, the largest hint and whether a draft is
shown; the model only writes.

- **Where it is.** "Tutor" in the top bar of a lesson page opens a 360 px column (from 1024 px)
  or an 85dvh bottom sheet. Each exercise of the lesson gets an "Ask the tutor" icon at the end of its text, which makes
  it the active question. "New question" starts a conversation about a question of the learner's
  own, typed or photographed.
- **Questions and keys.** A lesson's questions are the numbered items under "## Exercises"; their
  authored hints and worked solutions come from the `<details>` blocks under "## Solutions"
  (`lib/tutor/lesson.ts`). The tutor's copy of the lesson has every answer taken out. A question
  is solved privately once (Opus, high effort) to get its final answer; for a lesson exercise the
  lesson's own worked solution is the key.
- **The guard.** Every hint passes a code check for the answer and the worked solution, then a
  judge (Sonnet); one rewrite; then the question's own hint, the refusal or the lesson pointer.
  Prompts and fixed words are word for word in `lib/tutor/prompts.ts`.
- **Photos.** Up to six photos a message, shrunk in the browser, read and transcribed (Opus), and
  confirmed or fixed by the learner before any reply. Photos are kept in Postgres
  (`tutor_photos`), served only to the signed-in learner.
- **Set-up.** Needs `ANTHROPIC_API_KEY` in the environment (and `DATABASE_URL`, as for sign-in).
  Its tables are made on first use. Every model call is metered in `ai_usage`.
- **Tests.** `npm test` runs the unit tests, which replay recorded model responses.

## Quizzes, exams and review

Each unit ends with a quiz, and each course with an exam. They are written in Markdown beside the
lessons: `content/assessments/<course>/<unit>.md` is a unit's quiz and
`content/assessments/<course>/exam.md` the course's exam. The format is described at the top of
`lib/assess/parse.ts`: one `## <n> · <type>` heading per question, of type `choice`, `multi`,
`number`, `set`, `text` or `written` (exams only), with `- [x]` options or an `Answer:` line,
a `### Why` worked answer, and for written questions a `### Mark scheme`. `npm test` checks every
file: it parses, its formulas typeset, and each accepted answer is marked right.

- **Unit quizzes.** About ten fresh questions, not taken from the lessons, marked on the server as
  soon as they are handed in. Passing (the `pass` count in the front matter) completes the unit;
  the course page shows each unit's quiz and marks a passed unit Complete. They can be retaken.
- **Course exams.** Timed (`minutes`), set like a university paper. The browser gets the questions
  only when the clock starts and the solutions only after hand-in. Answers are saved as they are
  written; when time runs out the exam is closed with what was saved, even if the page was closed.
  Short answers are marked at once; written answers, typed or photographed, are marked by the
  examiner (Opus, high effort, `lib/assess/written.ts`) against the model solution and mark
  scheme, one request per answer. The pass mark is `pass` marks.
- **Review.** Each unit whose quiz has been sat is a topic in review, with two tracks spaced
  apart (1, 2, 4, 8, 16, 32, 64 days): fast and slow. `/review` holds a fast round and a slow
  round, built in `lib/review/`.
  - **Fast round (System One).** Up to ten short questions with one exact answer (a choice, a
    number, a formula or a word), each on a timer of 20 to 60 seconds. Each starts covered,
    showing only its unit and time; Start fetches the question from the server and starts the
    clock at once. When time runs out the answer locks and is marked as it stands; a question
    left running when the page closed counts as blank. All right moves the topic up a box; any
    miss brings it back tomorrow, and so does a quiz with a miss.
  - **Slow round (System Two).** One or two untimed problems, a proof or a calculation of several
    steps, worked with the tutor beside the lesson they were modelled on. The tutor checks the
    working as for a lesson exercise, gives hints only, and marks it solved once the working
    reaches the answer. Solved with at most a nudge moves the topic up a box; with a bigger hint
    it keeps its box; given up (the worked solution is then shown) brings it back tomorrow.
  - **Never a repeat.** Every review question is new, written by Opus and modelled on a real one:
    a quiz question for the fast round, a lesson exercise and its worked solution for the slow.
    A second, independent pass (Sonnet for fast, Opus for slow) solves each without seeing the
    answer. A fast question is shown only when code finds the two answers agree (numbers by
    value, formulas at random points by `lib/review/expr.ts`, with the writer's own arithmetic
    checked too); a slow problem only when the solve is confident and any short answer agrees.
    Each question is used once, and a unique index on its text keeps it from coming back.
  - **Buffer.** A few checked questions per topic are written ahead, after each visit to
    `/review`, so a timer never waits on a model.
- **Records.** In Neon: `assess_attempts`, `assess_answers` and `assess_photos`, and for review
  `review_topics`, `review_items` and `review_writing`, made on first use. A unit is complete once one of its quiz attempts passed.

## Study plan

Learn is automatic. `lib/plan/schedule.ts` decides each day's session from the study records, as a
pure function of the records and the date (India Standard Time), so a day's plan is stable;
`tests/plan.test.ts` walks a learner through every written lesson to check that it never stalls,
never opens a lesson before its needs, keeps four to six courses under way where the written lessons
allow, interleaves them, and varies the order. It also checks that each course's `needs` in
`lib/curriculum.ts` covers every course its lessons draw on.

- **Order.** A lesson is ready when the lesson before it in its unit is finished and every lesson
  in its front matter's `needs` is finished; a need in another unit also needs that unit complete
  (its quiz passed, or every lesson finished if it has no quiz). Keep `needs` accurate: it is the
  plan's prerequisite graph. Units go in any order the needs allow; after a unit, the plan prefers
  one that does not build on it, so separate strands of a course take turns.
- **Four to six courses.** A new course opens while fewer than four courses under way have work
  ready, and never while six are under way; the course with the longest chain of estimated minutes
  ahead opens first. Because the plan works lesson by lesson, a course opens as soon as its first
  lessons' needs are met and runs alongside the courses it draws on later (the course page says
  from which unit each need is first used). Sunday to Friday each take one piece of work from the
  open course that has waited longest, a wait counted up to twice for the course with the longest
  chain ahead; Saturday is stretch problems from a recent lesson. There are no rest days: you decide when to study. Due review
  always comes first. Learn lists the courses under way.
- **Gates.** A unit whose lessons are all finished asks for its quiz; a failed quiz is retaken two
  days later. Every eighth week is a review week: no new lessons, only review, stretch problems,
  quiz retakes and any course exam that is due.
- **One tap.** "Finished" at the end of a lesson records it (`plan_lessons`); the plan's start
  and a day's stretch problems are kept in `plan_state` and `plan_marks`. Made on first use.

## Lesson rules

- **Visualisations are always interactive.** Never a static picture. Place one with
  `<div data-viz="name" data-key="value"></div>` on its own line; `name` is a client component
  registered in `components/viz/index.tsx`, and each `data-` attribute arrives as a string prop.
  `tests/visualisations.test.ts` checks that every name used in a lesson is registered.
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
  and Bridge sections, as a textbook would, not listed. The page ends with the next lesson. A lesson
  or course number in the text (`L1.3.2.1`, `C2.4`) becomes a link by itself (`lib/references.ts`).
  `needs` names every earlier lesson the lesson relies on, `usedBy` is its exact reverse, and
  `npm test` checks both, along with every number named in the text (`tests/connections.test.ts`).
- No explain-it-back or teach-it-back exercises.
- **Sources at the end.** An exercise taken from a textbook names its source at the end of the
  question, in brackets: "... find two more perfect numbers. (Velleman, Introduction, exercise 5)".
  Never at the start.
