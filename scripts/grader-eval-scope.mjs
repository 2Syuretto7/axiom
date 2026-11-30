#!/usr/bin/env node
/**
 * Decides what the grader eval must check on this change, for CI:
 *
 * - a change to the grader, its prompts, its model route or the eval itself
 *   re-grades every anchor;
 * - a change to written items re-grades the anchors in those files;
 * - anything else needs no eval.
 *
 * Writes `run` and `files` to GITHUB_OUTPUT. When the eval is needed but the
 * ANTHROPIC_API_KEY secret is missing, it says so loudly and does not run:
 * such a change must not merge until the eval has passed.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const GRADER = [
  /^lib\/assess\/grade\.ts$/,
  /^lib\/assess\/rubric\.ts$/,
  /^lib\/ai\/(call|models)\.ts$/,
  /^tests\/eval\//,
  /^vitest\.eval\.config\.ts$/,
];

const base = process.env.BASE_SHA;
const hasKey = process.env.HAS_KEY === "true";
let changed = [];
try {
  changed = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
} catch {
  // No usable base (a new branch, say): check everything.
  changed = ["lib/assess/grade.ts"];
}

const graderChanged = changed.some((f) => GRADER.some((re) => re.test(f)));
const itemFiles = changed.filter(
  (f) =>
    /^content\/items\/.+\.ya?ml$/.test(f) &&
    existsSync(f) &&
    /kind:\s*written/.test(readFileSync(f, "utf8")),
);
const needed = graderChanged || itemFiles.length > 0;
const files = graderChanged ? "" : itemFiles.join(",");

if (needed && !hasKey) {
  console.log(
    "::warning title=Grader eval not run::This change needs the grader eval, but the ANTHROPIC_API_KEY repository secret is not set. Do not merge until the eval has passed.",
  );
}
console.log(
  needed
    ? `Grader eval: ${graderChanged ? "every anchor (the grader changed)" : `anchors in ${files}`}`
    : "Grader eval: nothing to check",
);
const out = process.env.GITHUB_OUTPUT;
if (out) appendFileSync(out, `run=${needed && hasKey}\nfiles=${files}\n`);
