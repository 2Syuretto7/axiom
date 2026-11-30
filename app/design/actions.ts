"use server";

import { aiClient } from "@/lib/ai/client";
import { answerSchema, type CheckResult } from "@/lib/assess/answers";
import { checkAnswer } from "@/lib/assess/check";
import { gradeAppeal, gradeWritten, toCheckResult } from "@/lib/assess/grade";
import { SAMPLE_ITEMS } from "@/lib/assess/samples";
import { requireLearnerId } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { gradingAvailable } from "@/lib/learn/app";
import { gradingRefusal, type GradingRefusal } from "@/app/actions/grading";
import { writtenSample } from "./written-sample";

/** Marks an answer to one of the specimen page's sample items. */
export async function checkSampleAnswer(itemId: string, raw: unknown): Promise<CheckResult> {
  await requireLearnerId();
  const item = SAMPLE_ITEMS.find((i) => i.id === itemId);
  if (!item) throw new Error("Unknown sample item");
  const answer = answerSchema.parse(raw);
  return checkAnswer(item.answer, answer);
}

export type SampleGrading = { ok: true; result: CheckResult } | GradingRefusal;

/**
 * Grades an answer to the specimen page's written question with the real
 * grader, or a fresh grading of it with a note. Nothing is recorded but the
 * cost.
 */
export async function gradeSampleAnswer(raw: unknown, note?: string): Promise<SampleGrading> {
  const learnerId = await requireLearnerId();
  const answer = answerSchema.parse(raw);
  if (answer.kind !== "written" || answer.text.trim() === "")
    return { ok: false, message: "Write an answer first." };
  if (!(await gradingAvailable())) return gradingRefusal("unavailable");

  const item = writtenSample();
  const request = {
    prompt: item.prompt,
    spec: item.answer,
    solution: item.solution,
    text: answer.text,
    learnerId,
  };
  const deps = { client: aiClient(), db: db() };
  try {
    if (note === undefined) {
      const g = await gradeWritten(deps, request);
      return {
        ok: true,
        result: toCheckResult(g.shown, answer.text, {
          flagged: g.flagged,
          appeal: null,
          appealable: true,
        }),
      };
    }
    const g = await gradeAppeal(deps, request, note.slice(0, 1000));
    return {
      ok: true,
      result: toCheckResult(g, answer.text, {
        flagged: false,
        appeal: g.correct ? "raised" : "upheld",
        appealable: false,
      }),
    };
  } catch (e) {
    return gradingRefusal(e);
  }
}
