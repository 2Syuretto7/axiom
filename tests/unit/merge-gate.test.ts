/**
 * The merge gate (scripts/merge-gate.mjs), as Bedrock's: green CI, a ready
 * preview, its health and its smoke tests for the head commit, and every
 * eval a change needed, said plainly when it could not run.
 */
import { describe, expect, it } from "vitest";
import { assess, EVAL_CHECKS, parseArgs, REQUIRED_CHECKS } from "../../scripts/merge-gate.mjs";

const SHA = "0123456789abcdef0123456789abcdef01234567";
const pr = {
  state: "open",
  draft: false,
  mergeable: true,
  mergeable_state: "clean",
  head: { sha: SHA },
};
const green = REQUIRED_CHECKS.map((name: string, i: number) => ({
  id: i + 1,
  name,
  status: "completed",
  conclusion: "success",
}));
const vercel = [{ context: "Vercel", state: "success" }];
const ready = {
  pr,
  runs: green,
  statuses: vercel,
  annotations: {},
  previewHealthy: SHA.slice(0, 12),
  previewSmoke: SHA.slice(0, 12),
};
const failing = (result: ReturnType<typeof assess>) =>
  result.gates.filter((g) => !g.pass).map((g) => g.name);

describe("the merge gate", () => {
  it("passes when every gate is green for the head commit", () => {
    expect(failing(assess(ready))).toEqual([]);
  });

  it("waits for a draft, a conflict, or a missing or failing required check", () => {
    expect(failing(assess({ ...ready, pr: { ...pr, draft: true } }))).toEqual([
      "Pull request open and ready",
    ]);
    expect(failing(assess({ ...ready, pr: { ...pr, mergeable_state: "dirty" } }))).toEqual([
      "Mergeable",
    ]);
    for (const name of REQUIRED_CHECKS) {
      expect(failing(assess({ ...ready, runs: green.filter((r) => r.name !== name) }))).toEqual([
        `CI: ${name}`,
      ]);
      const failed = green.map((r) => (r.name === name ? { ...r, conclusion: "failure" } : r));
      expect(failing(assess({ ...ready, runs: failed }))).toEqual([`CI: ${name}`]);
    }
  });

  it("goes by the newest run of a check, so a passing re-run counts", () => {
    const rerun = [
      ...green.map((r) => (r.name === REQUIRED_CHECKS[1] ? { ...r, conclusion: "failure" } : r)),
      { id: 50, name: REQUIRED_CHECKS[1], status: "completed", conclusion: "success" },
    ];
    expect(failing(assess({ ...ready, runs: rerun }))).toEqual([]);
  });

  it("waits for any other check still running or failing", () => {
    const runs = [
      ...green,
      { id: 9, name: "Something else", status: "in_progress", conclusion: null },
    ];
    expect(failing(assess({ ...ready, runs }))).toEqual(["CI: every other check"]);
  });

  it("waits until Vercel says the preview is ready, and never takes the comments check for it", () => {
    expect(failing(assess({ ...ready, statuses: [] }))).toEqual(["Vercel preview ready"]);
    expect(
      failing(assess({ ...ready, statuses: [{ context: "Vercel", state: "pending" }] })),
    ).toEqual(["Vercel preview ready"]);
    const comments = [
      ...green,
      { id: 8, name: "Vercel Preview Comments", status: "completed", conclusion: "success" },
    ];
    expect(failing(assess({ ...ready, statuses: [], runs: comments }))).toEqual([
      "Vercel preview ready",
    ]);
  });

  it("counts the preview's health and smoke tests only for the head commit", () => {
    expect(failing(assess({ ...ready, previewHealthy: undefined }))).toEqual([
      "Preview health ok for the head commit",
    ]);
    expect(failing(assess({ ...ready, previewSmoke: "fedcba9876" }))).toEqual([
      "Smoke tests passed against the preview of the head commit",
    ]);
    // Too short a prefix could match by chance.
    expect(failing(assess({ ...ready, previewSmoke: SHA.slice(0, 4) }))).toEqual([
      "Smoke tests passed against the preview of the head commit",
    ]);
  });

  it("says plainly, on a line of its own, when an eval the change needed could not run", () => {
    const evalRun = green.find((r) => r.name === EVAL_CHECKS[0])!;
    const result = assess({
      ...ready,
      annotations: {
        [evalRun.id]: [
          {
            title: "Grader eval not run",
            message: "the ANTHROPIC_API_KEY repository secret is not set.",
          },
        ],
      },
    });
    expect(result.notes).toEqual([
      "Grader eval not run: the ANTHROPIC_API_KEY repository secret is not set.",
    ]);
    expect(failing(result)).toEqual([]);
  });

  it("reads its arguments", () => {
    expect(
      parseArgs(["12", "--merge", "--preview-healthy", "abc1234", "--preview-smoke", "abc1234"]),
    ).toEqual({ pr: 12, merge: true, previewHealthy: "abc1234", previewSmoke: "abc1234" });
    expect(() => parseArgs(["--merge"])).toThrow(/pull request number/);
    expect(() => parseArgs(["12", "--force"])).toThrow(/Unknown argument/);
  });
});
