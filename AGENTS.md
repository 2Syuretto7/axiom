<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Axiom

Read `README.md` first. In short:

- Run `npm run check` before every commit, and `npm run build && npm run test:e2e` before opening a
  pull request.
- Use only design tokens. `npm run check:design` enforces the UI/UX specification's rules; do not
  weaken it to make a change pass.
- Never commit secrets. They live in Vercel environment variables only.
- Never skip, disable or loosen a test to get a green build.
