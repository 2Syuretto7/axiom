import type { Project } from "@playwright/test";

/**
 * Which projects a run holds, as in Bedrock (its tests/e2e/support/parts.ts).
 *
 * - `pages`: the setup and the three screen sizes, with the signed-out
 *   preview checks. CI divides these between machines with `--shard`, each
 *   machine with a database of its own (.github/workflows/ci.yml), so no
 *   machine waits on another's learner; every machine sets Axiom up first,
 *   since the page tests build on that.
 * - `preview`: only the signed-out checks (tests/e2e/preview.spec.ts), for a
 *   run against a deployed preview, whose learner is Arnav's own. A run with
 *   BASE_URL set holds only these unless told otherwise.
 *
 * With no part, every project runs, as locally.
 */
export type Part = "pages" | "preview";

export function forPart(projects: Project[], part: string | undefined): Project[] {
  if (!part || part === "pages") return projects;
  if (part !== "preview") throw new Error(`E2E_PART must be "pages" or "preview", not "${part}"`);
  return projects.filter((project) => project.name === "preview");
}

/** The part a run holds: as asked, or only the preview checks against a deployed preview. */
export function partFor(env: Record<string, string | undefined>): string | undefined {
  return env.E2E_PART || (env.BASE_URL ? "preview" : undefined);
}
