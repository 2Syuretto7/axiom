"use server";

import { answerSchema, type CheckResult } from "@/lib/assess/answers";
import { checkAnswer } from "@/lib/assess/check";
import { SAMPLE_ITEMS } from "@/lib/assess/samples";
import { requireLearnerId } from "@/lib/auth/session";

/** Marks an answer to one of the specimen page's sample items. */
export async function checkSampleAnswer(itemId: string, raw: unknown): Promise<CheckResult> {
  await requireLearnerId();
  const item = SAMPLE_ITEMS.find((i) => i.id === itemId);
  if (!item) throw new Error("Unknown sample item");
  const answer = answerSchema.parse(raw);
  return checkAnswer(item.answer, answer);
}
