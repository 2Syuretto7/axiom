/**
 * The database side of learning: progress, practice sets, answers and the
 * Learn decisions. Free of Next.js, so it is tested against PGlite.
 *
 * Only the first answer to an item moves the mastery estimate. Later tries
 * are recorded, but a learner who answers again after seeing what was wrong
 * is no longer telling us what they knew.
 */
import { and, asc, count, desc, eq, gte, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import type { Answer, AnswerSpec, CheckResult } from "@/lib/assess/answers";
import type { ItemInfo } from "@/lib/content/load";
import {
  attempt,
  conceptState,
  itemInstance,
  learnDecision,
  learner,
  lessonProgress,
  practiceSet,
  type LearnerSettings,
} from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import type { Decision, LearnerSnapshot, LessonState } from "./engine";
import {
  applyAttempt,
  applyReview,
  creditedScore,
  dueAt,
  freshProgress,
  type ConceptProgress,
  type TypicalDifficulty,
} from "./mastery";
import { chooseItems, type SetPurpose } from "./select";
import { DEFAULT_TIME_ZONE, isTimeZone, startOfDay } from "./time";

export const DEFAULT_DAILY_NEW_LESSONS = 2;
/** Longest time an answer is credited with: beyond this the learner had stepped away. */
const MAX_DURATION_MS = 30 * 60 * 1000;

/** What an item instance keeps on the server: never sent to the browser as is. */
export type ItemKey = {
  answer: AnswerSpec;
  hints: string[];
  solution: string;
  difficulty: number;
  seconds: number | null;
  concept: string;
};
export type ItemPrompt = { text: string };

export class NotFound extends Error {}
export class NotAllowed extends Error {}

// ---------------------------------------------------------------------------
// Progress

type ConceptRow = typeof conceptState.$inferSelect;

function toProgress(row: ConceptRow): ConceptProgress {
  return {
    fluencyTheta: row.fluencyTheta,
    reasoningTheta: row.reasoningTheta,
    fluencyAttempts: row.fluencyAttempts,
    reasoningAttempts: row.reasoningAttempts,
    recentHints: row.recentHints,
    memory:
      row.stability !== null && row.difficulty !== null && row.lastReviewedAt
        ? {
            stability: row.stability,
            difficulty: row.difficulty,
            lastReviewedAt: row.lastReviewedAt,
          }
        : null,
    masteredAt: row.masteredAt,
  };
}

function fromProgress(p: ConceptProgress, now: Date) {
  return {
    fluencyTheta: p.fluencyTheta,
    reasoningTheta: p.reasoningTheta,
    fluencyAttempts: p.fluencyAttempts,
    reasoningAttempts: p.reasoningAttempts,
    recentHints: p.recentHints,
    stability: p.memory?.stability ?? null,
    difficulty: p.memory?.difficulty ?? null,
    lastReviewedAt: p.memory?.lastReviewedAt ?? null,
    dueAt: p.memory ? dueAt(p.memory) : null,
    masteredAt: p.masteredAt,
    updatedAt: now,
  };
}

export async function loadProgress(
  db: AppDb,
  learnerId: string,
): Promise<Map<string, ConceptProgress>> {
  const rows = await db.select().from(conceptState).where(eq(conceptState.learnerId, learnerId));
  return new Map(rows.map((r) => [r.conceptId, toProgress(r)]));
}

async function saveProgress(
  db: AppDb,
  learnerId: string,
  conceptId: string,
  p: ConceptProgress,
  now: Date,
) {
  const values = fromProgress(p, now);
  await db
    .insert(conceptState)
    .values({ learnerId, conceptId, ...values })
    .onConflictDoUpdate({ target: [conceptState.learnerId, conceptState.conceptId], set: values });
}

export async function learnerSettings(db: AppDb, learnerId: string): Promise<LearnerSettings> {
  const [row] = await db
    .select({ settings: learner.settings })
    .from(learner)
    .where(eq(learner.id, learnerId));
  return row?.settings ?? {};
}

/** Remembers the browser's time zone, so that "today" starts at the learner's midnight. */
export async function saveTimeZone(db: AppDb, learnerId: string, timeZone: unknown) {
  if (!isTimeZone(timeZone)) return;
  await db
    .update(learner)
    .set({ settings: sql`${learner.settings} || ${JSON.stringify({ timeZone })}::jsonb` })
    .where(
      and(
        eq(learner.id, learnerId),
        sql`${learner.settings}->>'timeZone' is distinct from ${timeZone}`,
      ),
    );
}

function countSets(sets: string[][]): Map<string, number> {
  const out = new Map<string, number>();
  for (const ids of sets) for (const c of ids) out.set(c, (out.get(c) ?? 0) + 1);
  return out;
}

export async function loadSnapshot(
  db: AppDb,
  learnerId: string,
  now = new Date(),
): Promise<LearnerSnapshot> {
  const settings = await learnerSettings(db, learnerId);
  const today = startOfDay(now, settings.timeZone ?? DEFAULT_TIME_ZONE);

  const [progress, lessonRows, open, setCounts, todayRows] = await Promise.all([
    loadProgress(db, learnerId),
    db.select().from(lessonProgress).where(eq(lessonProgress.learnerId, learnerId)),
    db
      .select()
      .from(practiceSet)
      .where(and(eq(practiceSet.learnerId, learnerId), isNull(practiceSet.completedAt)))
      .orderBy(desc(practiceSet.createdAt))
      .limit(1),
    db
      .select({ conceptIds: practiceSet.conceptIds })
      .from(practiceSet)
      .where(and(eq(practiceSet.learnerId, learnerId), isNotNull(practiceSet.completedAt))),
    db
      .select({ n: count() })
      .from(lessonProgress)
      .where(and(eq(lessonProgress.learnerId, learnerId), gte(lessonProgress.startedAt, today))),
  ]);

  const lessons = new Map<string, LessonState>(
    lessonRows.map((r) => [
      r.lessonId,
      { status: r.status, startedAt: r.startedAt, completedAt: r.completedAt },
    ]),
  );
  const openRow = open[0];
  return {
    now,
    progress,
    lessons,
    openSet: openRow
      ? {
          id: openRow.id,
          context: openRow.context,
          lessonId: openRow.lessonId,
          conceptIds: openRow.conceptIds,
        }
      : null,
    setsByConcept: countSets(setCounts.map((r) => r.conceptIds)),
    newLessonsToday: todayRows[0]?.n ?? 0,
    dailyNewLessons: settings.dailyNewLessons ?? DEFAULT_DAILY_NEW_LESSONS,
  };
}

// ---------------------------------------------------------------------------
// Decisions and lessons

export async function recordDecision(db: AppDb, learnerId: string, d: Decision, now = new Date()) {
  const lessonId =
    d.action === "lesson"
      ? d.lessonId
      : d.action === "resume" && d.kind === "lesson"
        ? d.lessonId
        : null;
  await db.insert(learnDecision).values({
    learnerId,
    action: d.action,
    lessonId,
    previousLessonId: d.action === "lesson" ? d.previousLessonId : null,
    reason: d.reason,
    scores:
      d.action === "lesson"
        ? d.scores
        : d.action === "review"
          ? { purpose: d.purpose, conceptIds: d.conceptIds }
          : null,
    decidedAt: now,
  });
}

export async function startLesson(
  db: AppDb,
  learnerId: string,
  lesson: { id: string; version: number },
  now = new Date(),
) {
  await db
    .insert(lessonProgress)
    .values({
      learnerId,
      lessonId: lesson.id,
      contentVersion: String(lesson.version),
      status: "started",
      startedAt: now,
    })
    .onConflictDoNothing();
}

export async function lessonStatus(db: AppDb, learnerId: string, lessonId: string) {
  const [row] = await db
    .select({ status: lessonProgress.status })
    .from(lessonProgress)
    .where(and(eq(lessonProgress.learnerId, learnerId), eq(lessonProgress.lessonId, lessonId)));
  return row?.status ?? null;
}

// ---------------------------------------------------------------------------
// Practice sets

export type SetRequest = {
  context: "lesson" | "review";
  purpose: SetPurpose;
  lessonId: string | null;
  conceptIds: string[];
};

export async function openSet(db: AppDb, learnerId: string) {
  const [row] = await db
    .select()
    .from(practiceSet)
    .where(and(eq(practiceSet.learnerId, learnerId), isNull(practiceSet.completedAt)))
    .orderBy(desc(practiceSet.createdAt))
    .limit(1);
  return row ?? null;
}

/**
 * Starts a practice set and serves its items. Returns null when there is
 * nothing to practise. Any other open set is closed first: Axiom keeps one
 * set open at a time.
 */
export async function createPracticeSet(
  db: AppDb,
  learnerId: string,
  request: SetRequest,
  deps: {
    itemsByConcept: Map<string, ItemInfo[]>;
    typical: Map<string, TypicalDifficulty>;
    random?: () => number;
  },
  now = new Date(),
): Promise<string | null> {
  const [served, progress] = await Promise.all([
    db
      .select({ templateId: itemInstance.templateId, n: count() })
      .from(itemInstance)
      .where(eq(itemInstance.learnerId, learnerId))
      .groupBy(itemInstance.templateId),
    loadProgress(db, learnerId),
  ]);
  const items = chooseItems({
    purpose: request.purpose,
    conceptIds: request.conceptIds,
    itemsByConcept: deps.itemsByConcept,
    served: new Map(served.map((s) => [s.templateId, s.n])),
    progress,
    typical: deps.typical,
    random: deps.random,
  });
  if (items.length === 0) return null;

  return db.transaction(async (tx) => {
    await tx
      .update(practiceSet)
      .set({ completedAt: now })
      .where(and(eq(practiceSet.learnerId, learnerId), isNull(practiceSet.completedAt)));
    const [set] = await tx
      .insert(practiceSet)
      .values({
        learnerId,
        context: request.context,
        lessonId: request.lessonId,
        conceptIds: request.conceptIds,
        createdAt: now,
      })
      .returning({ id: practiceSet.id });
    await tx.insert(itemInstance).values(
      items.map((item, position) => {
        const key: ItemKey = {
          answer: item.answer,
          hints: item.hints,
          solution: item.solution,
          difficulty: item.difficulty,
          seconds: item.seconds ?? null,
          concept: item.concept,
        };
        const prompt: ItemPrompt = { text: item.prompt };
        return {
          learnerId,
          templateId: item.id,
          conceptIds: [item.concept, ...item.also],
          mode: item.mode,
          kind: item.answer.kind,
          source: "template" as const,
          generatorVersion: "1",
          prompt,
          key,
          context: request.context,
          lessonId: request.lessonId,
          practiceSetId: set.id,
          position,
          createdAt: now,
        };
      }),
    );
    return set.id;
  });
}

export type SetItemState = {
  instanceId: string;
  templateId: string;
  position: number;
  mode: "fluency" | "reasoning";
  prompt: ItemPrompt;
  key: ItemKey;
  hintsShown: number;
  attempts: number;
  /** The credited score of the first answer, once there is one. */
  firstScore: number | null;
  solved: boolean;
  revealed: boolean;
};

export type SetState = {
  id: string;
  context: "lesson" | "review";
  lessonId: string | null;
  conceptIds: string[];
  createdAt: Date;
  completedAt: Date | null;
  items: SetItemState[];
};

export async function readSet(
  db: AppDb,
  learnerId: string,
  setId: string,
): Promise<SetState | null> {
  const [set] = await db
    .select()
    .from(practiceSet)
    .where(and(eq(practiceSet.id, setId), eq(practiceSet.learnerId, learnerId)));
  if (!set) return null;
  const instances = await db
    .select()
    .from(itemInstance)
    .where(eq(itemInstance.practiceSetId, setId))
    .orderBy(asc(itemInstance.position));
  const attempts = instances.length
    ? await db
        .select({
          itemInstanceId: attempt.itemInstanceId,
          score: attempt.score,
          submittedAt: attempt.submittedAt,
        })
        .from(attempt)
        .where(
          inArray(
            attempt.itemInstanceId,
            instances.map((i) => i.id),
          ),
        )
        .orderBy(asc(attempt.submittedAt))
    : [];
  return {
    id: set.id,
    context: set.context,
    lessonId: set.lessonId,
    conceptIds: set.conceptIds,
    createdAt: set.createdAt,
    completedAt: set.completedAt,
    items: instances.map((i) => {
      const mine = attempts.filter((a) => a.itemInstanceId === i.id);
      return {
        instanceId: i.id,
        templateId: i.templateId,
        position: i.position ?? 0,
        mode: i.mode,
        prompt: i.prompt as ItemPrompt,
        key: i.key as ItemKey,
        hintsShown: i.hintsShown,
        attempts: mine.length,
        firstScore: mine[0]?.score ?? null,
        solved: i.solvedAt !== null,
        revealed: i.revealedAt !== null,
      };
    }),
  };
}

type Tx = Parameters<Parameters<AppDb["transaction"]>[0]>[0];

/** Locks an item of an open set for this learner, or refuses. */
async function lockOpenItem(tx: Tx, learnerId: string, instanceId: string) {
  const [row] = await tx
    .select({ instance: itemInstance, setCompletedAt: practiceSet.completedAt })
    .from(itemInstance)
    .innerJoin(practiceSet, eq(itemInstance.practiceSetId, practiceSet.id))
    .where(and(eq(itemInstance.id, instanceId), eq(itemInstance.learnerId, learnerId)))
    .for("update", { of: itemInstance });
  if (!row) throw new NotFound("No such item");
  if (row.setCompletedAt) throw new NotAllowed("This practice set is finished");
  return row.instance;
}

/** Shows the next hint. Returns every hint shown so far. */
export async function revealHint(
  db: AppDb,
  learnerId: string,
  instanceId: string,
): Promise<string[]> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, learnerId, instanceId);
    const key = instance.key as ItemKey;
    if (instance.solvedAt || instance.revealedAt) return key.hints.slice(0, instance.hintsShown);
    const shown = Math.min(key.hints.length, instance.hintsShown + 1);
    if (shown !== instance.hintsShown) {
      await tx
        .update(itemInstance)
        .set({ hintsShown: shown })
        .where(eq(itemInstance.id, instanceId));
    }
    return key.hints.slice(0, shown);
  });
}

export type Submission = {
  result: CheckResult;
  /** True when this was the first answer, the one that counts. */
  first: boolean;
  solved: boolean;
  /** Shown once the item is solved. */
  solution: string | null;
  setFinished: boolean;
};

export async function submitAnswer(
  db: AppDb,
  learnerId: string,
  instanceId: string,
  answer: Answer,
  durationMs: number | null,
  deps: {
    check: (spec: AnswerSpec, answer: Answer) => CheckResult;
    typical: Map<string, TypicalDifficulty>;
  },
  now = new Date(),
): Promise<Submission> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, learnerId, instanceId);
    const key = instance.key as ItemKey;
    if (instance.solvedAt || instance.revealedAt) throw new NotAllowed("This item is finished");

    const result = deps.check(key.answer, answer);
    const [{ n: before }] = await tx
      .select({ n: count() })
      .from(attempt)
      .where(eq(attempt.itemInstanceId, instanceId));
    const first = before === 0;
    const duration =
      durationMs !== null && Number.isFinite(durationMs)
        ? Math.round(Math.max(0, Math.min(MAX_DURATION_MS, durationMs)))
        : null;
    const score = creditedScore({
      score: result.score,
      hintLevel: instance.hintsShown,
      mode: instance.mode,
      durationMs: duration,
      targetSeconds: key.seconds,
    });

    await tx.insert(attempt).values({
      learnerId,
      itemInstanceId: instanceId,
      answer,
      score,
      outcome: result.correct ? "correct" : result.score > 0 ? "partial" : "incorrect",
      hintLevel: Math.min(3, instance.hintsShown),
      grader: "exact",
      durationMs: duration,
      submittedAt: now,
    });

    if (first) {
      const [row] = await tx
        .select()
        .from(conceptState)
        .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, key.concept)))
        .for("update");
      const progress = row ? toProgress(row) : freshProgress();
      const typical = deps.typical.get(key.concept) ?? { fluency: 0, reasoning: 0 };
      const next = applyAttempt(
        progress,
        { mode: instance.mode, difficulty: key.difficulty, score, hintLevel: instance.hintsShown },
        typical,
        now,
      );
      await saveProgress(tx, learnerId, key.concept, next, now);
    }

    let setFinished = false;
    if (result.correct) {
      await tx.update(itemInstance).set({ solvedAt: now }).where(eq(itemInstance.id, instanceId));
      setFinished = await finishIfDone(tx, learnerId, instance.practiceSetId!, now);
    }
    return {
      result: { ...result, score },
      first,
      solved: result.correct,
      solution: result.correct ? key.solution : null,
      setFinished,
    };
  });
}

/** After at least one answer, the worked solution can be shown, and the item is closed. */
export async function revealSolution(
  db: AppDb,
  learnerId: string,
  instanceId: string,
  now = new Date(),
): Promise<{ solution: string; setFinished: boolean }> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, learnerId, instanceId);
    const key = instance.key as ItemKey;
    if (instance.solvedAt || instance.revealedAt)
      return { solution: key.solution, setFinished: false };
    const [{ n }] = await tx
      .select({ n: count() })
      .from(attempt)
      .where(eq(attempt.itemInstanceId, instanceId));
    if (n === 0) throw new NotAllowed("Answer once before seeing the solution");
    await tx.update(itemInstance).set({ revealedAt: now }).where(eq(itemInstance.id, instanceId));
    const setFinished = await finishIfDone(tx, learnerId, instance.practiceSetId!, now);
    return { solution: key.solution, setFinished };
  });
}

/**
 * Closes a set once every item is solved or revealed. Concepts that were
 * already mastered when the set began count it as a review of memory, once,
 * from the mean of their first answers; a lesson's set completes the lesson.
 */
async function finishIfDone(tx: Tx, learnerId: string, setId: string, now: Date): Promise<boolean> {
  const instances = await tx
    .select({
      id: itemInstance.id,
      key: itemInstance.key,
      solvedAt: itemInstance.solvedAt,
      revealedAt: itemInstance.revealedAt,
    })
    .from(itemInstance)
    .where(eq(itemInstance.practiceSetId, setId));
  if (instances.some((i) => !i.solvedAt && !i.revealedAt)) return false;

  const [set] = await tx
    .update(practiceSet)
    .set({ completedAt: now })
    .where(and(eq(practiceSet.id, setId), isNull(practiceSet.completedAt)))
    .returning();
  if (!set) return false;

  const attempts = await tx
    .select({ itemInstanceId: attempt.itemInstanceId, score: attempt.score })
    .from(attempt)
    .where(
      inArray(
        attempt.itemInstanceId,
        instances.map((i) => i.id),
      ),
    )
    .orderBy(asc(attempt.submittedAt));
  const firstScore = new Map<string, number>();
  for (const a of attempts)
    if (!firstScore.has(a.itemInstanceId)) firstScore.set(a.itemInstanceId, a.score);

  for (const conceptId of set.conceptIds) {
    const [row] = await tx
      .select()
      .from(conceptState)
      .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, conceptId)))
      .for("update");
    if (!row?.masteredAt || row.masteredAt >= set.createdAt) continue;
    const scores = instances
      .filter((i) => (i.key as ItemKey).concept === conceptId)
      .map((i) => firstScore.get(i.id) ?? 0);
    if (scores.length === 0) continue;
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    await saveProgress(tx, learnerId, conceptId, applyReview(toProgress(row), mean, now), now);
  }

  if (set.context === "lesson" && set.lessonId) {
    await tx
      .update(lessonProgress)
      .set({ status: "completed", completedAt: now })
      .where(
        and(
          eq(lessonProgress.learnerId, learnerId),
          eq(lessonProgress.lessonId, set.lessonId),
          eq(lessonProgress.status, "started"),
        ),
      );
  }
  return true;
}

/** How many concepts are mastered, for the home page. */
export async function masteredCount(db: AppDb, learnerId: string): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(conceptState)
    .where(and(eq(conceptState.learnerId, learnerId), isNotNull(conceptState.masteredAt)));
  return row?.n ?? 0;
}
