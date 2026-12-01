import "server-only";
import { AiRefusal, AiTruncated, AiUnavailable, SpendLimitReached } from "@/lib/ai/call";

export type GradingRefusal = { ok: false; message: string; canReveal?: boolean };

/** What the learner is told when a written answer cannot be graded. */
export function gradingRefusal(e: unknown): GradingRefusal {
  if (e === "unavailable" || e instanceof SpendLimitReached) {
    return {
      ok: false,
      message:
        e instanceof SpendLimitReached
          ? "Written answers cannot be graded just now: AI spending has reached this month's stop. Show the solution to move on, or lift the stop in Settings."
          : "Written answers need the AI grader, which is not available just now. Show the solution to move on.",
      canReveal: true,
    };
  }
  if (e instanceof AiRefusal) {
    return {
      ok: false,
      message: "The grader declined to mark this answer. Reword it and check again.",
    };
  }
  if (e instanceof AiUnavailable || e instanceof AiTruncated) {
    return {
      ok: false,
      message: "The grader could not be reached just now. Try again in a moment.",
    };
  }
  throw e;
}
