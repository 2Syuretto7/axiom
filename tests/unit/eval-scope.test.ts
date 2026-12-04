/**
 * What CI's evals must check on a change (scripts/eval-scope.mjs), as in
 * Bedrock: everything when the grader or the tutor changes, the anchors of
 * changed files with written answers, and nothing otherwise.
 */
import { describe, expect, it } from "vitest";
import { scope } from "../../scripts/eval-scope.mjs";

const files: Record<string, string> = {
  "content/items/foundations-3/primes.yaml":
    "items:\n  - id: p\n    answer:\n      kind: written\n",
  "content/items/foundations-1/counting.yaml":
    "items:\n  - id: c\n    answer:\n      kind: expression\n",
  "content/capstones/foundations-1/mini-1.yaml": "parts:\n  - answer:\n      kind: written\n",
};
const read = (f: string) => files[f] ?? null;

describe("the evals' scope", () => {
  it("re-grades every anchor when the grader, its rubric, its model route or the eval changes", () => {
    for (const f of [
      "lib/assess/grade.ts",
      "lib/assess/rubric.ts",
      "lib/capstone/grade.ts",
      "lib/ai/models.ts",
      "tests/eval/grader.eval.ts",
      "tests/eval/support.ts",
      "scripts/eval-scope.mjs",
    ]) {
      expect(scope("grader", [f], read), f).toEqual({ needed: true, all: true, files: [] });
    }
  });

  it("re-grades only the anchors of changed files with written answers", () => {
    expect(
      scope(
        "grader",
        [
          "content/items/foundations-3/primes.yaml",
          "content/items/foundations-1/counting.yaml",
          "content/capstones/foundations-1/mini-1.yaml",
          "content/items/foundations-9/deleted.yaml",
        ],
        read,
      ),
    ).toEqual({
      needed: true,
      all: false,
      files: [
        "content/items/foundations-3/primes.yaml",
        "content/capstones/foundations-1/mini-1.yaml",
      ],
    });
  });

  it("runs both tutor evals when the tutor or its evals change, and never for content", () => {
    for (const f of [
      "lib/tutor/guard.ts",
      "lib/tutor/prompts.ts",
      "tests/eval/tutor-intent.eval.ts",
      "tests/eval/questions.ts",
    ]) {
      expect(scope("tutor", [f], read), f).toMatchObject({ needed: true, all: true });
    }
    expect(scope("tutor", ["content/items/foundations-3/primes.yaml"], read).needed).toBe(false);
  });

  it("needs nothing for a change elsewhere, and everything when there is no base to compare", () => {
    expect(scope("grader", ["app/page.tsx", "README.md"], read).needed).toBe(false);
    expect(scope("tutor", ["app/page.tsx"], read).needed).toBe(false);
    expect(scope("grader", null, read)).toEqual({ needed: true, all: true, files: [] });
    expect(scope("tutor", null, read)).toMatchObject({ needed: true, all: true });
  });
});
