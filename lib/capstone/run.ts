/**
 * One grading run for a submitted capstone: the parts not yet graded are
 * graded side by side, each kept as soon as it arrives; once all are in,
 * the verdict is recorded and weak concepts go back into review. Runs in the
 * background after the learner submits, and again if it stalls.
 */
import type Anthropic from "@anthropic-ai/sdk";
import type { CapstoneInfo } from "@/lib/content/load";
import type { AppDb } from "@/lib/db/types";
import { reviewConcepts } from "@/lib/learn/store";
import { GRADER_VERSION } from "@/lib/assess/grade";
import { capstoneVerdict, gradePart, weakConcepts, type PartGrade } from "./grade";
import { recordGradingError, recordPartGrade, recordVerdict, submissionById } from "./store";

type Deps = { client: Anthropic; db: AppDb; now?: () => Date };

export type RunOutcome =
  { done: true; passed: boolean; score: number } | { done: false; error: string };

export async function runGrading(
  deps: Deps,
  capstone: CapstoneInfo,
  submissionId: string,
  describe: (e: unknown) => string,
): Promise<RunOutcome> {
  const now = deps.now ?? (() => new Date());
  const sub = await submissionById(deps.db, submissionId);
  if (sub.status === "graded") {
    return { done: true, passed: !!sub.feedback.passed, score: sub.feedback.score ?? 0 };
  }
  if (sub.status !== "submitted") return { done: false, error: "This draft is not submitted." };

  const parts: Record<string, PartGrade> = { ...(sub.feedback.parts ?? {}) };
  const missing = capstone.parts.filter((p) => !parts[p.id]);
  const results = await Promise.allSettled(
    missing.map(async (part) => {
      const grade = await gradePart(
        deps,
        capstone,
        part,
        sub.answers[part.id] ?? "",
        sub.learnerId,
      );
      await recordPartGrade(deps.db, submissionId, part.id, grade);
      parts[part.id] = grade;
    }),
  );
  const failed = results.find((r) => r.status === "rejected");
  if (failed) {
    let error: string;
    try {
      error = describe(failed.reason);
    } catch {
      console.error("Capstone grading failed", failed.reason);
      error = "Something went wrong while grading. Start the grading again.";
    }
    await recordGradingError(deps.db, submissionId, error);
    return { done: false, error };
  }

  const verdict = capstoneVerdict(capstone, parts);
  const recorded = await recordVerdict(
    deps.db,
    submissionId,
    { ...verdict, graderVersion: GRADER_VERSION },
    now(),
  );
  if (recorded) {
    await reviewConcepts(deps.db, sub.learnerId, weakConcepts(capstone, parts), now());
  }
  return { done: true, ...verdict };
}
