/**
 * The database side of learning: progress, practice sets, answers and the
 * Learn decisions. Free of Next.js, so it is tested against PGlite.
 *
 * Only the first answer to an item moves the mastery estimate. Later tries
 * are recorded, but a learner who answers again after seeing what was wrong
 * is no longer telling us what they knew.
 */
import { and, asc, count, desc, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import type { Answer, AnswerSpec, CheckResult, TypedSpec } from "@/lib/assess/answers";
import { asServed } from "@/lib/assess/choices";
import type { Grade, StoredGrading } from "@/lib/assess/grade";
import { fingerprint } from "@/lib/assess/variants/fingerprint";
import { capstoneProgress } from "@/lib/capstone/store";
import { asWritten, freshFor, type Concrete } from "@/lib/assess/variants/fresh";
import type { ItemInfo } from "@/lib/content/load";
import {
  attempt,
  conceptState,
  itemInstance,
  learnDecision,
  learner,
  lessonProgress,
  practiceSet,
  problemReport,
  variant,
  type LearnerSettings,
} from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import type { Decision, LearnerSnapshot, LessonState } from "./engine";
import {
  applyAttempt,
  applyCorrection,
  applyReview,
  creditedScore,
  isOverTime,
  targetSeconds,
  dueAt,
  firstMemory,
  freshProgress,
  MASTERY,
  memoryNow,
  withdrawAttempt,
  type ConceptProgress,
  type TypicalDifficulty,
} from "./mastery";
import { cleanPractice } from "./ladder";
import { loadRecallAnswers } from "./recall-answers";
import { chooseRecalls, recallLanes, recallMode, recallRound } from "./review";
import { chooseItems, type SetPurpose } from "./select";
import { isClosed, isMissedRecall, isSettled, needingFreshQuestion, type Role } from "./settle";
import { DEFAULT_TIME_ZONE, isTimeZone } from "./time";

/** Longest time an answer is credited with: beyond this the learner had stepped away. */
const MAX_DURATION_MS = 30 * 60 * 1000;

/** What an item instance keeps on the server: never sent to the browser as is. */
export type ItemKey = {
  /** What the learner answers: for a fluency question, a choice of four. */
  answer: AnswerSpec;
  /** A fluency question served as a choice: the typed answer it was written with. */
  typed?: TypedSpec;
  hints: string[];
  solution: string;
  difficulty: number;
  /** A quick question's target time: every choice and short answer has one, a long answer none. */
  seconds: number | null;
  concept: string;
};
export type ItemPrompt = { text: string };

/** The question as typed, for fingerprinting a row from before fingerprints were kept. */
const writtenAnswer = (key: ItemKey) => key.typed ?? key.answer;

/**
 * The key and kind a chosen question is served with. A fluency question
 * with a typed answer is served as a choice of four (lib/assess/choices.ts);
 * the item's named mistakes fit only the question as written, not a variant.
 */
function servedKey(c: Concrete): { kind: string; key: ItemKey } {
  const { answer, typed } = asServed({
    mode: c.item.mode,
    answer: c.answer,
    wrong: c.generatorVersion === "template" ? c.item.wrong : undefined,
    fingerprint: c.fingerprint,
  });
  return {
    kind: answer.kind,
    key: {
      answer,
      ...(typed ? { typed } : {}),
      hints: c.hints,
      solution: c.solution,
      difficulty: c.item.difficulty,
      seconds: c.item.seconds ?? null,
      concept: c.item.concept,
    },
  };
}

export class NotFound extends Error {}
export class NotAllowed extends Error {}
/** A quick question asked about before its Start was pressed. */
export class NotStarted extends NotAllowed {}

/** A marked answer, by code or by the rubric grader. */
export type Marked = {
  result: CheckResult;
  grader: "exact" | "rubric";
  graderModel?: string | null;
  /** Kept with the attempt: for written answers, the grading in full. */
  feedback?: unknown;
  /** Concepts a criterion scored zero on: mastered ones come back for review. */
  weakConcepts?: string[];
};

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
    practisedAt: row.practisedAt,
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
    practisedAt: p.practisedAt,
    // Under its old name too, so that a rollback to the code before the ladder still reads it.
    masteredAt: p.practisedAt,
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

/** The learner's time zone, or the default when none is kept. */
export const zoneOf = (settings: LearnerSettings) =>
  settings.timeZone && isTimeZone(settings.timeZone) ? settings.timeZone : DEFAULT_TIME_ZONE;

/** Remembers the browser's time zone, so that the dates Axiom shows are the learner's own. */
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
  const [progress, lessonRows, open, setCounts, capstones, recall, settings] = await Promise.all([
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
    capstoneProgress(db, learnerId, now),
    loadRecallAnswers(db, learnerId),
    learnerSettings(db, learnerId),
  ]);
  // Ideas whose recall is wanted now, for Learn to open a set when nothing else would.
  const { due: recallDue } = recallLanes({
    progress,
    recall,
    timeZone: zoneOf(settings),
    lessonConcepts: [],
    typical: new Map(),
    now,
  });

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
    capstones,
    recallDue,
  };
}

// ---------------------------------------------------------------------------
// Decisions and lessons

export async function recordDecision(db: AppDb, learnerId: string, d: Decision, now = new Date()) {
  const lessonId =
    d.action === "lesson" || d.action === "review"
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
          : d.action === "milestone"
            ? { capstoneId: d.capstoneId, resume: d.resume }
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
  /**
   * A set on a lesson's page opens with five recall questions on earlier
   * ideas (./review): every idea but these, the lesson's own.
   */
  reviewsBesides?: string[];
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
  const [served, progress, seen, recallAnswers, settings] = await Promise.all([
    db
      .select({ templateId: itemInstance.templateId, n: count() })
      .from(itemInstance)
      .where(eq(itemInstance.learnerId, learnerId))
      .groupBy(itemInstance.templateId),
    loadProgress(db, learnerId),
    db
      .select({
        fingerprint: itemInstance.fingerprint,
        prompt: itemInstance.prompt,
        key: itemInstance.key,
      })
      .from(itemInstance)
      .where(eq(itemInstance.learnerId, learnerId)),
    request.reviewsBesides ? loadRecallAnswers(db, learnerId) : Promise.resolve(new Map()),
    learnerSettings(db, learnerId),
  ]);
  const servedCounts = new Map(served.map((s) => [s.templateId, s.n]));
  const practice = chooseItems({
    purpose: request.purpose,
    conceptIds: request.conceptIds,
    itemsByConcept: deps.itemsByConcept,
    served: servedCounts,
    progress,
    typical: deps.typical,
    random: deps.random,
  });
  if (practice.length === 0) return null;
  // Every question served so far, by fingerprint; older rows are fingerprinted here.
  const servedPrints = new Set(
    seen.map(
      (r) =>
        r.fingerprint ??
        fingerprint((r.prompt as ItemPrompt).text, writtenAnswer(r.key as ItemKey)),
    ),
  );
  const random = deps.random ?? Math.random;

  // The recall questions come first, before the lesson's own: the due and the
  // weak earlier ideas, each a question never served before.
  const round = request.reviewsBesides
    ? recallRound(
        recallLanes({
          progress,
          recall: recallAnswers,
          timeZone: zoneOf(settings),
          lessonConcepts: request.reviewsBesides,
          typical: deps.typical,
          now,
        }),
      )
    : [];
  const roundTemplates = round.flatMap((c) => (deps.itemsByConcept.get(c) ?? []).map((i) => i.id));
  const practiceFresh = request.context === "review";
  // A lesson's first practice serves its questions as written; everything else serves fresh variants.
  const poolIds = [...roundTemplates, ...(practiceFresh ? practice.map((i) => i.id) : [])];
  const pool =
    poolIds.length > 0
      ? await db
          .select()
          .from(variant)
          .where(and(inArray(variant.templateId, poolIds), eq(variant.status, "ready")))
          .orderBy(asc(variant.createdAt))
      : [];
  const poolFor = (item: ItemInfo) =>
    pool
      .filter((v) => v.templateId === item.id)
      .map((v) => ({ ...v, answer: v.answer as AnswerSpec }));
  const recalls = chooseRecalls({
    round,
    modeOf: (c) => recallMode(progress.get(c), deps.typical.get(c)),
    itemsByConcept: deps.itemsByConcept,
    served: servedCounts,
    random,
    fresh: (item) => {
      const c = freshFor(item, { served: servedPrints, pool: poolFor(item), random });
      if (c.repeat) return null;
      // Taken now, so no later question in the set repeats it.
      servedPrints.add(c.fingerprint);
      return c;
    },
  }).map((r) => r.question);
  const owns = practice.map((item) => {
    const c = practiceFresh
      ? freshFor(item, { served: servedPrints, pool: poolFor(item), random })
      : asWritten(item);
    servedPrints.add(c.fingerprint);
    return c;
  });
  const chosen = [...recalls, ...owns];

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
        purpose: request.purpose,
        lessonId: request.lessonId,
        conceptIds: request.conceptIds,
        createdAt: now,
      })
      .returning({ id: practiceSet.id });
    await tx.insert(itemInstance).values(
      chosen.map((c, position) => {
        const item = c.item;
        const { kind, key } = servedKey(c);
        const prompt: ItemPrompt = { text: c.prompt };
        return {
          learnerId,
          templateId: item.id,
          conceptIds: [item.concept, ...item.also],
          mode: item.mode,
          kind,
          source: c.source,
          generatorVersion: c.generatorVersion,
          variantSeed: c.variantSeed,
          variantId: c.variantId,
          fingerprint: c.fingerprint,
          prompt,
          key,
          context: request.context,
          lessonId: request.lessonId,
          practiceSetId: set.id,
          position,
          role: (position < recalls.length ? "recall" : "own") as Role,
          createdAt: now,
        };
      }),
    );
    const used = chosen.flatMap((c) => (c.variantId ? [c.variantId] : []));
    if (used.length) {
      await tx
        .update(variant)
        .set({ status: "served", servedAt: now })
        .where(inArray(variant.id, used));
    }
    return set.id;
  });
}

export type SetItemState = {
  instanceId: string;
  templateId: string;
  position: number;
  /** A recall question on an earlier idea, or one of the set's own. */
  role: Role;
  /** Served in place of this question, after its solution was shown. */
  replaces: string | null;
  mode: "fluency" | "reasoning";
  prompt: ItemPrompt;
  key: ItemKey;
  hintsShown: number;
  attempts: number;
  /** The credited score of the first answer, once there is one. */
  firstScore: number | null;
  /** The first answer was right, whatever its credit. */
  firstCorrect: boolean | null;
  /** How long the first answer took: for a quick question, from its Start, on the server. */
  firstDurationMs: number | null;
  /** When Start was pressed on a quick question. */
  startedAt: Date | null;
  /** A quick question not yet started: its prompt is not the learner's to see. */
  covered: boolean;
  /** The latest answer, as sent, so a finished question can show it again. */
  lastAnswer: unknown;
  solved: boolean;
  revealed: boolean;
  /** Reported as a problem and set aside. */
  voided: boolean;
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

/** The newest practice set started from a lesson, open or finished, if there is one. */
export async function latestLessonSetId(
  db: AppDb,
  learnerId: string,
  lessonId: string,
): Promise<string | null> {
  const [row] = await db
    .select({ id: practiceSet.id })
    .from(practiceSet)
    .where(and(eq(practiceSet.learnerId, learnerId), eq(practiceSet.lessonId, lessonId)))
    .orderBy(desc(practiceSet.createdAt))
    .limit(1);
  return row?.id ?? null;
}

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
          answer: attempt.answer,
          durationMs: attempt.durationMs,
          outcome: attempt.outcome,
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
        role: i.role,
        replaces: i.replaces,
        mode: i.mode,
        prompt: i.prompt as ItemPrompt,
        key: i.key as ItemKey,
        hintsShown: i.hintsShown,
        attempts: mine.length,
        firstScore: mine[0]?.score ?? null,
        firstCorrect: mine[0] ? mine[0].outcome === "correct" : null,
        firstDurationMs: mine[0]?.durationMs ?? null,
        startedAt: i.startedAt,
        covered: isCovered(i, mine.length),
        lastAnswer: mine.at(-1)?.answer ?? null,
        solved: i.solvedAt !== null,
        revealed: i.revealedAt !== null,
        voided: i.voidedAt !== null,
      };
    }),
  };
}

type Tx = Parameters<Parameters<AppDb["transaction"]>[0]>[0];

/** Solved, shown, or set aside as faulty: it takes no more answers. */
const isFinished = (i: { solvedAt: Date | null; revealedAt: Date | null; voidedAt: Date | null }) =>
  isClosed({
    solved: i.solvedAt !== null,
    revealed: i.revealedAt !== null,
    voided: i.voidedAt !== null,
  });

/**
 * A quick (System One) question is timed, and covered until Start: a choice,
 * or a short typed answer, which carries its target. A long answer (System
 * Two) has none. A short answer served before short answers were timed
 * carries none either, and keeps the pace it was served with: untimed.
 */
export const isTimed = (i: { mode: "fluency" | "reasoning"; key: unknown }) =>
  i.mode === "fluency" || (i.key as ItemKey).seconds != null;

/**
 * Still covered: a quick question whose Start has not been pressed. One
 * answered before questions had a Start button is not, since it was seen.
 */
export const isCovered = (
  i: { mode: "fluency" | "reasoning"; key: unknown; startedAt: Date | null },
  attempts: number,
) => isTimed(i) && i.startedAt === null && attempts === 0;

/** Refuses anything but Start on a covered question: hints, the solution or a report would uncover it. */
async function requireStarted(tx: Tx, instance: InstanceRow) {
  if (!isTimed(instance) || instance.startedAt !== null) return;
  const [{ n }] = await tx
    .select({ n: count() })
    .from(attempt)
    .where(eq(attempt.itemInstanceId, instance.id));
  if (isCovered(instance, n)) throw new NotStarted("Press Start first");
}

/**
 * Start, on a quick question: uncovers it and starts its clock, once.
 * Pressed again, as after a reload, it keeps the first press, so leaving
 * the page never stops the clock or starts it afresh.
 */
export async function startItem(
  db: AppDb,
  learnerId: string,
  instanceId: string,
  now = new Date(),
): Promise<{ startedAt: Date; seconds: number; prompt: ItemPrompt; key: ItemKey }> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, learnerId, instanceId);
    const key = instance.key as ItemKey;
    if (!isTimed(instance)) throw new NotAllowed("Only a quick question is timed");
    if (isFinished(instance)) throw new NotAllowed("This question is finished");
    const seconds = targetSeconds(key.seconds, instance.mode);
    const prompt = instance.prompt as ItemPrompt;
    if (instance.startedAt) return { startedAt: instance.startedAt, seconds, prompt, key };
    await tx.update(itemInstance).set({ startedAt: now }).where(eq(itemInstance.id, instanceId));
    return { startedAt: now, seconds, prompt, key };
  });
}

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

export type ItemPeek = {
  key: ItemKey;
  prompt: ItemPrompt;
  mode: "fluency" | "reasoning";
  kind: string;
  attempts: number;
  /** The latest answer and its grading, if there is one. */
  last: { id: string; answer: unknown; score: number; feedback: unknown; grader: string } | null;
  appealed: boolean;
};

/**
 * Reads an item of an open set without locking it, for work that must happen
 * before the answer is recorded, such as grading a written answer.
 */
export async function peekItem(
  db: AppDb,
  learnerId: string,
  instanceId: string,
): Promise<ItemPeek> {
  const [row] = await db
    .select({ instance: itemInstance, setCompletedAt: practiceSet.completedAt })
    .from(itemInstance)
    .innerJoin(practiceSet, eq(itemInstance.practiceSetId, practiceSet.id))
    .where(and(eq(itemInstance.id, instanceId), eq(itemInstance.learnerId, learnerId)));
  if (!row) throw new NotFound("No such item");
  if (row.setCompletedAt) throw new NotAllowed("This practice set is finished");
  const i = row.instance;
  if (isFinished(i)) throw new NotAllowed("This item is finished");
  const attempts = await db
    .select({
      id: attempt.id,
      answer: attempt.answer,
      score: attempt.score,
      feedback: attempt.feedback,
      grader: attempt.grader,
    })
    .from(attempt)
    .where(eq(attempt.itemInstanceId, instanceId))
    .orderBy(asc(attempt.submittedAt));
  return {
    key: i.key as ItemKey,
    prompt: i.prompt as ItemPrompt,
    mode: i.mode,
    kind: i.kind,
    attempts: attempts.length,
    last: attempts.at(-1) ?? null,
    appealed: attempts.some((a) => hasAppeal(a.feedback)),
  };
}

const hasAppeal = (feedback: unknown) =>
  typeof feedback === "object" && feedback !== null && "appeal" in feedback;

/** Shows the next hint. Returns every hint shown so far. */
export async function revealHint(
  db: AppDb,
  learnerId: string,
  instanceId: string,
): Promise<string[]> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, learnerId, instanceId);
    const key = instance.key as ItemKey;
    if (isFinished(instance)) return key.hints.slice(0, instance.hintsShown);
    await requireStarted(tx, instance);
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
  /** A quick question's first answer: how long it took from Start, against the time allowed. */
  timing: Timing | null;
  solved: boolean;
  /** Shown once the item is solved, and at once when a recall question is answered wrong. */
  solution: string | null;
  setFinished: boolean;
};

/** How long a quick question's first answer took, from Start, and the time it allowed. */
export type Timing = { durationMs: number; seconds: number; overTime: boolean };

const timingOf = (
  i: { mode: "fluency" | "reasoning"; key: unknown },
  durationMs: number | null,
): Timing | null => {
  if (!isTimed(i) || durationMs === null) return null;
  const seconds = (i.key as ItemKey).seconds;
  return {
    durationMs,
    seconds: targetSeconds(seconds, i.mode),
    overTime: isOverTime(durationMs, seconds, i.mode),
  };
};

export async function submitAnswer(
  db: AppDb,
  learnerId: string,
  instanceId: string,
  answer: Answer,
  durationMs: number | null,
  deps: {
    /** Marks the answer: code for exact kinds, or a grading already made for written ones. */
    mark: (key: ItemKey, answer: Answer) => Marked;
    typical: Map<string, TypicalDifficulty>;
  },
  now = new Date(),
): Promise<Submission> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, learnerId, instanceId);
    const key = instance.key as ItemKey;
    if (isFinished(instance)) throw new NotAllowed("This item is finished");
    await requireStarted(tx, instance);

    const marked = deps.mark(key, answer);
    const result = marked.result;
    // Hints cost credit whether they came from the Hint button or the tutor.
    const hintLevel = Math.min(3, Math.max(instance.hintsShown, instance.tutorHintLevel));
    const [{ n: before }] = await tx
      .select({ n: count() })
      .from(attempt)
      .where(eq(attempt.itemInstanceId, instanceId));
    const first = before === 0;
    // A quick question is timed here, from the press of Start: never by the browser's word.
    const measured =
      isTimed(instance) && instance.startedAt
        ? now.getTime() - instance.startedAt.getTime()
        : durationMs;
    const duration =
      measured !== null && Number.isFinite(measured)
        ? Math.round(Math.max(0, Math.min(MAX_DURATION_MS, measured)))
        : null;
    const score = creditedScore({
      score: result.score,
      hintLevel,
      mode: instance.mode,
      timed: isTimed(instance),
      durationMs: duration,
      targetSeconds: key.seconds,
    });

    await tx.insert(attempt).values({
      learnerId,
      itemInstanceId: instanceId,
      answer,
      score,
      outcome: result.correct ? "correct" : result.score > 0 ? "partial" : "incorrect",
      hintLevel,
      grader: marked.grader,
      graderModel: marked.graderModel ?? null,
      feedback: marked.feedback ?? null,
      durationMs: duration,
      submittedAt: now,
    });

    // A fresh question in place of a shown solution comes after the answer was seen: it moves nothing.
    if (first && instance.replaces === null) {
      const [row] = await tx
        .select()
        .from(conceptState)
        .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, key.concept)))
        .for("update");
      const progress = row ? toProgress(row) : freshProgress();
      if (instance.role === "recall") {
        // Whether the idea's spaced review was due: a due miss on an idea past Recall takes it away.
        const due = !!progress.practisedAt && memoryNow(progress.memory, now) <= MASTERY.reviewAt;
        await tx
          .update(itemInstance)
          .set({ reviewDue: due })
          .where(eq(itemInstance.id, instanceId));
      }
      const typical = deps.typical.get(key.concept) ?? { fluency: 0, reasoning: 0 };
      const next = applyAttempt(
        progress,
        { mode: instance.mode, difficulty: key.difficulty, score, hintLevel },
        typical,
        now,
      );
      await saveProgress(tx, learnerId, key.concept, next, now);
      await reviewWeakConcepts(tx, learnerId, marked.weakConcepts ?? [], key.concept, now);
    }

    let setFinished = false;
    if (result.correct) {
      await tx.update(itemInstance).set({ solvedAt: now }).where(eq(itemInstance.id, instanceId));
      setFinished = await finishIfDone(tx, learnerId, instance.practiceSetId!, now);
    } else if (first && instance.role === "recall") {
      // A recall question needs an answer, not a right one: this may finish the set.
      setFinished = await finishIfDone(tx, learnerId, instance.practiceSetId!, now);
    }
    const missedRecall = isMissedRecall({
      instanceId,
      role: instance.role,
      replaces: instance.replaces,
      attempts: 1,
      solved: result.correct,
      revealed: false,
      voided: false,
    });
    return {
      result: { ...result, score },
      first,
      timing: first && instance.startedAt ? timingOf(instance, duration) : null,
      solved: result.correct,
      solution: result.correct || missedRecall ? key.solution : null,
      setFinished,
    };
  });
}

export type ProblemOutcome = { setFinished: boolean };

/**
 * "Report a problem": the question is set aside and its answers stop
 * counting. The first answer's effect on ability is taken back and it no
 * longer counts as an attempt; a review that ends with it leaves it out. An AI-written variant is retired for good, and the report
 * is kept so a faulty generator or variant can be fixed.
 */
export async function reportProblem(
  db: AppDb,
  learnerId: string,
  instanceId: string,
  note: string | null,
  now = new Date(),
): Promise<ProblemOutcome> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, learnerId, instanceId);
    if (instance.voidedAt) return { setFinished: false };
    await requireStarted(tx, instance);
    const key = instance.key as ItemKey;

    await tx.update(itemInstance).set({ voidedAt: now }).where(eq(itemInstance.id, instanceId));
    await tx.insert(problemReport).values({
      learnerId,
      itemInstanceId: instanceId,
      templateId: instance.templateId,
      source: instance.source,
      generatorVersion: instance.generatorVersion,
      variantSeed: instance.variantSeed,
      variantId: instance.variantId,
      note: note?.trim().slice(0, 2000) || null,
      createdAt: now,
    });
    if (instance.variantId) {
      await tx
        .update(variant)
        .set({ status: "retired", reason: "Reported as a problem by the learner." })
        .where(eq(variant.id, instance.variantId));
    }

    const [first] = await tx
      .select({ score: attempt.score })
      .from(attempt)
      .where(eq(attempt.itemInstanceId, instanceId))
      .orderBy(asc(attempt.submittedAt))
      .limit(1);
    if (first && instance.replaces === null) {
      const [row] = await tx
        .select()
        .from(conceptState)
        .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, key.concept)))
        .for("update");
      if (row) {
        const next = withdrawAttempt(toProgress(row), {
          mode: instance.mode,
          difficulty: key.difficulty,
          score: first.score,
        });
        await saveProgress(tx, learnerId, key.concept, next, now);
      }
    }

    const setFinished = instance.practiceSetId
      ? await finishIfDone(tx, learnerId, instance.practiceSetId, now)
      : false;
    return { setFinished };
  });
}

/** Where a fresh question in place of a shown solution comes from: the practice the app serves. */
export type FreshDeps = {
  itemsByConcept: Map<string, ItemInfo[]>;
  random?: () => number;
};

/**
 * After at least one answer, the worked solution can be shown, and the item
 * is closed. In a lesson's own set, one of its own questions then has a fresh
 * question served in its place, straight after it, which must be answered
 * right before the lesson is complete.
 */
export async function revealSolution(
  db: AppDb,
  learnerId: string,
  instanceId: string,
  now = new Date(),
  opts: {
    /** When the answer cannot be marked at all, such as a written answer with no grader. */
    allowUnanswered?: boolean;
    /** To make the fresh question from. Without it, the question is served again as it was. */
    fresh?: FreshDeps;
  } = {},
): Promise<{ solution: string; setFinished: boolean; fresh: string | null }> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, learnerId, instanceId);
    const key = instance.key as ItemKey;
    if (isFinished(instance)) return { solution: key.solution, setFinished: false, fresh: null };
    await requireStarted(tx, instance);
    const [{ n }] = await tx
      .select({ n: count() })
      .from(attempt)
      .where(eq(attempt.itemInstanceId, instanceId));
    if (n === 0 && !opts.allowUnanswered)
      throw new NotAllowed("Answer once before seeing the solution");
    await tx.update(itemInstance).set({ revealedAt: now }).where(eq(itemInstance.id, instanceId));
    const [set] = await tx
      .select({ context: practiceSet.context })
      .from(practiceSet)
      .where(eq(practiceSet.id, instance.practiceSetId!));
    const fresh =
      set?.context === "lesson" && instance.role === "own"
        ? await serveInPlaceOf(tx, learnerId, instance, opts.fresh, now)
        : null;
    const setFinished = await finishIfDone(tx, learnerId, instance.practiceSetId!, now);
    return { solution: key.solution, setFinished, fresh };
  });
}

type InstanceRow = typeof itemInstance.$inferSelect;

/**
 * Serves a fresh question in place of one of a lesson's own questions whose
 * solution was shown, at the end of its set (the page shows it straight
 * after). It is the same question in a version new to the learner where one
 * can be made, otherwise one they have not met on the same idea, in the same
 * mode, after the same section if there is one. Only when neither exists is
 * the question served again as written.
 */
async function serveInPlaceOf(
  tx: Tx,
  learnerId: string,
  instance: InstanceRow,
  deps: FreshDeps | undefined,
  now: Date,
): Promise<string> {
  const key = instance.key as ItemKey;
  const items = deps?.itemsByConcept.get(key.concept) ?? [];
  const template = items.find((t) => t.id === instance.templateId);
  const after = template?.after ?? null;
  const siblings = items
    .filter((t) => t.id !== instance.templateId && t.mode === instance.mode)
    .sort((a, b) => Number(b.after === after) - Number(a.after === after));
  const candidates = [...(template ? [template] : []), ...siblings];

  const [seen, pool, [{ last }]] = await Promise.all([
    tx
      .select({
        fingerprint: itemInstance.fingerprint,
        prompt: itemInstance.prompt,
        key: itemInstance.key,
      })
      .from(itemInstance)
      .where(eq(itemInstance.learnerId, learnerId)),
    candidates.length
      ? tx
          .select()
          .from(variant)
          .where(
            and(
              inArray(
                variant.templateId,
                candidates.map((c) => c.id),
              ),
              eq(variant.status, "ready"),
            ),
          )
          .orderBy(asc(variant.createdAt))
      : Promise.resolve([]),
    tx
      .select({ last: sql<number>`coalesce(max(${itemInstance.position}), 0)::int` })
      .from(itemInstance)
      .where(eq(itemInstance.practiceSetId, instance.practiceSetId!)),
  ]);
  const served = new Set(
    seen.map(
      (r) =>
        r.fingerprint ??
        fingerprint((r.prompt as ItemPrompt).text, writtenAnswer(r.key as ItemKey)),
    ),
  );
  const random = deps?.random ?? Math.random;
  let chosen: ReturnType<typeof freshFor> | null = null;
  for (const c of candidates) {
    const f = freshFor(c, {
      served,
      pool: pool
        .filter((v) => v.templateId === c.id)
        .map((v) => ({ ...v, answer: v.answer as AnswerSpec })),
      random,
    });
    if (!f.repeat) {
      chosen = f;
      break;
    }
  }
  chosen ??= template ? { ...asWritten(template), repeat: true } : null;

  const base = {
    learnerId,
    context: instance.context,
    lessonId: instance.lessonId,
    practiceSetId: instance.practiceSetId,
    position: Number(last) + 1,
    role: "own" as const,
    replaces: instance.id,
    createdAt: now,
  };
  const [row] = await tx
    .insert(itemInstance)
    .values(
      chosen
        ? {
            ...base,
            templateId: chosen.item.id,
            conceptIds: [chosen.item.concept, ...chosen.item.also],
            mode: chosen.item.mode,
            ...servedKey(chosen),
            source: chosen.source,
            generatorVersion: chosen.generatorVersion,
            variantSeed: chosen.variantSeed,
            variantId: chosen.variantId,
            fingerprint: chosen.fingerprint,
            prompt: { text: chosen.prompt } satisfies ItemPrompt,
          }
        : {
            // The question is no longer in the practice on offer: it is served again as it was.
            ...base,
            templateId: instance.templateId,
            conceptIds: instance.conceptIds,
            mode: instance.mode,
            kind: instance.kind,
            source: instance.source,
            generatorVersion: instance.generatorVersion,
            variantSeed: instance.variantSeed,
            variantId: instance.variantId,
            fingerprint: instance.fingerprint,
            prompt: instance.prompt,
            key: instance.key,
          },
    )
    .returning({ id: itemInstance.id });
  if (chosen?.variantId) {
    await tx
      .update(variant)
      .set({ status: "served", servedAt: now })
      .where(eq(variant.id, chosen.variantId));
  }
  return row.id;
}

/**
 * Brings the learner back to an Incomplete lesson. Its newest set of its own,
 * if that was closed before every question was settled (another set was
 * opened, or the lesson was settled again under today's rule), opens again
 * with the answers kept, and a fresh question in place of any shown solution
 * that has none. Any other open set is closed, as Axiom keeps one set open at
 * a time. Returns the set, or null when there is none to pick up.
 */
export async function reopenLessonSet(
  db: AppDb,
  learnerId: string,
  lessonId: string,
  fresh: FreshDeps,
  now = new Date(),
): Promise<string | null> {
  return db.transaction(async (tx) => {
    const [lesson] = await tx
      .select({ status: lessonProgress.status })
      .from(lessonProgress)
      .where(and(eq(lessonProgress.learnerId, learnerId), eq(lessonProgress.lessonId, lessonId)));
    if (lesson?.status !== "started") return null;
    const [set] = await tx
      .select()
      .from(practiceSet)
      .where(
        and(
          eq(practiceSet.learnerId, learnerId),
          eq(practiceSet.lessonId, lessonId),
          eq(practiceSet.context, "lesson"),
        ),
      )
      .orderBy(desc(practiceSet.createdAt))
      .limit(1)
      .for("update");
    if (!set) return null;
    if (set.completedAt === null) return set.id;

    const rows = await tx
      .select()
      .from(itemInstance)
      .where(eq(itemInstance.practiceSetId, set.id))
      .orderBy(asc(itemInstance.position));
    if (rows.length === 0) return null;
    const items = await settlingState(tx, rows);
    for (const i of needingFreshQuestion(set, items))
      await serveInPlaceOf(
        tx,
        learnerId,
        rows.find((r) => r.id === i.instanceId)!,
        fresh,
        now,
      );

    await tx
      .update(practiceSet)
      .set({ completedAt: now })
      .where(and(eq(practiceSet.learnerId, learnerId), isNull(practiceSet.completedAt)));
    await tx.update(practiceSet).set({ completedAt: null }).where(eq(practiceSet.id, set.id));
    // Settled after all, as only a database from before today's rule could leave it: it completes.
    await finishIfDone(tx, learnerId, set.id, now);
    return set.id;
  });
}

/** Each question of a set with what decides whether it is settled (./settle). */
async function settlingState(
  tx: Tx,
  rows: Array<
    Pick<InstanceRow, "id" | "role" | "replaces" | "solvedAt" | "revealedAt" | "voidedAt">
  >,
) {
  const counts = rows.length
    ? await tx
        .select({ id: attempt.itemInstanceId, n: count() })
        .from(attempt)
        .where(
          inArray(
            attempt.itemInstanceId,
            rows.map((r) => r.id),
          ),
        )
        .groupBy(attempt.itemInstanceId)
    : [];
  const answers = new Map(counts.map((c) => [c.id, c.n]));
  return rows.map((r) => ({
    instanceId: r.id,
    role: r.role,
    replaces: r.replaces,
    attempts: answers.get(r.id) ?? 0,
    solved: r.solvedAt !== null,
    revealed: r.revealedAt !== null,
    voided: r.voidedAt !== null,
  }));
}

/**
 * A criterion scored zero on a concept the item builds on: if that concept
 * is mastered, it counts as a failed review, so it comes back soon.
 */
async function reviewWeakConcepts(
  tx: Tx,
  learnerId: string,
  concepts: string[],
  practised: string,
  now: Date,
) {
  for (const conceptId of concepts) {
    if (conceptId === practised) continue;
    const [row] = await tx
      .select()
      .from(conceptState)
      .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, conceptId)))
      .for("update");
    if (!row?.practisedAt) continue;
    await saveProgress(tx, learnerId, conceptId, applyReview(toProgress(row), 0, now), now);
  }
}

/**
 * Counts a graded piece of work as a review of the mastered concepts it
 * exercised, each with its mean mark (0 to 1): a weak one comes back soon.
 */
export async function reviewConcepts(
  db: AppDb,
  learnerId: string,
  reviews: Array<{ conceptId: string; mean: number }>,
  now = new Date(),
) {
  await db.transaction(async (tx) => {
    for (const { conceptId, mean } of reviews) {
      const [row] = await tx
        .select()
        .from(conceptState)
        .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, conceptId)))
        .for("update");
      if (!row?.practisedAt) continue;
      await saveProgress(tx, learnerId, conceptId, applyReview(toProgress(row), mean, now), now);
    }
  });
}

export type Appeal = {
  note: string;
  /** The fresh grading. */
  grade: Grade;
};

export type AppealOutcome = {
  raised: boolean;
  /** The score that now counts, after any hint penalty. */
  credited: number;
  solved: boolean;
  solution: string | null;
  setFinished: boolean;
};

/**
 * Records an appeal against a rubric grading: once per question. If the
 * fresh grading is higher, it replaces the old one, and when the appealed
 * answer was the first, the mastery estimate is corrected to match.
 */
export async function recordAppeal(
  db: AppDb,
  learnerId: string,
  instanceId: string,
  attemptId: string,
  appeal: Appeal,
  deps: { typical: Map<string, TypicalDifficulty> },
  now = new Date(),
): Promise<AppealOutcome> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, learnerId, instanceId);
    const key = instance.key as ItemKey;
    if (isFinished(instance)) throw new NotAllowed("This item is finished");

    const attempts = await tx
      .select()
      .from(attempt)
      .where(eq(attempt.itemInstanceId, instanceId))
      .orderBy(asc(attempt.submittedAt));
    const target = attempts.find((a) => a.id === attemptId);
    if (!target || target.grader !== "rubric") throw new NotFound("No such grading");
    if (attempts.some((a) => hasAppeal(a.feedback)))
      throw new NotAllowed("This question has had its fresh grading");
    const stored = target.feedback as StoredGrading;
    if (stored.correct) throw new NotAllowed("This answer is already right");

    const raised =
      appeal.grade.correct !== stored.correct
        ? appeal.grade.correct
        : appeal.grade.score > stored.rawScore;
    const record = {
      note: appeal.note,
      grade: appeal.grade,
      outcome: raised ? ("raised" as const) : ("upheld" as const),
      at: now.toISOString(),
    };

    if (!raised) {
      await tx
        .update(attempt)
        .set({ feedback: { ...stored, appeal: record } })
        .where(eq(attempt.id, attemptId));
      return { raised, credited: target.score, solved: false, solution: null, setFinished: false };
    }

    const credited = creditedScore({
      score: appeal.grade.score,
      hintLevel: target.hintLevel,
      mode: instance.mode,
      timed: isTimed(instance),
      durationMs: target.durationMs,
      targetSeconds: key.seconds,
    });
    const feedback: StoredGrading = {
      ...stored,
      rawScore: appeal.grade.score,
      correct: appeal.grade.correct,
      shown: appeal.grade,
      appeal: record,
    };
    await tx
      .update(attempt)
      .set({
        score: credited,
        outcome: appeal.grade.correct ? "correct" : credited > 0 ? "partial" : "incorrect",
        graderModel: appeal.grade.model || target.graderModel,
        feedback,
      })
      .where(eq(attempt.id, attemptId));

    if (attempts[0]?.id === attemptId && instance.replaces === null) {
      const [row] = await tx
        .select()
        .from(conceptState)
        .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, key.concept)))
        .for("update");
      if (row) {
        const [{ n: before }] = await tx
          .select({ n: sql<number>`count(distinct ${itemInstance.id})::int` })
          .from(itemInstance)
          .innerJoin(attempt, eq(attempt.itemInstanceId, itemInstance.id))
          .where(
            and(
              eq(itemInstance.learnerId, learnerId),
              eq(itemInstance.mode, instance.mode),
              sql`${itemInstance.conceptIds}[1] = ${key.concept}`,
              sql`${attempt.submittedAt} < ${target.submittedAt}`,
            ),
          );
        const typical = deps.typical.get(key.concept) ?? { fluency: 0, reasoning: 0 };
        const next = applyCorrection(
          toProgress(row),
          { mode: instance.mode, delta: credited - target.score, attemptsBefore: before },
          typical,
          now,
        );
        await saveProgress(tx, learnerId, key.concept, next, now);
      }
    }

    let setFinished = false;
    if (appeal.grade.correct) {
      await tx.update(itemInstance).set({ solvedAt: now }).where(eq(itemInstance.id, instanceId));
      setFinished = await finishIfDone(tx, learnerId, instance.practiceSetId!, now);
    }
    return {
      raised,
      credited,
      solved: appeal.grade.correct,
      solution: appeal.grade.correct ? key.solution : null,
      setFinished,
    };
  });
}

/**
 * Closes a set once every question is settled (./settle): in a lesson's own
 * set, every one of its own questions right, and every recall question
 * answered. Concepts that were already mastered when the set began, the
 * ones its recall questions asked about included, count it as a
 * review of memory, once, from the mean of their first answers; a lesson's
 * set completes the lesson.
 */
async function finishIfDone(tx: Tx, learnerId: string, setId: string, now: Date): Promise<boolean> {
  const [open] = await tx
    .select({ context: practiceSet.context })
    .from(practiceSet)
    .where(and(eq(practiceSet.id, setId), isNull(practiceSet.completedAt)));
  if (!open) return false;
  const instances = await tx
    .select({
      id: itemInstance.id,
      key: itemInstance.key,
      mode: itemInstance.mode,
      role: itemInstance.role,
      replaces: itemInstance.replaces,
      solvedAt: itemInstance.solvedAt,
      revealedAt: itemInstance.revealedAt,
      voidedAt: itemInstance.voidedAt,
    })
    .from(itemInstance)
    .where(eq(itemInstance.practiceSetId, setId));
  if (!isSettled(open, await settlingState(tx, instances))) return false;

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

  // The set's own ideas, and the earlier ideas its recall questions asked about.
  const concepts = new Set([
    ...set.conceptIds,
    ...instances.map((i) => (i.key as ItemKey).concept),
  ]);
  for (const conceptId of concepts) {
    const [row] = await tx
      .select()
      .from(conceptState)
      .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, conceptId)))
      .for("update");
    if (!row?.practisedAt || row.practisedAt >= set.createdAt) continue;
    // Items shown without an answer, because they could not be marked, say nothing about memory.
    // Nor do questions reported as faulty, or fresh ones served after a solution was seen.
    const scores = instances
      .filter(
        (i) =>
          (i.key as ItemKey).concept === conceptId &&
          firstScore.has(i.id) &&
          !i.voidedAt &&
          i.replaces === null,
      )
      .map((i) => firstScore.get(i.id)!);
    if (scores.length === 0) continue;
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    await saveProgress(tx, learnerId, conceptId, applyReview(toProgress(row), mean, now), now);
  }

  if (set.context === "lesson" && set.lessonId) {
    // The clean-lesson route to Practice: every question on an idea in its
    // lesson right first time, with at least one choice and one typed answer.
    for (const conceptId of set.conceptIds) {
      const own = instances.filter(
        (i) =>
          i.role === "own" &&
          i.replaces === null &&
          !i.voidedAt &&
          (i.key as ItemKey).concept === conceptId,
      );
      if (!own.every((i) => firstScore.has(i.id))) continue;
      if (!cleanPractice(own.map((i) => ({ mode: i.mode, firstScore: firstScore.get(i.id)! }))))
        continue;
      const [row] = await tx
        .select()
        .from(conceptState)
        .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, conceptId)))
        .for("update");
      if (!row || row.practisedAt) continue;
      const passed = { ...toProgress(row), practisedAt: now, memory: firstMemory(3, now) };
      await saveProgress(tx, learnerId, conceptId, passed, now);
    }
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
