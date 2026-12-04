import type { Project } from "@playwright/test";

/**
 * Which projects a run holds, as in Bedrock (its tests/e2e/support/parts.ts).
 * CI runs the end-to-end tests on several machines at once, each with a
 * database of its own (.github/workflows/ci.yml), so no machine waits on
 * another's learner.
 *
 * - `pages`: the setup, the new learner's look (tests/e2e/fresh.spec.ts)
 *   and the three screen sizes, with the signed-out preview checks. CI
 *   divides these between machines with `--shard`; every machine sets Axiom
 *   up and measures its look first, since the page tests build on that.
 * - `account`: the setup, then the tests that change the account itself
 *   (signing devices out, changing the passphrase, the sign-in throttle),
 *   on a machine of their own, so no other test loses its session or is
 *   locked out. Locally they wait for every page test instead.
 * - `preview`: only the signed-out checks (tests/e2e/preview.spec.ts), for a
 *   run against a deployed preview, whose learner is Arnav's own. A run with
 *   BASE_URL set holds only these unless told otherwise.
 *
 * With no part, every project runs, in order, as locally.
 */
export const PART_PROJECTS = {
  pages: ["preview", "setup", "fresh", "phone", "tablet", "laptop"],
  account: ["setup", "account"],
  preview: ["preview"],
} as const;

export type Part = keyof typeof PART_PROJECTS;

const isPart = (part: string): part is Part => part in PART_PROJECTS;

export function forPart(projects: Project[], part: string | undefined): Project[] {
  if (!part) return projects;
  if (!isPart(part)) {
    throw new Error(`E2E_PART must be "pages", "account" or "preview", not "${part}"`);
  }
  const kept = new Set<string>(PART_PROJECTS[part]);
  const byName = new Map(projects.map((project) => [project.name ?? "", project]));
  // A dependency this part leaves out is replaced by the nearest ones it keeps.
  const nearest = (name: string): string[] =>
    kept.has(name) ? [name] : (byName.get(name)?.dependencies ?? []).flatMap(nearest);
  return projects
    .filter((project) => kept.has(project.name ?? ""))
    .map((project) => ({
      ...project,
      dependencies: [...new Set((project.dependencies ?? []).flatMap(nearest))],
    }));
}

/** The part a run holds: as asked, or only the preview checks against a deployed preview. */
export function partFor(env: Record<string, string | undefined>): string | undefined {
  return env.E2E_PART || (env.BASE_URL ? "preview" : undefined);
}
