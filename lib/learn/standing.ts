/**
 * Where a learner stands on the ladder (./ladder): each idea's five stages
 * and whether it is mastered, and each lesson's state. Worked out from what
 * is already kept, never stored: Practice from concept_state, Theory from
 * lesson_progress, Recall from the recall questions' first answers, and the
 * capstones from their submissions.
 */
import { and, asc, eq, isNull } from "drizzle-orm";
import { capstoneProgress } from "@/lib/capstone/store";
import { attempt, itemInstance } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import type { EngineGraph, LearnerSnapshot } from "./engine";
import {
  ideaMastered,
  isRightFirstTime,
  lessonMastery,
  masteredAt,
  RECALL,
  recallState,
  stages,
  windowOpen,
  type IdeaFacts,
  type LessonMastery,
  type RecallAnswer,
  type Stage,
} from "./ladder";
import { MASTERY, memoryNow } from "./mastery";
import { learnerSettings } from "./store";
import { DEFAULT_TIME_ZONE, isTimeZone } from "./time";

export type IdeaStanding = {
  facts: IdeaFacts;
  stages: Stage[];
  mastered: boolean;
  masteredAt: Date | null;
  /**
   * A recall is wanted now: its window is open, or, past Recall, its spaced
   * review is due, when a miss would take Recall away.
   */
  reviewDue: boolean;
};

export type Standing = {
  timeZone: string;
  ideas: Map<string, IdeaStanding>;
  lessons: Map<string, LessonMastery>;
};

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

/** The ladder for every idea in the graph, and the state of every lesson. Pure. */
export function standingOf({
  graph,
  snapshot,
  recall,
  timeZone,
}: {
  graph: EngineGraph;
  snapshot: Pick<LearnerSnapshot, "now" | "progress" | "lessons" | "capstones">;
  recall: Map<string, RecallAnswer[]>;
  timeZone: string;
}): Standing {
  const { now } = snapshot;
  const capstone = (kind: "mini" | "full", id: string) => {
    const c = (graph.capstones ?? []).find((x) => x.kind === kind && x.closes.includes(id));
    if (!c) return null;
    const st = snapshot.capstones?.get(c.id);
    return { passedAt: st?.passed ? (st.passedAt ?? now) : null };
  };
  const ideas = new Map<string, IdeaStanding>();
  for (const id of graph.concepts.keys()) {
    const p = snapshot.progress.get(id);
    const lesson = graph.lessons.find((l) => l.teaches.includes(id));
    const lessonState = lesson ? snapshot.lessons.get(lesson.id) : undefined;
    const practisedAt = p?.practisedAt ?? null;
    const facts: IdeaFacts = {
      theoryAt: lessonState?.status === "completed" ? lessonState.completedAt : null,
      practisedAt,
      recall: recallState(practisedAt, recall.get(id) ?? [], timeZone),
      mini: capstone("mini", id),
      capstone: capstone("full", id),
    };
    const memoryDue = !!practisedAt && memoryNow(p?.memory ?? null, now) <= MASTERY.reviewAt;
    ideas.set(id, {
      facts,
      stages: stages(facts),
      mastered: ideaMastered(facts),
      masteredAt: masteredAt(facts),
      // Before Recall is passed, only an open window makes a recall count; past it, a due review.
      reviewDue:
        windowOpen(facts.recall, now) || (facts.recall.passed >= RECALL.needed && memoryDue),
    });
  }
  const mastered = (id: string) => ideas.get(id)?.mastered ?? false;
  const lessons = new Map(
    graph.lessons.map((l) => [
      l.id,
      lessonMastery(snapshot.lessons.get(l.id)?.status === "completed", l.teaches, mastered),
    ]),
  );
  return { timeZone, ideas, lessons };
}

/** The learner's time zone, or the default when none is kept. */
export async function timeZoneOf(db: AppDb, learnerId: string): Promise<string> {
  const { timeZone } = await learnerSettings(db, learnerId);
  return timeZone && isTimeZone(timeZone) ? timeZone : DEFAULT_TIME_ZONE;
}

/** Where the learner stands, given the snapshot Learn already loaded. */
export async function loadStanding(
  db: AppDb,
  learnerId: string,
  graph: EngineGraph,
  snapshot: Pick<LearnerSnapshot, "now" | "progress" | "lessons" | "capstones">,
): Promise<Standing> {
  const [recall, timeZone, capstones] = await Promise.all([
    loadRecallAnswers(db, learnerId),
    timeZoneOf(db, learnerId),
    snapshot.capstones ? Promise.resolve(snapshot.capstones) : capstoneProgress(db, learnerId),
  ]);
  return standingOf({ graph, snapshot: { ...snapshot, capstones }, recall, timeZone });
}
