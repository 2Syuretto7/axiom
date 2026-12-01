/**
 * The tutor's side of the database: what it may see about a question, the
 * conversation so far, and the record of each turn. Free of Next.js.
 */
import { and, asc, count, desc, eq, gte, isNull, sql } from "drizzle-orm";
import type { Answer } from "@/lib/assess/answers";
import { attempt, itemInstance, practiceSet, tutorMessage } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { isSolid, type ConceptProgress } from "@/lib/learn/mastery";
import type { ItemInfo } from "@/lib/content/load";
import { NotAllowed, NotFound, type ItemKey, type ItemPrompt } from "@/lib/learn/store";
import { WORKED_EXAMPLE_AFTER, type HintLevel, type LadderState } from "./ladder";
import { describeAnswer, type Intent } from "./prompts";
import type { TutorScope } from "./events";
import { genuineAttempts, pickSibling } from "./worked-example";

export type { TutorScope };

export type QuestionForTutor = {
  instanceId: string;
  templateId: string;
  concept: string;
  lessonId: string | null;
  prompt: string;
  key: ItemKey;
  mode: "fluency" | "reasoning";
  finished: boolean;
  attempts: string[];
  ladder: LadderState;
};

/** Everything the tutor may know about one of the learner's questions. */
export async function questionForTutor(
  db: AppDb,
  learnerId: string,
  instanceId: string,
  deps: {
    /** Direct prerequisites of each concept. */
    requires: (concept: string) => string[];
    progress: Map<string, ConceptProgress>;
    now: Date;
  },
): Promise<QuestionForTutor> {
  const [row] = await db
    .select({ instance: itemInstance, setLesson: practiceSet.lessonId })
    .from(itemInstance)
    .leftJoin(practiceSet, eq(itemInstance.practiceSetId, practiceSet.id))
    .where(and(eq(itemInstance.id, instanceId), eq(itemInstance.learnerId, learnerId)));
  if (!row) throw new NotFound("No such question");
  const i = row.instance;
  const key = i.key as ItemKey;

  const [tries, [{ n: asked }]] = await Promise.all([
    db
      .select({ answer: attempt.answer, score: attempt.score })
      .from(attempt)
      .where(eq(attempt.itemInstanceId, instanceId))
      .orderBy(asc(attempt.submittedAt)),
    db
      .select({ n: count() })
      .from(tutorMessage)
      .where(
        and(
          eq(tutorMessage.itemInstanceId, instanceId),
          eq(tutorMessage.role, "learner"),
          eq(tutorMessage.intent, "current_question"),
        ),
      ),
  ]);

  return {
    instanceId,
    templateId: i.templateId,
    concept: key.concept,
    lessonId: row.setLesson ?? i.lessonId,
    prompt: (i.prompt as ItemPrompt).text,
    key,
    mode: i.mode,
    finished: i.solvedAt !== null || i.revealedAt !== null || i.voidedAt !== null,
    attempts: tries.map(
      (t) =>
        `${describeAnswer(key.answer, t.answer as Answer)} (scored ${Math.round(t.score * 100)}%)`,
    ),
    ladder: {
      level: Math.max(i.hintsShown, i.tutorHintLevel),
      asked,
      attempts: tries.length,
      scores: tries.map((t) => t.score),
      prerequisitesSolid: deps
        .requires(key.concept)
        .every((c) => isSolid(deps.progress.get(c), deps.now)),
    },
  };
}

export type StoredMessage = {
  id: string;
  role: "learner" | "tutor";
  kind: "message" | "worked_example";
  content: string;
  intent: Intent | null;
  hintLevel: number | null;
  createdAt: Date;
};

/** How a capstone part's conversation is filed. */
export const capstonePartKey = (scope: { capstoneId: string; partId: string }) =>
  `${scope.capstoneId}/${scope.partId}`;

const scopeFilter = (learnerId: string, scope: TutorScope) =>
  scope.kind === "question"
    ? and(eq(tutorMessage.learnerId, learnerId), eq(tutorMessage.itemInstanceId, scope.instanceId))
    : scope.kind === "capstone"
      ? and(
          eq(tutorMessage.learnerId, learnerId),
          eq(tutorMessage.capstonePart, capstonePartKey(scope)),
        )
      : and(
          eq(tutorMessage.learnerId, learnerId),
          eq(tutorMessage.lessonId, scope.lessonId),
          isNull(tutorMessage.itemInstanceId),
          isNull(tutorMessage.capstonePart),
        );

/**
 * How far the hints on a capstone part have gone: the highest level given,
 * and how often the learner has asked about the part itself.
 */
export async function capstoneHints(
  db: AppDb,
  learnerId: string,
  scope: { capstoneId: string; partId: string },
): Promise<{ level: number; asked: number }> {
  const [row] = await db
    .select({
      level: sql<number>`coalesce(max(${tutorMessage.hintLevel}), 0)`,
      asked: sql<number>`count(*) filter (where ${tutorMessage.role} = 'learner' and ${tutorMessage.intent} = 'current_question')`,
    })
    .from(tutorMessage)
    .where(scopeFilter(learnerId, { kind: "capstone", ...scope }));
  return { level: Number(row?.level ?? 0), asked: Number(row?.asked ?? 0) };
}

/** The conversation in this place, oldest first. */
export async function loadThread(
  db: AppDb,
  learnerId: string,
  scope: TutorScope,
  limit = 40,
): Promise<StoredMessage[]> {
  const rows = await db
    .select()
    .from(tutorMessage)
    .where(scopeFilter(learnerId, scope))
    .orderBy(desc(tutorMessage.createdAt), desc(tutorMessage.role))
    .limit(limit);
  return rows.reverse().map((r) => ({
    id: r.id,
    role: r.role,
    kind: r.kind,
    content: r.content,
    intent: r.intent,
    hintLevel: r.hintLevel,
    createdAt: r.createdAt,
  }));
}

/**
 * Records a turn: the learner's message and the reply shown. A hint raises
 * the question's hint level, which costs credit as an authored hint does.
 */
export async function saveTurn(
  db: AppDb,
  learnerId: string,
  scope: TutorScope & { lessonId?: string | null },
  learner: { content: string; intent: Intent },
  tutor: {
    content: string;
    hintLevel: HintLevel | null;
    leakCheck: "passed" | "rewritten" | "blocked" | null;
  },
  now = new Date(),
): Promise<{ id: string }> {
  const where = {
    learnerId,
    itemInstanceId: scope.kind === "question" ? scope.instanceId : null,
    lessonId: scope.kind === "lesson" ? scope.lessonId : (scope.lessonId ?? null),
    capstonePart: scope.kind === "capstone" ? capstonePartKey(scope) : null,
  };
  return db.transaction(async (tx) => {
    await tx.insert(tutorMessage).values({
      ...where,
      role: "learner",
      intent: learner.intent,
      content: learner.content,
      createdAt: now,
    });
    const [reply] = await tx
      .insert(tutorMessage)
      .values({
        ...where,
        role: "tutor",
        intent: learner.intent,
        hintLevel: tutor.hintLevel,
        leakCheck: tutor.leakCheck,
        content: tutor.content,
        // A moment later, so the reply always sorts after the message.
        createdAt: new Date(now.getTime() + 1),
      })
      .returning({ id: tutorMessage.id });
    if (scope.kind === "question" && tutor.hintLevel && tutor.hintLevel > 0) {
      const [i] = await tx
        .select()
        .from(itemInstance)
        .where(eq(itemInstance.id, scope.instanceId))
        .for("update");
      if (i && !i.solvedAt && !i.revealedAt && !i.voidedAt && tutor.hintLevel > i.tutorHintLevel) {
        await tx
          .update(itemInstance)
          .set({ tutorHintLevel: tutor.hintLevel })
          .where(eq(itemInstance.id, scope.instanceId));
      }
    }
    return reply;
  });
}

export type WorkedExample = { id: string; content: string; createdAt: Date };

/**
 * A worked example for a question the learner is stuck on: the full
 * solution to a sibling question, never their own. Offered after three
 * genuine attempts, once per question; asking again shows the same one.
 */
export async function workedExample(
  db: AppDb,
  learnerId: string,
  instanceId: string,
  deps: { itemsByConcept: Map<string, ItemInfo[]> },
  now = new Date(),
): Promise<WorkedExample> {
  const [i] = await db
    .select()
    .from(itemInstance)
    .where(and(eq(itemInstance.id, instanceId), eq(itemInstance.learnerId, learnerId)));
  if (!i) throw new NotFound("No such question");
  if (i.solvedAt || i.revealedAt || i.voidedAt) throw new NotAllowed("This question is finished");

  const [shown] = await db
    .select()
    .from(tutorMessage)
    .where(
      and(eq(tutorMessage.itemInstanceId, instanceId), eq(tutorMessage.kind, "worked_example")),
    );
  if (shown) return { id: shown.id, content: shown.content, createdAt: shown.createdAt };

  const tries = await db
    .select({ answer: attempt.answer })
    .from(attempt)
    .where(eq(attempt.itemInstanceId, instanceId));
  if (genuineAttempts(tries.map((t) => t.answer)) < WORKED_EXAMPLE_AFTER) {
    throw new NotAllowed(
      `A worked example opens after ${WORKED_EXAMPLE_AFTER} different attempts at the question.`,
    );
  }

  const key = i.key as ItemKey;
  const mine = await db
    .select({
      templateId: itemInstance.templateId,
      solvedAt: itemInstance.solvedAt,
      revealedAt: itemInstance.revealedAt,
      voidedAt: itemInstance.voidedAt,
    })
    .from(itemInstance)
    .where(eq(itemInstance.learnerId, learnerId));
  const served = new Map<string, number>();
  const open = new Set<string>();
  for (const m of mine) {
    served.set(m.templateId, (served.get(m.templateId) ?? 0) + 1);
    if (!m.solvedAt && !m.revealedAt && !m.voidedAt) open.add(m.templateId);
  }
  const sibling = pickSibling(deps.itemsByConcept.get(key.concept) ?? [], {
    templateId: i.templateId,
    mode: i.mode,
    kind: key.answer.kind,
    difficulty: key.difficulty,
    open,
    served,
  });
  if (!sibling) throw new NotFound("There is no question like this one to work through yet.");

  const content = `${sibling.prompt.trim()}\n\n**Worked solution**\n\n${sibling.solution.trim()}`;
  const [row] = await db
    .insert(tutorMessage)
    .values({
      learnerId,
      itemInstanceId: instanceId,
      role: "tutor",
      kind: "worked_example",
      intent: "current_question",
      content,
      createdAt: now,
    })
    .returning({ id: tutorMessage.id, createdAt: tutorMessage.createdAt });
  return { id: row.id, content, createdAt: row.createdAt };
}

/** Messages the learner has sent since a time: the tutor allows a generous number an hour. */
export async function learnerMessagesSince(db: AppDb, learnerId: string, since: Date) {
  const [row] = await db
    .select({ n: count() })
    .from(tutorMessage)
    .where(
      and(
        eq(tutorMessage.learnerId, learnerId),
        eq(tutorMessage.role, "learner"),
        gte(tutorMessage.createdAt, since),
      ),
    );
  return row?.n ?? 0;
}
