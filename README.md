# Axiom

A personal university for mathematics and philosophy, from counting to graduate level. Lessons are
written ahead of time with textbook rigour and taught in a plain, curious voice; practice, grading
and the tutor use the Anthropic API.

The full plan lives in the project's build plan document. This README covers how to work on the code.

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
| `npm run format`        | Prettier                                                        |

To run the smoke tests against a Vercel preview, set `BASE_URL` to the preview URL and
`VERCEL_AUTOMATION_BYPASS_SECRET` to the project's automation bypass secret.

## Design rules

- Colours come only from `styles/tokens.css`. Tailwind's default palette, radii and shadows are
  switched off, so only token utilities exist (`bg-canvas`, `text-fg-secondary`, `rounded-control`).
- Corners are 2px on controls and square everywhere else. Round shapes (status dots, the tutor
  launcher) carry a `design-allow: round` comment.
- Status always pairs an icon with a word. Green means correct or mastered and nothing else.
- Every animation has a reduced-motion fallback where the end state simply appears.
- `/design` shows every token and component; check it whenever the design layer changes.

## Content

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

## Merging

Every pull request merges only when GitHub Actions pass, the Vercel preview reaches Ready, the
smoke tests pass against that preview, and its key pages have been opened and checked.

## Secrets

Secrets live only in Vercel environment variables, marked Sensitive. They never appear in the
repository, and the build fails if one reaches the client bundle.
