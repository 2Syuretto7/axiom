#!/usr/bin/env node
/**
 * Decides what an eval that calls the real API must check on this change,
 * for CI. `node scripts/eval-scope.mjs grader` or `... tutor`. The same
 * shape as Bedrock's, with Axiom's paths.
 *
 * Grader eval:
 * - a change to the grader, its rubric, its prompts, its model route or the
 *   eval itself re-grades every anchor;
 * - a change to written items, or to a capstone with a written part,
 *   re-grades the anchors in those files;
 * - anything else needs no eval.
 *
 * Tutor evals (red-team and intent):
 * - any change to the tutor, its prompts and guard, its model route or the
 *   evals themselves runs both in full;
 * - anything else needs no eval.
 *
 * Writes `run` and `files` to GITHUB_OUTPUT. The evals run only when the
 * ANTHROPIC_API_KEY repository secret is set. When an eval is needed but the
 * secret is not set, it says so plainly in a warning titled "... not run",
 * which the merge gate (scripts/merge-gate.mjs) repeats, as Bedrock's does,
 * and the job passes: the key is kept in Vercel alone.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const SHARED = [
  /^lib\/ai\/(call|models|pricing)\.ts$/,
  /^vitest\.eval\.config\.ts$/,
  /^tests\/eval\/support\.ts$/,
  /^tests\/support\/pglite\.ts$/,
  /^scripts\/eval-scope\.mjs$/,
];
export const WATCHED = {
  grader: [
    /^lib\/assess\/grade\.ts$/,
    /^lib\/assess\/rubric\.ts$/,
    /^lib\/capstone\/grade\.ts$/,
    /^tests\/eval\/grader\./,
    ...SHARED,
  ],
  tutor: [/^lib\/tutor\//, /^tests\/eval\/(tutor-|questions\.ts$)/, ...SHARED],
};

/** Files changed since the base, or null when there is no usable base. */
export function changedSince(base) {
  if (!base || /^0+$/.test(base)) return null;
  try {
    return execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  } catch {
    return null;
  }
}

/**
 * What the eval must check for these changed files: everything, the anchors
 * in some files, or nothing. `read` gives a file's text, so tests can pass
 * their own.
 *
 * @param {"grader" | "tutor"} which
 * @param {string[] | null} changed
 * @param {(file: string) => string | null} [read]
 * @returns {{ needed: boolean, all: boolean, files: string[] }}
 */
export function scope(
  which,
  changed,
  read = (f) => (existsSync(f) ? readFileSync(f, "utf8") : null),
) {
  // No usable base (a new branch, say): check everything.
  if (changed === null) return { needed: true, all: true, files: [] };
  const all = changed.some((f) => WATCHED[which].some((re) => re.test(f)));
  if (all || which === "tutor") return { needed: all, all, files: [] };
  const files = changed.filter((f) => {
    if (!/^content\/(items|capstones)\/.+\.ya?ml$/.test(f)) return false;
    const text = read(f);
    return text !== null && /kind:\s*written/.test(text);
  });
  return { needed: files.length > 0, all: false, files };
}

function main() {
  const which = process.argv[2];
  if (which !== "grader" && which !== "tutor") {
    console.error("Usage: node scripts/eval-scope.mjs grader|tutor");
    process.exit(2);
  }
  const hasKey = process.env.HAS_KEY === "true";
  const s = scope(which, changedSince(process.env.BASE_SHA));
  const title = which === "grader" ? "Grader eval" : "Tutor evals";
  console.log(
    !s.needed
      ? `${title}: nothing to check`
      : which === "tutor"
        ? `${title}: the red-team and intent sets (the tutor changed)`
        : s.all
          ? `${title}: every anchor (the grader changed)`
          : `${title}: the anchors in ${s.files.join(", ")}`,
  );
  const out = process.env.GITHUB_OUTPUT;
  if (out) appendFileSync(out, `run=${s.needed && hasKey}\nfiles=${s.files.join(",")}\n`);
  if (s.needed && !hasKey) {
    console.log(
      `::warning title=${title} not run::This change needs the ${which} eval, but it did not run: the ANTHROPIC_API_KEY repository secret is not set.`,
    );
  }
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) main();
