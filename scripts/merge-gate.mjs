#!/usr/bin/env node
/**
 * Merge gate, as Bedrock's: a pull request merges only when every gate is
 * green for its head commit.
 *
 *   1. The pull request is open, not a draft, and mergeable.
 *   2. Every CI check on the head commit has finished and passed, including
 *      the required ones below: lint, types and unit tests, the build and
 *      end-to-end machines, and the grader and tutor evals. An eval the
 *      change needed (scripts/eval-scope.mjs) that ran must have passed; one
 *      that could not run, for want of the ANTHROPIC_API_KEY repository
 *      secret, is reported on a line of its own, every time.
 *   3. Vercel reports the preview deployment for the head commit as ready.
 *   4. The live preview's /api/health returned ok: true for the head commit.
 *   5. The smoke tests passed against that preview (tests/e2e/preview.spec.ts,
 *      the checks in tests/e2e/preview-checks.ts).
 *
 * The sandbox Claude works in cannot reach *.vercel.app, so 4 and 5 are run
 * through the Vercel connector and passed in with --preview-healthy <sha>
 * and --preview-smoke <sha>; each counts only for the head commit.
 *
 * Usage:
 *   node scripts/merge-gate.mjs <pr-number>       report only
 *   node scripts/merge-gate.mjs <pr-number> --merge --preview-healthy <sha> --preview-smoke <sha>
 *
 * Requires the gh CLI, authenticated for this repository.
 */
import { execFileSync } from "node:child_process";

export const REQUIRED_CHECKS = [
  "Lint, types and unit tests",
  "Build and end-to-end",
  // The real-API evals: each fails when its eval ran and failed.
  "Grader agrees with the anchored answers",
  "Tutor leaks nothing and reads intent",
];
export const EVAL_CHECKS = REQUIRED_CHECKS.slice(2);
const PASSING = new Set(["success", "neutral", "skipped"]);

/** A commit given on the command line stands for the head only if it is a long enough prefix of it. */
export const vouchesFor = (given, sha) =>
  typeof given === "string" && given.length >= 7 && sha.startsWith(given);

/**
 * Every gate, from what GitHub says about the pull request and its head
 * commit, and what Claude checked on the preview. Pure, so it is tested.
 *
 * @param {object} input
 * @param {{ state: string, draft: boolean, mergeable: boolean | null, mergeable_state: string, head: { sha: string } }} input.pr
 * @param {{ id: number, name: string, status: string, conclusion: string | null }[]} input.runs Check runs on the head.
 * @param {{ context: string, state: string }[]} input.statuses Commit statuses on the head.
 * @param {Record<number, { title?: string, message?: string }[]>} input.annotations Of each eval check run.
 * @param {string} [input.previewHealthy] The commit whose preview health was checked.
 * @param {string} [input.previewSmoke] The commit whose preview passed the smoke tests.
 * @returns {{ gates: { name: string, pass: boolean, detail: string }[], notes: string[] }}
 */
export function assess({ pr, runs, statuses, annotations, previewHealthy, previewSmoke }) {
  const sha = pr.head.sha;
  const gates = [];
  const gate = (name, pass, detail) => gates.push({ name, pass, detail });

  gate(
    "Pull request open and ready",
    pr.state === "open" && !pr.draft,
    `${pr.state}${pr.draft ? ", draft" : ""}`,
  );
  gate(
    "Mergeable",
    pr.mergeable === true && pr.mergeable_state !== "dirty",
    `${pr.mergeable} (${pr.mergeable_state})`,
  );

  const vercelRuns = runs.filter((run) => /^vercel/i.test(run.name));
  const ciRuns = runs.filter((run) => !/^vercel/i.test(run.name));
  // A re-run leaves the earlier run behind: the newest of each name counts.
  const latest = (name) => ciRuns.filter((run) => run.name === name).sort((a, b) => b.id - a.id)[0];

  for (const name of REQUIRED_CHECKS) {
    const run = latest(name);
    gate(
      `CI: ${name}`,
      Boolean(run) && run.status === "completed" && PASSING.has(run.conclusion),
      run ? `${run.status}${run.conclusion ? `, ${run.conclusion}` : ""}` : "missing",
    );
  }

  // An eval the change needed that did not run, for want of the secret: said plainly, every time.
  const notes = [];
  for (const name of EVAL_CHECKS) {
    const run = latest(name);
    for (const note of (run && annotations[run.id]) ?? []) {
      if (/not run/i.test(note.title ?? "")) notes.push(`${note.title}: ${note.message}`);
    }
  }

  const others = [...new Set(ciRuns.map((run) => run.name))]
    .filter((name) => !REQUIRED_CHECKS.includes(name))
    .map(latest);
  const otherFailures = others.filter(
    (run) => run.status !== "completed" || !PASSING.has(run.conclusion),
  );
  gate(
    "CI: every other check",
    otherFailures.length === 0,
    otherFailures.length
      ? otherFailures.map((run) => `${run.name} ${run.conclusion ?? run.status}`).join("; ")
      : `${others.length} other, all passed`,
  );

  const vercelStatus = statuses.find((status) => /^vercel/i.test(status.context));
  // "Vercel Preview Comments" passes before the deployment is built, so
  // only a deployment check counts.
  const vercelRunOk = vercelRuns.some(
    (run) =>
      !/comments/i.test(run.name) && run.status === "completed" && run.conclusion === "success",
  );
  gate(
    "Vercel preview ready",
    vercelStatus?.state === "success" || vercelRunOk,
    vercelStatus
      ? `${vercelStatus.context}: ${vercelStatus.state}`
      : vercelRuns.length
        ? vercelRuns.map((run) => `${run.name}: ${run.conclusion ?? run.status}`).join("; ")
        : "no Vercel status yet",
  );

  gate(
    "Preview health ok for the head commit",
    vouchesFor(previewHealthy, sha),
    previewHealthy ? `given ${previewHealthy}, head ${sha.slice(0, 12)}` : "not given",
  );
  gate(
    "Smoke tests passed against the preview of the head commit",
    vouchesFor(previewSmoke, sha),
    previewSmoke ? `given ${previewSmoke}, head ${sha.slice(0, 12)}` : "not given",
  );

  return { gates, notes };
}

export function parseArgs(argv) {
  const args = { pr: undefined, merge: false, previewHealthy: undefined, previewSmoke: undefined };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--merge") args.merge = true;
    else if (arg === "--preview-healthy") args.previewHealthy = argv[++i];
    else if (arg === "--preview-smoke") args.previewSmoke = argv[++i];
    else if (/^\d+$/.test(arg)) args.pr = Number(arg);
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!args.pr) throw new Error("Give the pull request number.");
  return args;
}

function gh(path, ...args) {
  const out = execFileSync("gh", ["api", path, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return out.trim() ? JSON.parse(out) : null;
}

function repoSlug() {
  const url = execFileSync("git", ["remote", "get-url", "origin"], { encoding: "utf8" }).trim();
  const match = url.match(/github\.com[/:]([^/]+)\/([^/.]+)(\.git)?$/);
  if (!match) throw new Error("Cannot read the owner and repository from the origin remote.");
  return `${match[1]}/${match[2]}`;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const repo = repoSlug();
  const pr = gh(`repos/${repo}/pulls/${args.pr}`);
  const sha = pr.head.sha;
  const runs = [];
  for (let page = 1; ; page += 1) {
    const { check_runs: batch } = gh(
      `repos/${repo}/commits/${sha}/check-runs?per_page=100&page=${page}`,
    );
    runs.push(...batch);
    if (batch.length < 100) break;
  }
  const { statuses } = gh(`repos/${repo}/commits/${sha}/status`);
  const annotations = Object.fromEntries(
    runs
      .filter((run) => EVAL_CHECKS.includes(run.name))
      .map((run) => [run.id, gh(`repos/${repo}/check-runs/${run.id}/annotations`) ?? []]),
  );
  const { gates, notes } = assess({
    pr,
    runs,
    statuses,
    annotations,
    previewHealthy: args.previewHealthy,
    previewSmoke: args.previewSmoke,
  });

  console.log(`PR #${args.pr} at ${sha.slice(0, 12)}: ${pr.title}`);
  for (const { name, pass, detail } of gates) {
    console.log(`${pass ? "PASS" : "WAIT"}  ${name}  (${detail})`);
  }
  for (const line of notes) console.log(`NOTE  ${line}`);

  if (!gates.every((g) => g.pass)) {
    console.log("Not ready to merge.");
    process.exit(1);
  }
  if (!args.merge) {
    console.log("Ready to merge. Run again with --merge to squash-merge.");
    return;
  }
  const result = gh(
    `repos/${repo}/pulls/${args.pr}/merge`,
    "-X",
    "PUT",
    "-f",
    "merge_method=squash",
    "-f",
    `sha=${sha}`,
    "-f",
    `commit_title=${pr.title} (#${args.pr})`,
  );
  console.log(
    result.merged ? `Merged as ${result.sha.slice(0, 12)}.` : `Merge refused: ${result.message}`,
  );
  if (!result.merged) process.exit(1);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(2);
  }
}
