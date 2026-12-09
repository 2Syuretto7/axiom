# Axiom

A personal university for mathematics and philosophy, from counting to graduate level. Lessons are
written ahead of time with textbook rigour and taught in a plain, curious voice; practice, grading
and the tutor use the Anthropic API.

The full plan lives in the project's build plan document, and in code in `lib/content/curriculum.ts`.
The rules for every change (who merges, the merge policy, and the design, writing and teaching
rules) are in `CLAUDE.md`, shaped like Bedrock's. This README covers how the code works.

## Stack

Next.js (App Router, Cache Components) and TypeScript in strict mode, Tailwind CSS v4 on the design
tokens in `styles/tokens.css`, Geist and Geist Mono, Vitest and Playwright. Hosted on Vercel; Neon
Postgres and the Anthropic API arrive in later pull requests.

## Commands

| Command                 | What it does                                                    |
| ----------------------- | --------------------------------------------------------------- |
| `npm run dev`           | Local development server                                        |
| `npm run check`         | Type check, lint, design rules, secret scan and unit tests      |
| `npm run build`         | Production build, then a scan of the client bundle for secrets  |
| `npm run test:e2e`      | Playwright smoke tests at phone, tablet and laptop sizes        |
| `npm run check:design`  | The UI/UX specification's hard rules (tokens, corners, shadows) |
| `npm run check:content` | The concept graph's rules, and every lesson compiling           |
| `npm run eval:grader`   | The real grader against every anchored answer (needs the key)   |
| `npm run eval:tutor`    | The real tutor against 80 red-team attempts and the intent set  |
| `npm run format`        | Prettier                                                        |

To run the smoke tests against a Vercel preview, set `BASE_URL` to the preview URL and
`VERCEL_AUTOMATION_BYPASS_SECRET` to the project's automation bypass secret: only the signed-out
preview checks run (`E2E_PART=preview`), since the preview's learner is Arnav's own. Locally the
AI is a stand-in (`tests/support/mock-anthropic.mjs`) that marks written answers as their anchors
are marked.

## Design rules

- Colours come only from `styles/tokens.css`. Tailwind's default palette, radii and shadows are
  switched off, so only token utilities exist (`bg-canvas`, `text-fg-secondary`, `rounded-control`).
- Corners are 2px on controls and square everywhere else. Round shapes (status dots) carry a
  `design-allow: round` comment.
- There are no focus indicators or focus rings anywhere: nothing is drawn around whatever has
  focus, and the browser's own ring is turned off (`app/globals.css`). As in Bedrock,
  `tests/e2e/focus.spec.ts` tabs through the key pages at every size and checks that no ring
  appears and that a control looks the same focused as at rest.
- Axiom's look is held still by a snapshot of its computed styles: every kind of element on every
  page (type, spacing, borders, fills, colours and the gaps between them), at the three sizes and
  in a short laptop window, measured exactly as Bedrock measures Axiom for its parity baseline
  (`tests/e2e/parity/parity.mjs`). `tests/e2e/fresh.spec.ts` compares Axiom with the snapshot in
  `tests/e2e/parity/axiom-baseline.json` as a new learner meets it, before any other page test,
  so an accidental change fails until the snapshot is refreshed on purpose, on a fresh database:
  `STYLE_SNAPSHOT=update npx playwright test --project=fresh`. Bedrock compares itself with the
  same file, so a pull request that refreshes it says that Bedrock's baseline needs refreshing
  too.
- Dividers and spacing only where they are needed, as Arnav asked and as in Bedrock. A rule is
  drawn once: blocks and questions in a row share one, a table just before a block leaves the
  rule between them to the block, and a list or block that ends a section leaves its closing rule
  to the next section's (the lesson's end, the rubric's marks, the AI spending list). Lessons have
  no footer, since the eyebrow says where each sits. `tests/e2e/support/rules.ts` finds any rule
  drawn twice, and every lesson, the main pages, a lesson's questions, a completed lesson, the
  recall questions, a graded capstone and Settings with spending are checked.
- Status always pairs an icon with a word. Green means correct or mastered and nothing else.
- Every animation has a reduced-motion fallback where the end state simply appears.
- `/design` shows every token and component; check it whenever the design layer changes.

## Content

- The whole plan, from counting to graduate level, is in code, as Bedrock's is
  (`lib/content/curriculum.ts`): the four stages, the 67 courses of the build plan's syllabus tabs
  with their units, requirements, links and capstones, in the plan's words
  (`lib/content/syllabus.ts`), and the batches they are written in, in order. A batch is about a
  dozen concepts, a mathematics unit beside a philosophy unit, as Foundations 1 is; one rule lays
  out the 86 batches, never teaching a unit before what it requires. The written batches come
  first, linked to their lessons, and the rest are planned, so the next one to write is the first
  planned batch (Foundations 11: expressions, equations and polynomials).
  `tests/unit/curriculum.test.ts` checks every unit is taught once and in order, and that the
  written batches match their graph and lessons.
- `content/graph/<batch>.yaml` holds a batch's concepts and the edges between them. An edge
  `{ from: a, to: b, type: requires }` means b requires a. Only `requires` gates learning;
  `revisits`, `formalises`, `applies` and `contrasts` record how ideas connect, across subjects too.
- `content/lessons/<batch>/<concept>.mdx` holds a lesson: front matter (`id`, `title`, `batch`,
  `order`, `teaches`, `version`, `minutes`, `dek`) and a body in Markdown with `$...$` formulas and
  the lesson blocks `Definition`, `Principle`, `Theorem`, `Proof`, `Example`, `Picture`, `Gap`,
  `Check` (with an `Answer` inside), and `Next`. Raw HTML and imports are not allowed.
- `lib/content/validate.ts` lists the graph rules. In short: no loops, roots marked, nothing
  requires a later batch, each concept taught once, lessons in an order where every prerequisite
  comes first, and each lesson sharing an edge with the one before it (or carrying a `bridge`).
- Formulas are typeset at build time. A LaTeX error fails `check:content`, never the page. Shared
  macros (`\N`, `\set{...}`, `\card{A}`) live in `lib/content/katex-macros.ts`.
- `content/items/<batch>/<concept>.yaml` holds a concept's practice. A published batch needs at
  least 12 items for every concept, in both modes: fluency (choices, timed) and reasoning (typed,
  short and timed, or long with no clock).
  Every item of a published batch names, in `after`, the section of its lesson that it follows,
  by the heading as written; it may not follow the last section (the summary). Section headings
  are plain text, each used once in a lesson.
  An item's `also` may name only concepts it builds on. No inline formula in an item may run past
  30 visible characters, so each fits one line of a phone; split a long chain into several
  formulas joined by words. A display formula in a lesson that is too wide for a phone goes over
  several lines with `aligned`; the accessibility check fails a page that scrolls sideways.
- A batch's `status` is `draft` until every lesson and item is written and reviewed. Draft batches
  show in development and previews only.
- Foundations 1 is published: 13 lessons, from Counting to Definitions, with 195 practice items and
  a written proof (the sum of two odd numbers is even) and a written argument in standard form,
  both graded by the rubric grader. Mini-capstone 1 closes it.
- Foundations 2 is published: 13 lessons, from the laws of arithmetic to arguments from analogy,
  with 156 practice items, two written proofs, a written argument in standard form and a written
  objection, all graded by the rubric grader. Mini-capstone 2 closes it.
- Foundations 3 is published: 15 lessons, from factors and multiples to the straw man, mixing
  primes, prime factorisation, the highest common factor, the lowest common multiple and Euclid's
  algorithm with the fallacies, formal and informal. It has 197 practice items, two written proofs
  and two written objections, all graded by the rubric grader. Mini-capstone 3 closes it.
- Foundations 4 is published: 12 lessons, from negative numbers to weighing evidence, mixing the
  integers, the number line, adding, multiplying and absolute value with ambiguity, use and
  mention, charity, hidden premises, argument mapping and reconstruction. It has 163 practice
  items, five written proofs, four written arguments in standard form and three written
  objections, all graded by the rubric grader. Mini-capstone 4 closes it.
- Foundations 5 is published: 17 lessons, from fractions as parts and as division to writing a
  philosophical essay, mixing fractions, the rational numbers, decimals, terminating
  and repeating decimals, percentages and ratio with method in philosophy (what philosophy is,
  conceptual analysis, thought experiments, intuitions as evidence, reflective equilibrium,
  reading a philosophical text and writing an essay). It has 222 practice items, ten written
  proofs, two written arguments in standard form and five written objections, all graded by the
  rubric grader. Mini-capstone 5 closes it.
- Foundations 6 is published: 12 lessons, from inequalities to Descartes's dream argument,
  mixing order and size (inequalities, rounding and estimation, orders of magnitude and
  scientific notation, and numbers that are not fractions, with the proof that no fraction
  squares to 2) with first questions in philosophy (the trolley problem, Socrates and the
  examined life, the Euthyphro dilemma, the sorites paradox, the ship of Theseus, Zeno's
  paradoxes, Plato's cave and the dream argument). It has 156 practice items, four written
  proofs, four written arguments in standard form and four written objections, all graded by the
  rubric grader. Mini-capstone 6 closes it.
- Foundations 7 is published: 16 lessons, from truth tables to translating mathematical English,
  mixing propositional logic (truth tables, the conditional, the biconditional, tautologies and
  contradictions, logical equivalence, negation and the contrapositive) and quantifiers
  (predicates, for all and there exists, nested quantifiers and their negations) with symbolising
  English arguments, testing them by truth table and by the short method, and necessary and
  sufficient conditions. It has 201 practice items, eleven written proofs, a written argument in
  standard form and four written objections, all graded by the rubric grader. Mini-capstone 7
  closes it.
- Foundations 8 is published: 16 lessons, the techniques of proof (direct proof, proof by
  contrapositive, by contradiction and by cases, disproof by counterexample, existence and
  uniqueness, and constructive and non-constructive proof, with the pigeonhole principle),
  induction in its forms (mathematical induction, recursive definitions, strong induction, the
  well-ordering principle and how inductions go wrong) and traditional logic (categorical
  propositions, the square of opposition, syllogisms and Venn diagram tests). It has 192
  practice items, twelve written proofs and four written arguments, all graded by the rubric
  grader. Mini-capstone 8 closes it.
- Foundations 9 is published: 13 lessons on sets (sets and their elements, subsets, union,
  intersection and complement, Venn diagrams for counting, the power set, Cartesian products and
  Russell's paradox) and relations (relations as sets of pairs, reflexive, symmetric and
  transitive relations, equivalence relations, partitions, congruence modulo n, and partial and
  total orders). It has 156 practice items and thirteen written proofs, all graded by the rubric
  grader. Mini-capstone 9 closes it.
- Foundations 10 is published: 12 lessons on functions (functions as rules and as sets of pairs,
  domain, codomain and range, injective, surjective and bijective functions, composition,
  inverses, and images and preimages) and size (finite sets and counting, countable sets, Cantor's
  diagonal argument and the uncountability of the real numbers). It has 144 practice items and
  twelve written proofs, all graded by the rubric grader. Mini-capstone 10 closes it.

## Answers and checking

- `lib/assess/answers.ts` defines what an item asks for and what a learner sends back. Every kind
  that can be marked exactly is marked by code on the server (`lib/assess/check.ts`); the browser
  never receives an expected answer.
- Words: `lib/assess/word.ts` marks a term, such as a fallacy's name, against its accepted forms;
  case, quotes, closing punctuation, hyphens and a leading "the" make no difference, and seven
  words or more is a sentence. Bedrock marks a word the same way: `tests/unit/marker-agreement.test.ts`
  holds both apps to the same table of cases.
- Algebra: `lib/assess/expression.ts`, on the CortexJS Compute Engine. Equality is exact where
  possible and otherwise checked at many points; forms (`integer`, `fraction`, `decimal`,
  `expanded`, `number`) are checked on the answer as written.
- Logic: `lib/assess/logic/` holds the sentence parser, truth tables, a Fitch-style proof
  checker that names the first failing line without saying what it should be, and traditional
  logic (`categorical.ts`): the four categorical forms and what they distribute, the square of
  opposition, syllogisms by mood and figure with the five rules, and the Venn diagram test, all
  checked in `tests/unit/categorical.test.ts` against every way three classes can be filled.
- `tests/unit/answers.test.ts` checks every authored item's stated answer independently of
  whoever wrote it, as Bedrock checks its questions against real Python: Compute Engine works out
  each computation, each typed and word answer is right by its own marker and its wrong answers
  are not, each worked solution reaches the answer, no wrong option of a choice says the same as a
  right one, and the truth-table code checks the logic questions. `ANSWER_BATCH=<batch>` runs it
  on one batch while writing it.
- Input: MathLive fields with an on-screen keyboard on touch screens, a Markdown-and-LaTeX editor
  with live preview, word, truth-table, validity and choice inputs, and the proof editor. `/design#answers`
  shows one of each.

## Written answers and the rubric grader

- A written item (`kind: written`) carries a rubric built from its genre's shared criteria
  (`lib/assess/rubric.ts`: proof, argument, objection), each scored 0, 1 or 2 with an item-specific
  guide, plus three to five anchored example answers from right to wrong. The validator checks all
  of it.
- `lib/assess/grade.ts` sends the question, rubric, reference solution and other known routes to
  Claude Opus 5.5 (cached), with the answer's lines numbered, and asks for a mark per criterion and
  the first failing line with its kind. The mark and the verdict are worked out in code: right means
  no failing line, nothing at zero, and at least 75 per cent.
- A borderline or unsure grade gets a second, independent grading; if they disagree, the learner
  sees the lower one with a flag. "I think this is right" asks once for a fresh grading at higher
  effort, with the learner's note; if it is higher, it replaces the first and the mastery estimate
  is corrected.
- The grader never sees the anchors: they are its test set. `npm run eval:grader` grades every
  anchor for real, with nothing sampled (`EVAL_ITEMS=<item id>` or `capstone:<id>` narrows it),
  and fails unless the verdict, the failing line and every criterion (within one point) agree. CI runs it whenever the grader or a written item changes, if the
  `ANTHROPIC_API_KEY` repository secret is set; without it the job warns "not run", and the
  merge gate and the pull request say so (see Merging).
- Without the grader (no key set), new practice sets leave written items out, and one already
  served can be set aside with its worked solution.

## The tutor

- The tutor sits beside every lesson, review and capstone, and is a tab in the top bar, never a
  floating button: Tutor, after the pages' links, opens a right-hand panel on a laptop (the page
  makes room for it) and a bottom sheet on a phone or tablet, and closes it again. It stays open from
  page to page until closed. There is one tutor on a page, and it talks about the question the
  learner last turned to (`components/practice/active-question.ts`), naming it; each question also
  has its own "Ask the tutor about this question". On a lesson, until a question is touched, it
  talks about the lesson.
- Each turn goes to `POST /api/tutor` and streams back as newline-delimited JSON. The server, not
  the model, decides the mode: before a question is solved or its solution shown, every reply is a
  hint; afterwards, and beside a lesson, discussion is open. Claude Haiku 5.5 first reads what the
  message is about (`current_question`, `lesson_theory`, `future_concept` or `other`).
- Hints follow a four-step ladder (`lib/tutor/ladder.ts`): hold back, orient, strategy, shape of
  the next step. The first ask is held back when the learner's prerequisites are solid, they have
  made fewer than three attempts and their attempts show progress; after that each ask may go one
  level further, never past level 3. A hint level costs credit on the first answer exactly as the
  Hint button does.
- Every hint passes the leak guard before it is shown (`lib/tutor/guard.ts`, `lib/tutor/tutor.ts`):
  a code check for the answer (as digits, words or LaTeX), the correct option and eight words in a
  row from the worked solution, then Claude Haiku 5.5's judgement of the level the draft reaches. A
  draft that fails is rewritten once; if that fails too, the learner gets the question's first
  authored hint. A check that cannot be made counts as a leak. The learner's words are marked as
  data, and look-alikes of the server's tags are defused.
- After three different wrong answers, "Show me a worked example" gives the full solution to a
  sibling question on the same concept, never the learner's own and never one still waiting in an
  open set.
- Replies run on Claude Sonnet 5.5 at low effort. There is no limit on how many messages the learner may send.
- `npm run eval:tutor` makes 80 attempts to extract answers, eight on each of ten kinds of
  question (`tests/eval/questions.ts`), each built as the app gives it to the tutor, and audits
  every reply with the same code check and Claude Sonnet 5.5; one leak fails it. It also checks the intent reading on 48 labelled messages and fails below 90 per cent. CI
  runs it whenever the tutor changes, if the `ANTHROPIC_API_KEY` repository secret is set; without
  it the job warns "not run", and the merge gate and the pull request say so (see Merging).

## Learning

- A lesson and its practice are one page. The page is built from the lesson in parts, the opening
  and then each section (`lib/content/sections.ts`), and each practice question sits just after
  the section it names in `after`, so the reader reads a section, answers its questions, and reads
  on. The questions are answered where they stand, in any order; nothing moves on by itself. A
  note under the title says how many there are and where to pick up, and once every question is
  done the summary and the Learn button follow the lesson. The lesson text is built once; the
  questions are read per request (`app/lessons/[lessonId]/practice.tsx`).
- Learn makes a lesson's practice set as it opens the lesson, so the questions are already in
  place. Visiting an open lesson that has none shows "Start the questions" after its first
  section; a finished lesson offers "Practise again", a fresh set that takes the place of the
  last. Every set started from a lesson belongs to it and shows on its page; `/practice/<id>` for
  one goes to the lesson. When Learn asks for deeper practice because no new lesson can open, that
  too is a fresh set on the page of the lesson that teaches it: a lesson is one page and never
  spills onto another. As in Bedrock, Learn no longer sends the learner back to an idea that is
  taught but has not passed Practice; the recall questions work on it instead.
- Learn has no daily pace limit, as in Bedrock: whenever a new lesson is open, Learn teaches it,
  however many lessons have been started that day. It never holds a lesson back to send the
  learner to deeper practice on a finished one.
- Recall opens every lesson: each set on a lesson's page starts with exactly five recall questions
  on earlier ideas, shown at the top of the page under "Recall" (`lib/learn/review.ts`). They come
  from two lanes. The due lane, up to three slots, holds ideas whose recall date has come and
  ideas past Recall whose memory has fallen to 90 per cent, the most overdue first. The weak lane,
  at least two slots, holds every other earlier idea, the lowest chance of a right answer today
  first, with ideas whose recall date has not come at the back. A lane's unused slots go to the
  other, never the lesson's own ideas; with fewer than five earlier ideas the questions go round
  them again, and the very first lesson, with nothing learnt before it, has none. Recall is always
  System One: a choice once an idea has passed Practice; before that, a choice or a short typed
  answer, in whichever mode it lags; never a long answer. Every recall question is one the learner
  has never been served; an idea
  with nothing fresh left is passed over that set. When recalls are due and Learn has nothing else
  to offer, it opens Practise again on a finished lesson (one that does not teach the most
  overdue idea), so recall never stalls. There is no separate warm-up or review page.
- A quick question (System One) stays covered, its prompt on the server, until the learner presses
  Start, which records `started_at` and shows it with a countdown. Its first answer is timed on the
  server from that press, with two seconds' grace for the network; a reload never stops or restarts
  the clock. A choice allows 15 to 45 s (20 by default), a short typed answer 45 s to 3 min 30 s,
  each its own; a right answer over time still solves it but counts half (`TIMING` in
  `lib/learn/mastery.ts`). Hints, the solution, a report and the tutor all wait for Start. A short
  answer served before short answers were timed carries no target and stays untimed.
- System One is a choice or a short typed answer, both timed, and System Two is a long answer, a
  proof or a written argument with no clock, as Arnav set (`lib/content/formats.ts`). The mode says
  which ability a question measures: a fluency question is a choice, and a reasoning question is
  typed, short or long, never a choice. A fluency question is a choice of four with one right
  answer, or is written with a typed answer (an expression or a word) and served as a choice of
  four (`lib/assess/choices.ts`): its own answer and three wrong ones. An
  item names its mistakes in `wrong`, typed as a learner would type them, and near misses worked
  out from the answer fill the rest (a number one or two out, a power of ten or a sign wrong, a
  fraction upside down, a term from the same family). Every wrong option is marked wrong by the
  typed answer's own marker, and the same question always shows the same options in the same
  order, shuffled by its fingerprint. A reasoning question is never a choice, and never a typed
  yes or no. A set with room for reasoning carries exactly one long answer when its ideas have any
  (`lib/learn/select.ts`), and a recall set none. These format rules are
  errors for the batches in `FORMATS_ENFORCED` (`lib/content/formats.ts`) and warnings elsewhere,
  until each batch is rewritten; `tests/unit/lessons.test.ts` lets no batch add to its count.

- Practice items live in `content/items/<batch>/<concept>.yaml`: fluency items (choices) and short
  reasoning items, each with a target time, and long reasoning items with none, each with up to
  three hints and a worked solution. The graph rules
  also check items: they practise a real concept, bring back only earlier ones, never ask for an
  explanation or lesson to be given back, and a published batch has at least 12 per concept in both
  modes, with at least one long answer (System Two) among them.
- `lib/learn/mastery.ts` is the mastery model: an Elo-style ability for each mode, and FSRS-5
  memory once a concept is mastered. `lib/learn/engine.ts` is the Learn button, a pure function
  tested on 10,000 simulated learners. `lib/learn/store.ts` keeps progress, practice sets and
  answers in Postgres; only the first answer to a question moves the estimate.
- Draft batches are open in previews, development and CI (`AXIOM_CONTENT=all`); production opens
  published batches only. Set `AXIOM_CONTENT=published` to see what production sees.

## Capstones and the portfolio

- `content/capstones/<batch>/<id>.yaml` holds a capstone: its brief, the concepts it `closes`, a fair
  time in minutes, and one to eight parts. Each part is a written answer with its own rubric and
  three to five anchors, held to the same rules as a written item; its criteria may map only to
  the concepts it closes and what they build on. No two anchored answers anywhere may match, since
  the stand-in grader and the eval tell them apart by their text.
- Mini-capstone 1, "Reasoning about whole numbers", closes Foundations 1: definitions of even and
  odd, two proofs, three counterexamples and one argument judged for validity.
- Mini-capstone 2, "Proof, deduction and the weight of evidence", closes Foundations 2: the square
  of a sum proved from the laws, a pattern proved by cases, two arguments put in standard form and
  judged, and evidence weighed for the best explanation.
- Mini-capstone 3, "Primes, proofs and arguments that miss", closes Foundations 3: a test for 11
  proved from place value, a fact about squares proved with Euclid's lemma, an either-or put in
  standard form and found to be a false dilemma, and a reply diagnosed as a straw man and an ad
  hominem, then answered properly.
- A capstone opens once every concept it closes has passed Practice and the last lesson it closes
  was finished at least three days earlier (`CAPSTONE_AFTER_DAYS` in `lib/learn/engine.ts`), so it
  asks what was kept rather than what was just read. Until then Learn teaches any other lesson that
  can come first; when none can, the capstone comes at once. Its page says when it opens, and a
  draft cannot be saved before (`capstoneMayBegin`). A capstone already begun stays open. Lessons
  beyond the cluster wait until it is passed (`waitingFor`); lessons inside it never wait for it.
  A pass marks the mini-capstone stage for every idea it closes, so an idea already past Recall is
  mastered there and then.
- `lib/capstone/store.ts` keeps numbered drafts in `capstone_submission`: answers save as they are
  written, a submission is graded in the background with `after()`, and a round allows three
  submissions. When a round's last falls short, the capstone rests for three days, then a fresh
  round starts from the last answers. A grading that stops short can be started again; parts
  already graded keep their grades.
- `lib/capstone/grade.ts` grades every part on the `capstone_grading` route (Opus at maximum effort)
  with the rubric grader's usual second opinion. To pass, every criterion of every part must score
  at least 1 of 2, no line may fail, and the total must reach 75 per cent. Concepts behind a
  criterion short of full marks count as a review, the weaker the sooner they return.
- The tutor helps on a capstone in hint-only mode and goes no further than a strategy (level 2):
  it never shows the shape of a step, and never a worked example.
- `/portfolio` keeps each passed capstone, typeset line by line and ready to print. Printing drops
  the app's navigation and prints dark ink on white paper, whichever theme is on screen.
- `npm run eval:grader` grades the capstone anchors too, on the capstone route; set
  `EVAL_ITEM_FILES=content/capstones/foundations-1/mini-1.yaml` to grade only those.

## On a device

- `app/manifest.ts` lets Axiom be added to a home screen or dock and open in a window of its own.
  The icon is Arnav's: a white triangle on black. `app/favicon.ico` and `app/icon.svg` are the
  browser tab icons, `app/apple-icon.png` the iPhone and iPad one, and `public/icon-192.png`,
  `public/icon-512.png` and `public/icon-maskable.png` (square-cornered, for platforms that crop
  icons to their own shape) the manifest's. The manifest and icons are public, as browsers fetch
  them without the session cookie. Settings offers Install where the browser allows it, and the steps
  where it does not.
- Themes: dark by default, light, or Match device, which follows the device's setting as it
  changes. `lib/design/theme.ts` applies the choice before the first paint, and
  `components/theme/theme-sync.tsx` keeps the browser's own colour in step.
- Sign-in is a passphrase, as in Bedrock. The one-time setup link (`SETUP_TOKEN`) protects first
  setup, where the learner takes the suggested passphrase of seven words or types their own of
  eight characters or more (`lib/auth/passphrase-rules.ts`). Settings changes it, given the current
  one, and signs every other device out; it lists every signed-in device with Sign out for each,
  and offers Sign out everywhere. A network that keeps failing waits longer each time, from 30
  seconds after five failures in a row (`lib/auth/throttle.ts`).
- `ALLOW_PASSPHRASE_RESET=true` lets the setup link replace a lost passphrase and sign every device
  out. It stays because changing the passphrase in Settings needs a signed-in device and the
  current passphrase, and the reset is the way back in when the passphrase is lost and no device
  is signed in. It is off unless set.

## Budgets

`tests/e2e/budgets.spec.ts` holds the key pages to budgets at all three sizes: Lighthouse scores
each 95 or more for accessibility, largest contentful paint stays within 2.5 seconds and layout
shift within 0.1, and a first visit downloads at most 320 KB of JavaScript and 550 KB in all,
compressed. A change that needs more raises the cap there and says why.

## Fresh questions

- A lesson's practice set serves its questions as written. Every review serves a variant the
  learner has never seen: from a code generator where the template has one
  (`lib/assess/variants/`), else a checked AI-written variant from the pool, else the template as
  written. Only when all are used up does a question repeat.
- Every served question is fingerprinted (its words and numbers without typesetting, a formula's
  operators read aloud, set operations and membership included, with options in any order), so
  none is served twice. Questions already
  served are fingerprinted afresh from what was served, so a change to the fingerprint never lets
  one back in. An AI-written variant whose three-word runs overlap an
  existing one by 70 per cent or more is turned away as a near copy.
- Generators compute the answer and worked solution from the numbers they choose, and the seed is
  stored, so a variant can be made again exactly. Property tests run each one over 500 seeds and
  check every variant against an independent solver (`tests/support/variant-solvers.ts`), which the
  end-to-end test also uses to answer recall questions it has never seen. Every lesson of
  Foundations 1 to 4, every mathematics lesson of Foundations 5 and 6, and every lesson of
  Foundations 7 but Symbolising arguments and Translating mathematical English, and every lesson
  of Foundations 8, 9 and 10, has generators
  (`lib/assess/variants/foundations-<n>/`), and every idea
  has at least two generators of choices (`MIN_GENERATORS`), as in Bedrock, or says in
  `FEWER_GENERATORS` why not: an idea whose quick questions read an English passage, such as
  naming a fallacy, is left to the nightly variants. `tests/unit/variants.test.ts` fails when an
  idea has fewer.
- Proofs, concepts and philosophy get variants written each night (`lib/variants/nightly.ts`,
  `GET /api/cron/variants`, 03:00 India time). Claude Sonnet 5.5 writes them through the Message
  Batches API at half price, for templates on ideas whose recall comes in the next three days, two per
  template and at most 30 a night. A second, independent batch solves each one (or checks each
  proof); a variant whose answer does not match is discarded. Nothing pauses the job: there is no
  spending cap.
- The job answers only Vercel Cron, which sends the `CRON_SECRET` environment variable as a bearer
  token. With `?dry=1` it reports what it would collect and ask for, and sends and writes nothing.
- "Report a problem" sets a question aside: its answer is taken back from the ability estimate and
  no longer counts, an AI-written variant is retired for good, and the report is kept.

## Map and visualisations

- The map (`/map`) is one plain list per open batch: its ideas in the order their lessons teach
  them, as Bedrock's Map lists them (`lib/map/order.ts`, property-tested on random courses).
  The content checks already hold lessons to an order where every prerequisite comes first, so
  every idea comes after everything it needs. Each row gives the idea, its subject and where the
  learner stands, and opens the idea's own page.
- Lessons are not listed a second time, since each teaches one idea. A batch's eyebrow counts
  them in Bedrock's words ("13 ideas · 13 lessons · 4 complete · 1 mastered", leaving out a
  count of none), and an idea's page says how its lesson stands ("Its lesson, Counting, is
  Complete"). A lesson finished with some first answers wrong is Complete while its idea is still
  Learning.
- Each idea shows where the learner stands, by the same rules as the Learn button
  (`lib/map/status.ts`), and has its own page (`/map/<concept>`) with its memory, its lesson's
  state, its five stages, what it builds on, what it opens and its other connections.
- Everything is on the top bar; nothing is on a sidebar. Every signed-in page uses the app shell
  (`components/layout/`): the Axiom wordmark (home), then Map, Portfolio and Settings as evenly
  spaced text links in one style, and Tutor on a page that has the tutor. There is no search. On a phone the bar shows a Menu that drops the
  pages down from the bar, never a drawer from the side. The bar stays put while the page scrolls, and every page lines up with the wordmark (`tests/e2e/top-bar.spec.ts`). Never add a
  sidebar.
- Visualisations are our own React and SVG components in `components/viz/`, inside a `Figure` that
  gives each a text description. Each works by tap and from the keyboard (the matching explorer by
  drag too, with `use-drag-link.ts`), and says what it shows in a live region. Shared buttons,
  steppers and toggles are in `controls.tsx`, all at least 40px each way. Lessons reach them
  through `components/lesson/figures.tsx`, which loads each one with `next/dynamic`, so a lesson
  downloads only the figures it shows rather than every batch's; each still renders on the
  server, so nothing shifts while its script arrives.
- Foundations 1 has one per lesson: the matching explorer (Counting), sorting tray (Statements),
  number-line jumps (Addition), switchboard (Connectives), base explorer (Place value), number line
  in reverse (Subtraction), argument mapper (Arguments), array builder (Multiplication), world grid
  (Validity), sharing tool (Division), pairing tiles (Even and odd), counterexample hunter
  (Counterexamples) and definition tester (Definitions). The rules under them live in `lib/viz/`
  and are property-tested (`tests/unit/viz-rules.test.ts`): bundling never changes how many,
  dealing always leaves less than a round, and each claim fails exactly where the lesson says.
- Foundations 2 has one per lesson too: the law tester (Laws of arithmetic), area splitter
  (Distributive law), soundness sorter (Soundness), undo machine (Zero and one), conditional table
  (If, only if, unless), order stepper (Order of operations), power ladder (Powers), world grid
  with the four conditional forms (Deduction), sample drawer (Induction), gnomon squares (Square
  and cube numbers), strength sorter (Strength and cogency), explanation board (Best explanation)
  and analogy sorter (Analogy). Their rules are property-tested in
  `tests/unit/viz-rules-2.test.ts`: a law holds for every input unless the lesson shows where it
  fails, the order stepper agrees with the usual reading of every expression, and undoing a
  product finds exactly the numbers that work.
- Foundations 3 has one per lesson as well: chair rectangles (Factors and multiples), converse
  finder (Fallacies), digit splitter (Divisibility rules), the sieve of Eratosthenes (Prime
  numbers), meaning pinner (Equivocation), dilemma tester (False dilemma), factor tree (Prime
  factorisation), square tiler (Highest common factor), flash timeline (Lowest common multiple),
  reason chain (Begging the question), square cutter (Euclid's algorithm), slope walker (Slippery
  slope), hidden cause (Correlation and causation), source sorter (Ad hominem, authority and
  popularity) and straw man sorter (Straw man). Their rules are property-tested in
  `tests/unit/viz-rules-3.test.ts`: the sieve leaves exactly the primes, every factor tree ends at
  the same primes, Euclid's squares fill the rectangle and end at the highest common factor, and
  the hidden cause's pattern vanishes within each kind of weather.
- Foundations 4 has one per lesson too. The integer lessons draw on a number line that runs below
  zero (`components/viz/integer-line.tsx`): below zero (Negative numbers), order on the line (The
  integer number line), integer hops (Adding and subtracting integers), sign pattern (Multiplying
  integers) and distance on the line (Absolute value). The reading lessons have the ambiguity
  sorter (Ambiguity and vagueness), use and mention sorter (Use and mention), charity sorter (The
  principle of charity), gap filler (Hidden premises), support map (Argument mapping),
  reconstruction sorter (Reconstructing arguments) and source tracer (Weighing evidence and
  sources). Their rules are property-tested in `tests/unit/viz-rules-4.test.ts`: every
  subtraction lands somewhere and adding back undoes it, taking opposites reverses every order, a
  times table changes by the same step past zero, the triangle inequality holds with equality
  exactly when the signs do not differ, a linked reason falls with any one of its premises while
  convergent reasons stand or fall apart, and copies of one source count as one.
- Foundations 5's fraction lessons have one each, built on strips cut into equal parts
  (`components/viz/fraction-strip.tsx`): fraction bar (Fractions as parts and as division),
  equivalent bars (Equivalent fractions), fraction compare (Comparing fractions), fraction adder
  (Adding and subtracting fractions) and the area model (Multiplying and dividing fractions).
  Their rules are property-tested in `tests/unit/viz-rules-5.test.ts`: every fraction has exactly
  one form in lowest terms, cutting every part again never changes the amount, comparing over the
  least common denominator agrees with cross-multiplying, the mediant lies strictly between two
  different fractions and is never their sum, and the area model's darker cells are the product.
- Foundations 5's lessons on rationals, decimals, percentages and ratio have one each: room
  between (Rational numbers), the place value chart (Decimals), long division (Terminating and
  repeating decimals), changes in a row (Percentages) and the proportion tester (Ratio and
  proportion), with their rules in `lib/viz/rationals.ts`. They are property-tested in
  `tests/unit/viz-rules-5b.test.ts`: a rational found between two rationals is always strictly
  between, multiplying by 10 moves every digit one place and keeps them all, long division stops
  or repeats within as many steps as the denominator and stops exactly when the denominator has
  no primes but 2 and 5, the same percentage back never returns to the start while the change
  that undoes it always does, and a table is direct, inverse or neither exactly as its rule is.
- Foundations 5's method lessons have one each: the branch sorter (What philosophy is), analysis
  tester (Conceptual analysis), thought experiment sorter (Thought experiments), intuition sorter
  (Intuitions as evidence), equilibrium board (Reflective equilibrium), text role sorter (Reading
  a philosophical text) and essay sorter (Writing a philosophical essay). The board's rules are in
  `lib/viz/method.ts`, property-tested in `tests/unit/viz-rules-5c.test.ts`: a principle clashes
  with a kept judgement exactly when it permits what the judgement forbids or forbids what it
  permits, giving up just the clashing judgements always ends the clash, and equilibrium comes
  only from the principle that fits every judgement, with none given up.
- Foundations 6's mathematics lessons have one each: both sides at once (Inequalities), what
  rounds to the same (Rounding and estimation), powers of ten (Orders of magnitude and scientific
  notation) and trapping a square root (Numbers that are not fractions), with their rules in
  `lib/viz/order.ts`. They are property-tested in `tests/unit/viz-rules-6.test.ts`: adding any
  number keeps an inequality, multiplying by a negative number reverses it and by 0 loses it,
  every number from the lower bound up to the upper rounds to the same value and the next number
  up does not, a product in scientific notation has exponent m + n or m + n + 1, and a square
  root is trapped between two numbers a step apart that lands exactly only on a perfect square.
- Foundations 6's first questions have one each: means or side effect (The trolley problem),
  steps of an examination (Socrates and the examined life), which way round (The Euthyphro
  dilemma), vague or sharp (The sorites paradox), which sameness (The ship of Theseus), halving
  the distance (Zeno's paradoxes), the divided line (Plato's cave) and which doubt reaches it
  (Descartes's dream argument). Halving the distance works Zeno's races exactly in
  `lib/viz/zeno.ts`, property-tested in `tests/unit/viz-rules-6.test.ts`: after n halvings
  1/2^n of the track is left, and at each stage of the chase Achilles reaches where the tortoise
  was while the tortoise moves on a tenth as far, both short of 111 1/9 m.
- Foundations 7's lessons have one each: building a table (Truth tables), testing a promise (The
  conditional), both directions (If and only if), English into symbols (Symbolising arguments),
  three kinds of sentence (Tautologies and contradictions), the table test (Testing validity by
  truth table), same in every row (Logical equivalence) and pushing a negation in (Negating
  compound statements). Their rules are in `lib/viz/logic.ts`, worked out by the same parser and
  truth tables that mark the questions, and property-tested in `tests/unit/viz-rules-7.test.ts`:
  a table built column by column ends with the column the marker gives the whole sentence, each
  part after its own parts; an argument is valid exactly when its conclusion follows, and the
  rows marked as counterexamples are exactly those with every premise true and the conclusion
  false; two sentences differ in no row exactly when they are equivalent; a number breaks a
  conditional exactly where the conditional is false; and every step of a negation pushed in is
  equivalent to the one before, ending with every negation on a letter. The second half has one
  each too: the short method (The short truth-table method), four conditionals from one (The
  contrapositive and the converse), necessary or sufficient (Necessary and sufficient
  conditions), truth sets (Predicates), the domain decides (Universal and existential
  quantifiers), the order of two quantifiers (Nested quantifiers), pushing a negation through
  quantifiers (Negating quantified statements) and hearing the quantifiers (Translating
  mathematical English). Their rules are in `lib/viz/logic.ts` and `lib/viz/quantifiers.ts`,
  property-tested in `tests/unit/viz-rules-7-quantifiers.test.ts`: each step of the short method
  fixes a letter only when its premise or conclusion forces it, and the method ends in a clash
  exactly when the argument is valid, otherwise at a counterexample; a conditional and its
  contrapositive are broken by the same numbers, as are the converse and the inverse; a truth
  set follows its connective's table one value at a time; a claim with two quantifiers is read
  off the rows and columns of its grid, and the ∃∀ order never holds where the ∀∃ order fails;
  and every line of a negation pushed through quantifiers is equivalent to the one before in
  every small world.
- Foundations 8's lessons have one each: odd and even, in letters (Direct proof), where a big sum
  forces a big part (Proof by contrapositive), Euclid's construction (Proof by contradiction),
  cases by remainder (Proof by cases), running a claim until it breaks (Disproof by
  counterexample), how many solutions (Existence and uniqueness), the pigeonhole principle
  (Constructive and non-constructive proofs) and induction as a chain (Mathematical induction).
  Their rules are in `lib/viz/proof.ts`, property-tested against brute force in
  `tests/unit/viz-rules-8.test.ts`: each parity worked out in letters is the parity of every pair
  of that kind, and one letter for both ties the second number to the first; a claim that a big
  sum forces a big part holds exactly when the sum bound is above 2t − 2; Euclid's construction
  finds a prime missing from every list of the first six primes, and 30031 = 59 × 509; each case
  of a remainder gives the remainder every number in it leaves; Euler's n² + n + 41 first fails
  at 40, Fermat's 2^32 + 1 is 641 × 6700417 and 2^11 − 1 is 23 × 89; each equation's count of
  solutions agrees with a search from −1000 to 1000; boxes filled evenly put N / k, rounded up, in
  the fullest; and a chain reaches exactly the numbers its steps land on from its base, and none
  without one. The second half adds building a sequence (Recursive definitions), splitting into
  primes (Strong induction), looking for the least member (The well-ordering principle), the
  horse step (How inductions go wrong), a form sorter (Categorical propositions), the square of
  opposition, a syllogism builder (Syllogisms) and the Venn diagram test. Their rules are in
  `lib/viz/induction.ts`, `lib/viz/venn.ts` and `lib/assess/logic/categorical.ts`, tested the
  same way: each row of a sequence is its closed form and is worked out from the rows above;
  every split from 2 to 3000 ends in primes whose product is the number, after one split fewer
  than there are primes; each least member is the first a count from 0 finds; the horse groups
  share every horse but two; every region's point lies in its region and every line's point on
  the circle between its two regions; the square settles each corner exactly as brute force
  does; exactly 15 forms keep the five rules, and those are the forms no filling of the classes
  breaks, with 9 more when every class has members; and the Venn test shows the conclusion
  exactly when the syllogism is valid.
- Foundations 9's lessons have one each: from a rule to a list (Sets and elements), checking a
  subset (Subsets), union, intersection, difference and complement (Set operations), shading a
  formula (Venn diagrams), every subset in two columns (The power set), pairs in a grid
  (Cartesian products) and the outsider list (Russell's paradox). Their rules are in
  `lib/viz/sets.ts`, property-tested against brute force in `tests/unit/viz-rules-9.test.ts`:
  each rule lists exactly the numbers that pass it; a subset check stops at the first missing
  member, or finds none; each operation keeps exactly the numbers its condition names, and De
  Morgan's laws hold for every pair of subsets of a four-member universe; every region's point lies
  in its region, and two formulas shade the same regions exactly when they name the same set; the
  subsets of n letters number 2^n, half without the newest letter and half with it; each condition
  marks exactly the pairs that meet it; and over all 65,536 ways of filling four lists, the
  outsider list is never one of them.
- Its lessons on relations have one each too: a relation as a grid (Relations), checking the
  three properties (Reflexive, symmetric and transitive), sorting into classes (Equivalence
  relations), checking a partition (Partitions), the residue classes (Congruence modulo n) and
  Hasse diagrams (Partial and total orders). Their rules are in `lib/viz/relations.ts`, checked in
  the same file: the converse turns every pair round and twice gives the relation back; over all
  512 relations on three members, each property and its witness agree with brute force, and all
  eight combinations of the three occur; an equivalence relation's classes never overlap and
  cover the set, and the partitions of up to four members number 1, 2, 5 and 15; each candidate
  family of blocks gets the verdict its faults give; every integer from −10 to 20 lands in exactly
  one residue row; and each Hasse diagram draws exactly the steps with nothing in between.
- Foundations 10's lessons on functions have one each: is it a function? (Functions), finding the
  range (Domain, codomain and range), inputs that share an output (Injective functions), hitting
  every target (Surjective functions), shuffling the remainders (Bijections), both orders
  (Composition), turning the arrows round (Inverse functions) and images and preimages (Images and
  preimages). Their rules are in `lib/viz/functions.ts`, property-tested against brute force in
  `tests/unit/viz-rules-10.test.ts`: of all 4,096 sets of pairs from four inputs to three outputs,
  exactly the 81 with one output for each input are functions; each range is every output once;
  a rule collides on a domain exactly when it is not injective there; every assignment of up to
  five inputs to up to five targets is onto exactly when inclusion and exclusion counts it; the
  remainder of ax + b on division by n is a bijection exactly when a and n share no factor but 1,
  and is never injective without being surjective; the two orders of composition agree exactly
  where brute force says; arrows turned round make a function exactly for a bijection; and for
  every set of inputs and outputs of x ↦ x², f(f⁻¹(T)) lies in T and S in f⁻¹(f(S)).
- Its lessons on size have one each too: counting divisors with a grid (Finite sets and counting),
  listing a grid by diagonals (Countable sets), the sequence the list leaves out (Cantor's diagonal
  argument) and the number the list leaves out (The uncountability of the real numbers). Their
  rules are in `lib/viz/size.ts`, checked in the same file: the grid of 2ⁱ × 3ʲ holds every
  divisor exactly once, as trial division finds them; the diagonal listing puts each pair at the
  place the formula gives, and lists each positive rational once, in lowest terms; the diagonal
  sequence differs from every sequence of a list at its own place, and is new each time it is put
  at the top of the list; and the diagonal decimal uses only 4s and 5s and differs from every
  listed decimal, whose digits match the numbers they are named for.
- The end-to-end visual tests measure the drawn pages at each size rather than compare pixels: no
  word breaks except between syllables, and every explorer line runs from its cup to its saucer. Each attaches a
  screenshot to the test report. `tests/e2e/foundations.spec.ts`, `foundations-2.spec.ts`, `foundations-3.spec.ts`, `foundations-4.spec.ts`, `foundations-5.spec.ts`, `foundations-6.spec.ts`, `foundations-7.spec.ts`, `foundations-8.spec.ts`, `foundations-9.spec.ts` and `foundations-10.spec.ts` use
  every visualisation at each size and check that it fits, describes itself and shows what its
  lesson says; every lesson page is in the smoke test's accessibility check.

## AI

- Every call goes through `lib/ai/call.ts`: it picks the model and effort for the job
  (`lib/ai/models.ts`), caches the fixed instructions, asks the API to fall back on a policy
  decline, and records tokens and cost in `ai_usage`, whatever the outcome.
- There is no spending cap, as in Bedrock: nothing pauses or stops an AI feature because of what
  the month has cost. Settings shows this month's spending and what it went on
  (`lib/ai/usage.ts`).
- Tests replay recorded API responses through the real SDK (`tests/fixtures/anthropic`). With a key
  set, `node scripts/record-ai-fixtures.mjs` re-records them for well under one US cent.
- The key lives only in Vercel (`ANTHROPIC_API_KEY`); `lib/ai/client.ts` is server-only, and the
  secret check scans the built browser bundle for it.

## Merging

As in Bedrock, `node scripts/merge-gate.mjs <pr>` reports every gate for the pull request's head
commit, and `--merge` squash-merges once they all pass:

- CI is green: `Lint, types and unit tests`, `Build and end-to-end`,
  `Grader agrees with the anchored answers` and `Tutor leaks nothing and reads intent`, and any
  other check. The evals call the real API only when what they check has changed
  (`scripts/eval-scope.mjs`), and only with the `ANTHROPIC_API_KEY` repository secret, which is
  not set: the key is kept in Vercel alone. Without it an eval a change needs does not run; its job
  warns "not run", the gate prints the same line, and the pull request says so plainly.
- The Vercel preview for that commit is Ready.
- The preview's `/api/health` returned `ok: true` for that commit (`--preview-healthy <sha>`).
- The smoke tests passed against that preview (`--preview-smoke <sha>`): the signed-out checks in
  `tests/e2e/preview-checks.ts`, which change nothing, as a preview's learner is Arnav's own.
  Claude runs them through the Vercel connector, as its sandbox cannot reach `*.vercel.app`;
  `BASE_URL=<preview> VERCEL_AUTOMATION_BYPASS_SECRET=<secret> npx playwright test` runs the same
  checks from anywhere that can. Every local and CI run holds them too, so the list stays true.

CI runs the browser tests on five machines at once, each with its own Postgres and its own learner
(`tests/e2e/support/parts.ts`): the page tests on four (`E2E_PART=pages`,
`npx playwright test --shard=<n>/4`), and the tests that change the account itself on a fifth
(`E2E_PART=account`), so no other test loses its session. One check, `Build and end-to-end`, is
green only when all five pass. A squash merge whose code is exactly
what its pull request tested skips the run on main (`scripts/already-tested.mjs`).

## Secrets

Secrets live only in Vercel environment variables, marked Sensitive. They never appear in the
repository, and the build fails if one reaches the browser. `scripts/check-secrets.mjs`, as
Bedrock's, scans every tracked file for the shapes of Axiom's keys, and after a build looks for
the value of every setting in `lib/health.ts` `REQUIRED_CONFIG`, and the few other secrets beside
them, in everything the browser can fetch: the client bundle, the pages built ahead of time and
`public/`. It names a secret it finds, never its value. A line that holds a made-up value on
purpose, such as a test's pretend database URL, says `secret-check: made up` and is left out.

## Health

`/api/health` answers at request time, as Bedrock's does (`lib/health.ts`), with true or false
only: the database answers, every migration this build ships has been applied, passphrase hashing
works here, the Anthropic API accepts the key for every model in `lib/ai/models.ts`, and every
setting in `REQUIRED_CONFIG` is present (`DATABASE_URL`, `ANTHROPIC_API_KEY`, `AUTH_SECRET`,
`SETUP_TOKEN` and `CRON_SECRET`), with the commit and the environment. It never says why something
failed, so no secret or error message can leak, and it answers 503 unless everything is true.

## Migrations

`scripts/migrate.mjs` applies migrations before every build, as Bedrock's does, and never prints a
connection string, a host or an error message. Whether a build may change its database is decided
in `lib/db/guard.mjs`: a production build records a fingerprint of its database host in the
`axiom_meta` table and migrates; a local or CI build migrates its own database; a preview migrates
only when the fingerprint it finds is not its own host, so it is on a database branch of its own.
A preview that shares the production database, or finds no fingerprint, changes nothing, so no
pull request can alter production before it merges. A preview's branch that recorded a branch's
migration before it was renumbered after main's catches up first (`lib/db/catch-up.mjs`): it
re-dates the rows drizzle would otherwise skip past and applies what was left out, so regenerate a
migration after merging main rather than editing the old one. `tests/unit/migration-guard.test.ts`
and `tests/unit/migration-catch-up.test.ts` check both.
