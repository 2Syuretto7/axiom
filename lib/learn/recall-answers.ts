/**
 * The first answer to each recall question a learner has had, by idea: what
 * the ladder (./ladder) replays to work out Recall. Kept apart from the store
 * so that the store, the ladder and the Map can all read it.
 */
import { and, asc, eq, isNull } from "drizzle-orm";
import { attempt, itemInstance } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { isRightFirstTime, type RecallAnswer } from "./ladder";

/** The first answer to every recall question the learner has had, by idea. */
export async function loadRecallAnswers(
  db: AppDb,
  learnerId: string,
): Promise<Map<string, RecallAnswer[]>> {
  const rows = await db
    .select({
      instanceId: itemInstance.id,
      conceptIds: itemInstance.conceptIds,
      reviewDue: itemInstance.reviewDue,
      score: attempt.score,
      at: attempt.submittedAt,
    })
    .from(attempt)
    .innerJoin(itemInstance, eq(attempt.itemInstanceId, itemInstance.id))
    .where(
      and(
        eq(itemInstance.learnerId, learnerId),
        eq(itemInstance.role, "recall"),
        isNull(itemInstance.replaces),
        isNull(itemInstance.voidedAt),
      ),
    )
    .orderBy(asc(attempt.submittedAt));
  const seen = new Set<string>();
  const out = new Map<string, RecallAnswer[]>();
  for (const r of rows) {
    if (seen.has(r.instanceId)) continue;
    seen.add(r.instanceId);
    const concept = r.conceptIds[0];
    if (!concept) continue;
    const answer = { at: r.at, right: isRightFirstTime(r.score), due: r.reviewDue === true };
    out.set(concept, [...(out.get(concept) ?? []), answer]);
  }
  return out;
}
