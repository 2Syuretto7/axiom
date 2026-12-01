#!/usr/bin/env node
/**
 * Decides what an eval that calls the real API must check on this change,
 * for CI. `node scripts/eval-scope.mjs grader` or `... tutor`.
 *
 * Grader eval:
 * - a change to the grader, its prompts, its model route or the eval itself
 *   re-grades every anchor;
 * - a change to written items, or to a capstone, re-grades the anchors in
 *   those files;
 * - anything else needs no eval.
 *
 * Tutor evals (red-team and intent):
 * - any change to the tutor, its prompts and guard, its model route or the
 *   evals themselves runs both in full;
 * - anything else needs no eval.
 *
 * Writes `run` and `files` to GITHUB_OUTPUT. When an eval is needed but the
 * ANTHROPIC_API_KEY secret is missing, it says so loudly and does not run:
 * such a change must not merge until the eval has passed.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const which = process.argv[2];
if (which !== "grader" && which !== "tutor") {
  console.error("Usage: node scripts/eval-scope.mjs grader|tutor");
  process.exit(2);
}

const SHARED = [
  /^lib\/ai\/(call|models)\.ts$/,
  /^vitest\.eval\.config\.ts$/,
  /^tests\/support\/pglite\.ts$/,
];
const WATCHED = {
  grader: [
    /^lib\/assess\/grade\.ts$/,
    /^lib\/assess\/rubric\.ts$/,
    /^lib\/capstone\/grade\.ts$/,
    /^tests\/eval\/grader\./,
    ...SHARED,
  ],
  tutor: [/^lib\/tutor\//, /^tests\/eval\/tutor-/, ...SHARED],
};

const base = process.env.BASE_SHA;
const hasKey = process.env.HAS_KEY === "true";
let changed = [];
try {
  changed = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
} catch {
  // No usable base (a new branch, say): check everything.
  changed = ["lib/ai/call.ts"];
}

const codeChanged = changed.some((f) => WATCHED[which].some((re) => re.test(f)));
const itemFiles =
  which === "grader"
    ? changed.filter(
        (f) =>
          /^content\/(items|capstones)\/.+\.ya?ml$/.test(f) &&
          existsSync(f) &&
          /kind:\s*written/.test(readFileSync(f, "utf8")),
      )
    : [];
const needed = codeChanged || itemFiles.length > 0;
const files = codeChanged ? "" : itemFiles.join(",");

const title = which === "grader" ? "Grader eval" : "Tutor evals";
if (needed && !hasKey) {
  console.log(
    `::warning title=${title} not run::This change needs the ${which} eval, but the ANTHROPIC_API_KEY repository secret is not set. Do not merge until the eval has passed.`,
  );
}
console.log(
  !needed
    ? `${title}: nothing to check`
    : which === "tutor"
      ? `${title}: the red-team and intent sets (the tutor changed)`
      : codeChanged
        ? `${title}: every anchor (the grader changed)`
        : `${title}: anchors in ${files}`,
);
const out = process.env.GITHUB_OUTPUT;
if (out) appendFileSync(out, `run=${needed && hasKey}\nfiles=${files}\n`);
