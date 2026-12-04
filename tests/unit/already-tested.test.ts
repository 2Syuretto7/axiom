/**
 * Main skips a CI run whose code its pull request already tested
 * (scripts/already-tested.mjs), as Bedrock's does, and only then.
 */
import { describe, expect, it } from "vitest";
import { decide, REQUIRED_CHECKS } from "../../scripts/already-tested.mjs";

const MAIN = "m".repeat(40);
const HEAD = "h".repeat(40);
const pull = { number: 7, merge_commit_sha: MAIN, head: { sha: HEAD } };
const passed = REQUIRED_CHECKS.map((name: string, i: number) => ({
  name,
  id: i + 1,
  status: "completed",
  conclusion: "success",
}));

describe("already tested", () => {
  it("names the two checks that test the code", () => {
    expect(REQUIRED_CHECKS).toEqual(["Lint, types and unit tests", "Build and end-to-end"]);
  });

  it("skips a squash merge whose tree is its branch's, when every check passed there", () => {
    const result = decide({
      sha: MAIN,
      tree: "t1",
      pulls: [pull],
      treeOf: () => "t1",
      checksOf: () => passed,
    });
    expect(result.skip).toBe(true);
  });

  it("runs when main moved on, so the merge holds code the branch never had", () => {
    const result = decide({
      sha: MAIN,
      tree: "t1",
      pulls: [pull],
      treeOf: () => "t0",
      checksOf: () => passed,
    });
    expect(result.skip).toBe(false);
  });

  it("runs when a check failed, is missing, or its newest run did not pass", () => {
    const failedLast = [
      ...passed,
      { name: REQUIRED_CHECKS[1], id: 99, status: "completed", conclusion: "failure" },
    ];
    for (const runs of [passed.slice(1), failedLast]) {
      const result = decide({
        sha: MAIN,
        tree: "t1",
        pulls: [pull],
        treeOf: () => "t1",
        checksOf: () => runs,
      });
      expect(result.skip).toBe(false);
    }
  });

  it("runs for a commit no pull request merged as", () => {
    const result = decide({
      sha: MAIN,
      tree: "t1",
      pulls: [{ ...pull, merge_commit_sha: "other" }],
      treeOf: () => "t1",
      checksOf: () => passed,
    });
    expect(result.skip).toBe(false);
  });
});
