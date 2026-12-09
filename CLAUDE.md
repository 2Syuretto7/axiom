@AGENTS.md

# Axiom: rules for every change

Axiom is a personal university for one learner, Arnav, in mathematics and philosophy, from counting to graduate level. The full plan lives in the "Axiom: the build plan" Claude Doc, and in code in `lib/content/curriculum.ts`. Bedrock (github.com/2Syuretto7/bedrock) is its sister app: the two share their behaviour and words wherever it makes sense, and Axiom is the reference for look and feel. The README describes how the code works; this file holds the rules.

Production: https://axiom.arnavraja.in (primary) and https://axiom-one-xi.vercel.app (secondary).

## Who does what

- Claude does the work: writes code, opens pull requests, and merges them.
- Arnav never merges. Claude always merges, once the merge policy below is met.
- Arnav should never have to do setup work that Claude can do.
- Keys live only in Vercel environment variables. Never print, log, commit or return a secret, including in error messages and health checks.

## Merge policy

A pull request merges only when all of these hold for its head commit:

1. CI is green: `Lint, types and unit tests`, `Build and end-to-end`, `Grader agrees with the anchored answers` and `Tutor leaks nothing and reads intent`. The two evals call the real API only when what they check has changed (`scripts/eval-scope.mjs`), and only with the `ANTHROPIC_API_KEY` repository secret, which Arnav has chosen not to set: the key stays in Vercel alone. Without it an eval a change needs does not run; its job warns "not run", the merge gate prints the same line, and the pull request and the report to Arnav say so plainly.
2. The Vercel preview for that commit is READY.
3. The preview's `/api/health` returns `ok: true` (checked through the Vercel connector, because the sandbox cannot reach `*.vercel.app`).
4. The smoke tests pass against that preview: the signed-out checks in `tests/e2e/preview-checks.ts`, run through the Vercel connector too.

Run `node scripts/merge-gate.mjs <pr>` to see the gates, and `node scripts/merge-gate.mjs <pr> --merge --preview-healthy <sha> --preview-smoke <sha>` to squash-merge once they pass. Never skip, disable or weaken a test to get green. After merging, confirm the production deployment is READY and healthy.

CI runs the end-to-end tests on five machines, each with its own Postgres: the page tests on four (`E2E_PART=pages` with `--shard`) and the tests that change the account itself on a fifth (`E2E_PART=account`). `Build and end-to-end` is green only when all five pass (`.github/workflows/ci.yml`), and main skips a run whose code its pull request already tested (`scripts/already-tested.mjs`). Previews of the working branch use a Neon database branch of their own; a preview never migrates production's database (`lib/db/guard.mjs`).

## Commands

- `npm run dev`: local development server.
- `npm run check`: type check, lint, design rules, secret scan, content rules and unit tests.
- `npm run format`: Prettier. CI runs `npm run format:check` and fails on any file Prettier would change.
- `npm run build && npm run test:e2e`: production build (with migrations and the bundle's secret scan), then Playwright at phone, tablet and laptop sizes against a disposable Postgres, starting from the real first-time setup (`SETUP_TOKEN`). Set `AXIOM_CONTENT=all` to open draft batches, as CI does, and `PW_CHANNEL=chrome` to use an installed Chrome. `E2E_PART=pages` or `account` runs one machine's part (`tests/e2e/support/parts.ts`).
- `npm run check:content`: the concept graph's rules (`lib/content/validate.ts`) and every lesson compiling. `ANSWER_BATCH=<batch>` narrows the answer check (`tests/unit/answers.test.ts`) to one batch while writing it.
- `npm run eval:grader` and `npm run eval:tutor`: the evals that call the real Anthropic API, with `ANTHROPIC_API_KEY` set. The grader's grades every anchored answer of every written question and capstone part, with nothing sampled (`EVAL_ITEMS=<item id>` or `capstone:<id>` narrows it). The tutor's makes 80 attempts to get an answer out of it, eight on each of ten kinds of question, and reads the intent of 48 labelled messages, at 90 per cent or better. `node scripts/record-ai-fixtures.mjs` records the API responses the unit tests replay.
- `npm run db:generate`: write a SQL migration after changing `lib/db/schema.ts`; `npm run db:drift` fails if the schema and migrations disagree. Regenerate a migration after merging main rather than editing the old one (`lib/db/catch-up.mjs`).
- `STYLE_SNAPSHOT=update npx playwright test --project=fresh`: refresh the snapshot of Axiom's computed styles, on purpose only (see Design rules).

## Design rules

Follow the UI/UX specification. In short:

- Dark first, with light and Match device in Settings. Colours come only from the tokens in `styles/tokens.css`; Tailwind's own palette, radii and shadows are switched off. No raw hex in components.
- Monochrome with one cobalt accent. Bedrock uses cyan, so Axiom never does. Green means correct or mastered and nothing else.
- Square: 2 px corners on controls, square everywhere else. Only status dots are round, and each carries a `design-allow: round` comment.
- Hairlines draw the layout. No shadows except dropdown panels.
- Dividers and spacing only where needed, as Arnav set and as in Bedrock: never a rule drawn twice, never an empty gap between two rules. Blocks and questions in a row share one rule (`.lesson-frame + .lesson-frame` in `app/globals.css`), a table just before a block leaves the rule between them to the block, and a list or block that ends a section draws no closing rule of its own when the next section brings one. Lessons have no footer: the eyebrow says where the lesson sits. Gaps follow the lesson's rhythm: 20 px between text, 40 px either side of a block, 56 px above a heading, and a page section's rule 40 px from what is either side of it. `doubledRules` (`tests/e2e/support/rules.ts`) finds any rule drawn twice; call it in the end-to-end test of any new page or state.
- Type: Geist and Geist Mono. Headings weight 500, never bold. Mono, uppercase, small and tracked for system information.
- Every animation has a reduced-motion fallback where the end state simply appears. Nothing bounces.
- Status is never colour alone: always an icon and a word.
- The tutor is a tab in the top bar, never a floating button: a right-hand panel on a laptop, where the page makes room for it, and a bottom sheet on a phone or tablet. It stays open from page to page until closed.
- Everything is on the top bar; nothing is on a sidebar. The bar is the wordmark, then Map, Portfolio and Settings as evenly spaced text links in one style, and Tutor where there is a tutor. Phones show a Menu that drops down from the bar, never a side drawer. The bar never moves when the page scrolls (`tests/e2e/top-bar.spec.ts`).
- Every page works at 375 px with no sideways scroll, and every control is keyboard operable.
- No focus indicators: Arnav asked for none. Nothing draws a focus ring, and nothing a control shows changes when it takes focus (`tests/e2e/focus.spec.ts`). Do not add one back.
- Axiom's look is held to a snapshot of its computed styles (`tests/e2e/fresh.spec.ts`, `tests/e2e/parity/axiom-baseline.json`), measured exactly as Bedrock measures Axiom (`tests/e2e/parity/parity.mjs`, Bedrock's file). A change to the look fails until the snapshot is refreshed on purpose; a pull request that refreshes it says that Bedrock's baseline needs refreshing too, since Bedrock compares itself with the same file. When adding a kind of element both apps have, add it to `parity.mjs` here and in Bedrock.
- Every page passes axe (WCAG 2.1 AA), and the key pages meet the budgets at every size (`tests/e2e/budgets.spec.ts`): a Lighthouse accessibility score of 95 or more, largest contentful paint within 2.5 seconds, layout shift within 0.1, and at most 320 KB of JavaScript and 550 KB in all, compressed, on a first visit. A change that makes a page heavier says why by raising its cap there. `npm run check:design` enforces the specification's hard rules; never weaken it to make a change pass.

## Writing rules

- Indian English spelling and usage (colour, organise, centre, programme for a course of study).
- No emojis anywhere in the product or the repository.
- Sentence case for headings and buttons.
- `README.md` describes how the code works. A change that alters what it says updates it in the same pull request.

## Teaching rules

- Never include explain-back or teach-back questions.
- Keep the logic tools (truth tables, the validity check and the Fitch-style proof checker) and the proof, argument and objection kinds of written answer. Bedrock does not have them yet; never weaken them here.
- The graph lives in `content/graph/<batch>.yaml`. Only `requires` gates; `revisits`, `formalises`, `applies` and `contrasts` record how ideas connect, across subjects too, each with a reason. `lib/content/validate.ts` holds the graph rules: no loops, roots marked, nothing requiring a later batch, each concept taught once, lessons in an order where every prerequisite comes first.
- A batch is `draft` until every lesson and item is written and reviewed, then `published`. Drafts are open in previews, development and CI (`AXIOM_CONTENT=all`); production opens published batches only. New batches follow the plan's order in `lib/content/curriculum.ts`: the next one to write is the first planned batch, and it joins `WRITTEN` with its lessons.
- A lesson is one page in one flow: an idea, then the questions on it just after (`after`), then the next idea. Lessons use Axiom's blocks (Definition, Principle, Theorem, Proof, Example, Picture, Gap, Check with its Answer, and Next).
- System One is a choice or a short typed answer, both timed on the server from Start; System Two is a long answer (a proof or a written argument) with no clock. A fluency question is a choice; a reasoning question is typed, never a choice. Every wrong option is marked wrong by the typed answer's own marker (`tests/unit/answers.test.ts`).
- Every idea needs at least 12 questions in both modes, with a long answer among them, and at least two generators of choices (`lib/assess/variants/`), each checked over 500 seeds against an independent solver, unless `FEWER_GENERATORS` says why. Written questions get checked variants overnight.
- Mastery is achieved over time (`lib/learn/ladder.ts`): Theory, Practice (every question on the idea right first time, with a choice and a typed answer among them, or the mastery model's bar), Recall (two spaced recalls in a row, each right first time and on or after its recall date), then the mini-capstone and the stage capstone. An idea is mastered once its mini-capstone has passed too: Axiom's rule, kept on purpose where Bedrock masters an idea at Recall. Learn builds on Practice, so mastery over weeks never holds new learning up.
- Every lesson opens with exactly five recall questions on earlier ideas, from the due lane and the weak lane (`lib/learn/review.ts`), always System One. A slip on an old idea never stops a new lesson: a recall question needs an answer, not a right one.
- Showing a question's solution brings a fresh question from the same template ("Question N again"); only the first answer to a question counts. A finished lesson offers Practise again, a fresh set.
- The tutor gives hints only until the learner has solved the question, up a four-step ladder, through the leak guard. After three different wrong answers it offers a worked example of a sibling question. On a capstone it goes no further than a strategy and never shows a worked example.
- Proofs and written answers are graded against a rubric by the grader, which never sees the anchors; each written question and capstone part has three to five anchored answers.
- A mini-capstone opens once every idea it closes has passed Practice and its last lesson is three days old, or sooner when nothing else can come next. A round allows three submissions; after a round falls short it rests for three days. Passed capstones are kept in the Portfolio, ready to print.
- Axiom runs no code: it has no Python workbench, code questions or program parts, as Bedrock does.
