/**
 * The Learn loop against a real (in-memory) Postgres and the real content:
 * Learn chooses Counting, the lesson's practice set is served, answers are
 * marked and move the mastery estimate, and finishing the set completes the
 * lesson.
 */
import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isLongAnswer, type Answer, type AnswerSpec } from "@/lib/assess/answers";
import { fingerprint } from "@/lib/assess/variants/fingerprint";
import { generate, hasGenerator } from "@/lib/assess/variants/generators";
import { seeded } from "@/lib/assess/variants/random";
import { loadContent } from "@/lib/content/load";
import {
  attempt,
  conceptState,
  itemInstance,
  learner,
  lessonProgress,
  practiceSet,
  problemReport,
  variant,
} from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { buildEngineGraph, draftsVisible, itemsByConcept } from "@/lib/learn/content-graph";
import { decide } from "@/lib/learn/engine";
import { MASTERY, targetSeconds, TIMING } from "@/lib/learn/mastery";
import { RECALLS_PER_SET } from "@/lib/learn/review";
import { setShape } from "@/lib/learn/select";
import { loadStanding } from "@/lib/learn/standing";
import {
  createPracticeSet,
  latestLessonSetId,
  loadSnapshot,
  NotAllowed,
  NotFound,
  NotStarted,
  readSet,
  recordDecision,
  servedFingerprint,
  reopenLessonSet,
  reportProblem as report,
  revealHint as hint,
  revealSolution as reveal,
  learnerSettings,
  saveTimeZone,
  startItem,
  startLesson,
  submitAnswer as submit,
  type ItemPrompt,
  type SetItemState,
} from "@/lib/learn/store";
import { startOfDay } from "@/lib/learn/time";
import { anchorAnswers, markByAnchors } from "../support/anchor-grader";
import { freshDatabase } from "../support/pglite";

const content = loadContent();
const graph = buildEngineGraph(content, { drafts: true });
const byConcept = itemsByConcept(content);
const deps = { itemsByConcept: byConcept, typical: graph.typical, random: () => 0.5 };
const marking = { mark: markByAnchors, typical: graph.typical };

let db: AppDb;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await freshDatabase());
}, 60_000);
afterAll(async () => close());

async function newLearner() {
  const [row] = await db
    .insert(learner)
    .values({ passphraseHash: "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA" })
    .returning();
  return row.id;
}

function rightAnswer(spec: AnswerSpec): Answer {
  if (spec.kind === "expression") return { kind: "expression", latex: spec.expected };
  if (spec.kind === "word") return { kind: "word", text: spec.expected };
  if (spec.kind === "choice") return { kind: "choice", selected: spec.correct };
  if (spec.kind === "written") return { kind: "written", text: anchorAnswers(spec).right };
  throw new Error(`No key answer for ${spec.kind}`);
}

function wrongAnswer(spec: AnswerSpec): Answer {
  if (spec.kind === "expression") return { kind: "expression", latex: "123456" };
  if (spec.kind === "word") return { kind: "word", text: "not the word" };
  if (spec.kind === "choice")
    return {
      kind: "choice",
      selected: [spec.options.findIndex((_, i) => !spec.correct.includes(i))],
    };
  if (spec.kind === "written") return { kind: "written", text: anchorAnswers(spec).wrong };
  throw new Error(`No wrong answer for ${spec.kind}`);
}

const at = (iso: string) => new Date(iso);

/**
 * A quick question stays covered until Start (see "quick questions" below
 * for the cover itself). Elsewhere the learner is taken to have pressed it,
 * at the moment they act, as the page has them do: these press it first.
 */
async function pressStart(learnerId: string, instanceId: string, now?: Date) {
  try {
    await startItem(db, learnerId, instanceId, now);
  } catch (e) {
    // A slow question, a finished one or a closed set: the store says so when it is used.
    if (!(e instanceof NotAllowed || e instanceof NotFound)) throw e;
  }
}
const submitAnswer = async (...a: Parameters<typeof submit>) => {
  await pressStart(a[1], a[2], a[6]);
  return submit(...a);
};
const revealHint = async (...a: Parameters<typeof hint>) => {
  await pressStart(a[1], a[2]);
  return hint(...a);
};
const revealSolution = async (...a: Parameters<typeof reveal>) => {
  await pressStart(a[1], a[2], a[3]);
  return reveal(...a);
};
const reportProblem = async (...a: Parameters<typeof report>) => {
  await pressStart(a[1], a[2], a[4]);
  return report(...a);
};

describe("content graph", () => {
  it("opens Counting, which has practice in both modes", () => {
    expect(graph.lessons.map((l) => l.id)).toContain("f1.counting");
    const t = graph.typical.get("f1.counting")!;
    expect(t.fluency).toBeLessThan(0);
    expect(Number.isFinite(t.reasoning)).toBe(true);
  });

  it("keeps draft batches out of production unless asked", () => {
    expect(draftsVisible({ NODE_ENV: "production" })).toBe(false);
    expect(draftsVisible({ NODE_ENV: "production", VERCEL_ENV: "preview" })).toBe(true);
    expect(draftsVisible({ NODE_ENV: "production", AXIOM_CONTENT: "all" })).toBe(true);
    expect(draftsVisible({ NODE_ENV: "development" })).toBe(true);
    expect(draftsVisible({ NODE_ENV: "development", AXIOM_CONTENT: "published" })).toBe(false);
    // The same content with its batch still in draft: nothing is offered in production.
    const drafted = {
      ...content,
      batches: content.batches.map((b) => ({ ...b, status: "draft" as const })),
    };
    expect(buildEngineGraph(drafted, { drafts: false }).lessons).toEqual([]);
    expect(buildEngineGraph(drafted, { drafts: true }).lessons.length).toBeGreaterThan(0);
    // Published batches are offered everywhere, and a batch still in draft only where drafts are.
    const published = new Set(
      content.batches.filter((b) => b.status === "published").map((b) => b.id),
    );
    const publishedLessons = new Set(
      content.lessons.filter((l) => published.has(l.batch)).map((l) => l.id),
    );
    expect(buildEngineGraph(content, { drafts: false }).lessons.map((l) => l.id)).toEqual(
      graph.lessons.map((l) => l.id).filter((id) => publishedLessons.has(id)),
    );
  });
});

describe("days", () => {
  it("begin at local midnight", () => {
    const now = at("2026-11-30T20:00:00Z");
    expect(startOfDay(now, "UTC").toISOString()).toBe("2026-11-30T00:00:00.000Z");
    // 01:30 on 1 December in India.
    expect(startOfDay(now, "Asia/Kolkata").toISOString()).toBe("2026-11-30T18:30:00.000Z");
    expect(startOfDay(now, "America/New_York").toISOString()).toBe("2026-11-30T05:00:00.000Z");
    expect(startOfDay(now, "Not/AZone").toISOString()).toBe("2026-11-30T00:00:00.000Z");
  });

  it("begin at midnight on the day the clocks change", () => {
    // New York moved to summer time at 02:00 on 8 March 2026; midnight was still EST.
    expect(startOfDay(at("2026-03-08T20:00:00Z"), "America/New_York").toISOString()).toBe(
      "2026-03-08T05:00:00.000Z",
    );
  });
});

describe("the Learn loop", () => {
  let learnerId: string;
  let setId: string;
  const t0 = at("2026-12-01T09:00:00Z");

  beforeAll(async () => {
    learnerId = await newLearner();
  });

  it("starts with Counting, where it all starts", async () => {
    const s = await loadSnapshot(db, learnerId, t0);
    const d = decide(graph, s);
    expect(d).toMatchObject({ action: "lesson", lessonId: "f1.counting", previousLessonId: null });
    expect(d.line).toMatch(/^Counting: where it all starts/);
    await recordDecision(db, learnerId, d, t0);
    await startLesson(db, learnerId, { id: "f1.counting", version: 1 }, t0);
    const after = await loadSnapshot(db, learnerId, t0);
    expect(decide(graph, after)).toMatchObject({
      action: "resume",
      kind: "lesson",
      lessonId: "f1.counting",
    });
  });

  it("serves five quick and four slow items, interleaved, easier first", async () => {
    setId = (await createPracticeSet(
      db,
      learnerId,
      {
        context: "lesson",
        purpose: "lesson",
        lessonId: "f1.counting",
        conceptIds: ["f1.counting"],
      },
      deps,
      t0,
    ))!;
    const set = (await readSet(db, learnerId, setId))!;
    expect(set.items.map((i) => i.mode)).toEqual([
      "fluency",
      "reasoning",
      "fluency",
      "reasoning",
      "fluency",
      "reasoning",
      "fluency",
      "reasoning",
      "fluency",
    ]);
    const fluency = set.items.filter((i) => i.mode === "fluency").map((i) => i.key.difficulty);
    expect(fluency).toEqual([...fluency].sort((a, b) => a - b));
    expect(new Set(set.items.map((i) => i.templateId)).size).toBe(9);
    expect(set.items.length).toBe(setShape("lesson", 1).fluency + setShape("lesson", 1).reasoning);
    const s = await loadSnapshot(db, learnerId, t0);
    expect(decide(graph, s)).toMatchObject({ action: "resume", kind: "practice", setId });
  });

  it("serves each quick question with a typed answer as a choice of four, and the rest as written", async () => {
    const set = (await readSet(db, learnerId, setId))!;
    const rows = await db.select().from(itemInstance).where(eq(itemInstance.practiceSetId, setId));
    const kindOf = new Map(rows.map((r) => [r.id, r.kind]));
    let served = 0;
    for (const i of set.items) {
      const template = content.items.find((t) => t.id === i.templateId)!;
      const typed = i.mode === "fluency" && template.answer.kind === "expression";
      if (!typed) {
        expect(i.key.typed).toBeUndefined();
        expect(i.key.answer.kind).toBe(template.answer.kind);
        continue;
      }
      served++;
      const choice = i.key.answer;
      if (choice.kind !== "choice") throw new Error(`${i.templateId} is not a choice`);
      expect(choice.options).toHaveLength(4);
      expect(choice.correct).toHaveLength(1);
      expect(i.key.typed?.kind).toBe("expression");
      expect(choice.options[choice.correct[0]]).toBe(
        `$${(i.key.typed as { expected: string }).expected}$`,
      );
      expect(kindOf.get(i.instanceId)).toBe("choice");
      // The question is still told apart by its typed form, so it is never served twice.
      const row = rows.find((r) => r.id === i.instanceId)!;
      expect(row.fingerprint).toBe(fingerprint(i.prompt.text, i.key.typed!));
      // And it is known again from what was served, whatever its row once recorded.
      const stale = { ...row, fingerprint: "made another way" };
      expect(servedFingerprint(stale)).toBe(row.fingerprint);
    }
    expect(served).toBeGreaterThan(0);
  });

  it("refuses another learner's items", async () => {
    const other = await newLearner();
    const set = (await readSet(db, learnerId, setId))!;
    await expect(revealHint(db, other, set.items[0].instanceId)).rejects.toBeInstanceOf(NotFound);
    expect(await readSet(db, other, setId)).toBeNull();
  });

  it("gives hints one at a time, never more than there are", async () => {
    const set = (await readSet(db, learnerId, setId))!;
    const item = set.items.find((i) => i.key.hints.length >= 2)!;
    expect(await revealHint(db, learnerId, item.instanceId)).toEqual(item.key.hints.slice(0, 1));
    expect(await revealHint(db, learnerId, item.instanceId)).toEqual(item.key.hints.slice(0, 2));
    for (let i = 0; i < 5; i++) await revealHint(db, learnerId, item.instanceId);
    const again = (await readSet(db, learnerId, setId))!.items.find(
      (i) => i.instanceId === item.instanceId,
    )!;
    expect(again.hintsShown).toBe(item.key.hints.length);
  });

  it("counts only the first answer, with a hint costing 15 per cent", async () => {
    const set = (await readSet(db, learnerId, setId))!;
    const hinted = set.items.find((i) => i.hintsShown > 0)!;
    const wrong = await submitAnswer(
      db,
      learnerId,
      hinted.instanceId,
      wrongAnswer(hinted.key.answer),
      4000,
      marking,
      t0,
    );
    expect(wrong).toMatchObject({ first: true, solved: false, solution: null });
    expect(wrong.result.score).toBe(0);

    const [before] = await db
      .select()
      .from(conceptState)
      .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, "f1.counting")));
    expect(before.fluencyAttempts + before.reasoningAttempts).toBe(1);

    const right = await submitAnswer(
      db,
      learnerId,
      hinted.instanceId,
      rightAnswer(hinted.key.answer),
      4000,
      marking,
      t0,
    );
    expect(right).toMatchObject({ first: false, solved: true });
    expect(right.solution).toBe(hinted.key.solution);
    expect(right.result.score).toBeCloseTo(1 - MASTERY.hintPenalty * hinted.hintsShown);

    const [after] = await db
      .select()
      .from(conceptState)
      .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, "f1.counting")));
    expect(after.fluencyAttempts + after.reasoningAttempts).toBe(1);
    expect(after.recentHints).toEqual([hinted.hintsShown]);

    await expect(
      submitAnswer(
        db,
        learnerId,
        hinted.instanceId,
        rightAnswer(hinted.key.answer),
        1,
        marking,
        t0,
      ),
    ).rejects.toBeInstanceOf(NotAllowed);
  });

  it("shows the worked solution only after an answer, then a fresh question in its place", async () => {
    const set = (await readSet(db, learnerId, setId))!;
    const open = set.items.filter((i) => !i.solved && !i.revealed);
    const item = open[0];
    await expect(revealSolution(db, learnerId, item.instanceId, t0)).rejects.toBeInstanceOf(
      NotAllowed,
    );
    await submitAnswer(
      db,
      learnerId,
      item.instanceId,
      wrongAnswer(item.key.answer),
      9000,
      marking,
      t0,
    );
    const shown = await revealSolution(db, learnerId, item.instanceId, t0, { fresh: deps });
    expect(shown).toMatchObject({ solution: item.key.solution, setFinished: false });
    expect(shown.fresh).toEqual(expect.any(String));

    // The fresh question is one of the lesson's own, on the same idea, in the same mode, never
    // met before, and served last; the page shows it straight after the one it replaces.
    const after = (await readSet(db, learnerId, setId))!;
    const fresh = after.items.find((i) => i.instanceId === shown.fresh)!;
    expect(fresh).toMatchObject({
      role: "own",
      replaces: item.instanceId,
      mode: item.mode,
      solved: false,
      revealed: false,
      attempts: 0,
    });
    expect(fresh.key.concept).toBe(item.key.concept);
    expect(fresh.position).toBe(Math.max(...set.items.map((i) => i.position)) + 1);
    const prints = await db
      .select({ id: itemInstance.id, fingerprint: itemInstance.fingerprint })
      .from(itemInstance)
      .where(eq(itemInstance.learnerId, learnerId));
    const mine = prints.find((p) => p.id === fresh.instanceId)!.fingerprint;
    expect(prints.filter((p) => p.fingerprint === mine)).toHaveLength(1);
    // Shown again, nothing more is served.
    expect((await revealSolution(db, learnerId, item.instanceId, t0, { fresh: deps })).fresh).toBe(
      null,
    );
    expect((await readSet(db, learnerId, setId))!.items).toHaveLength(after.items.length);
  });

  it("completes the lesson only once the fresh question is right too, which moves nothing", async () => {
    const set = (await readSet(db, learnerId, setId))!;
    const fresh = set.items.find((i) => i.replaces !== null)!;
    for (const item of set.items.filter((i) => !i.solved && !i.revealed && i !== fresh)) {
      const r = await submitAnswer(
        db,
        learnerId,
        item.instanceId,
        rightAnswer(item.key.answer),
        3000,
        marking,
        t0,
      );
      expect(r.setFinished).toBe(false);
    }
    const state = async () =>
      (
        await db
          .select()
          .from(conceptState)
          .where(
            and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, "f1.counting")),
          )
      )[0];
    const before = await state();
    const wrong = await submitAnswer(
      db,
      learnerId,
      fresh.instanceId,
      wrongAnswer(fresh.key.answer),
      3000,
      marking,
      t0,
    );
    expect(wrong).toMatchObject({ first: true, solved: false, solution: null, setFinished: false });
    expect((await readSet(db, learnerId, setId))!.completedAt).toBeNull();
    const last = await submitAnswer(
      db,
      learnerId,
      fresh.instanceId,
      rightAnswer(fresh.key.answer),
      3000,
      marking,
      t0,
    );
    expect(last.setFinished).toBe(true);
    const moved = await state();
    expect(moved.fluencyAttempts + moved.reasoningAttempts).toBe(
      before.fluencyAttempts + before.reasoningAttempts,
    );
    expect(moved.fluencyTheta).toBe(before.fluencyTheta);
    expect(moved.reasoningTheta).toBe(before.reasoningTheta);
    const done = (await readSet(db, learnerId, setId))!;
    expect(done.completedAt).not.toBeNull();
    const [lesson] = await db
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.learnerId, learnerId));
    expect(lesson.status).toBe("completed");
  });

  it("practises Counting until it passes Practice, then moves on", async () => {
    // Two slips in the lesson set, so Counting has not passed Practice and nothing it
    // unlocks can open: Learn gives deeper practice instead.
    let s = await loadSnapshot(db, learnerId, t0);
    let d = decide(graph, s);
    for (let round = 0; round < 3 && d.action === "review"; round++) {
      // The practice is on the lesson's own page.
      expect(d).toMatchObject({
        purpose: "deepen",
        lessonId: "f1.counting",
        conceptIds: ["f1.counting"],
      });
      if (d.action !== "review") break;
      const id = (await createPracticeSet(
        db,
        learnerId,
        {
          context: "review",
          purpose: d.purpose,
          lessonId: d.lessonId,
          conceptIds: d.conceptIds,
          reviewsBesides: ["f1.counting"],
        },
        deps,
        t0,
      ))!;
      const set = (await readSet(db, learnerId, id))!;
      // Fresh items come before ones already seen. Nothing earlier was learnt, so no review questions.
      expect(set.items.length).toBeGreaterThan(0);
      expect(set.items.every((i) => i.key.concept === "f1.counting")).toBe(true);
      for (const item of set.items) {
        await submitAnswer(
          db,
          learnerId,
          item.instanceId,
          rightAnswer(item.key.answer),
          3000,
          marking,
          t0,
        );
      }
      s = await loadSnapshot(db, learnerId, t0);
      d = decide(graph, s);
    }
    expect(s.progress.get("f1.counting")?.practisedAt).not.toBeNull();
    // Practised, but not mastered: that waits for two spaced recalls and the mini-capstone.
    const counting = (await loadStanding(db, learnerId, graph, s)).ideas.get("f1.counting");
    expect(counting?.stages[1]).toMatchObject({ id: "practice", state: "passed" });
    expect(counting?.mastered).toBe(false);
    // Nothing is left to practise, so Learn offers the next lesson that Counting unlocks.
    expect(d).toMatchObject({ action: "lesson", lessonId: "f1.statements" });
  });

  it("opens the next lesson with five recall questions, which review memory", async () => {
    const t1 = at("2026-12-06T09:00:00Z");
    // Recall has no warm-up of its own: Learn goes straight to the next lesson.
    expect(decide(graph, await loadSnapshot(db, learnerId, t1))).toMatchObject({
      action: "lesson",
      lessonId: "f1.statements",
    });
    const before = new Set(
      (await db.select().from(itemInstance).where(eq(itemInstance.learnerId, learnerId))).map(
        (i) => i.fingerprint,
      ),
    );
    const statements = content.lessons.find((l) => l.id === "f1.statements")!;
    await startLesson(db, learnerId, statements, t1);
    const random = seeded(41);
    const id = (await createPracticeSet(
      db,
      learnerId,
      {
        context: "lesson",
        purpose: "lesson",
        lessonId: statements.id,
        conceptIds: statements.teaches,
        reviewsBesides: statements.teaches,
      },
      { ...deps, random: () => random.next() },
      t1,
    ))!;
    const set = (await readSet(db, learnerId, id))!;
    // Exactly five first, all on Counting, the one idea learnt so far: five different
    // quick questions (past Practice, so a choice), each one never served before.
    const reviews = set.items.slice(0, RECALLS_PER_SET);
    expect(reviews.map((i) => i.key.concept)).toEqual(Array(RECALLS_PER_SET).fill("f1.counting"));
    expect(reviews.map((i) => i.position)).toEqual([0, 1, 2, 3, 4]);
    expect(new Set(reviews.map((i) => i.templateId)).size).toBe(RECALLS_PER_SET);
    expect(reviews.every((i) => i.mode === "fluency")).toBe(true);
    const rows = await db.select().from(itemInstance).where(eq(itemInstance.practiceSetId, id));
    const recallRows = rows.filter((r) => reviews.some((i) => i.instanceId === r.id));
    expect(recallRows.every((r) => r.role === "recall")).toBe(true);
    for (const r of recallRows) expect(before.has(r.fingerprint)).toBe(false);
    // Then the lesson's own questions, none of them a review, as written.
    const own = set.items.slice(RECALLS_PER_SET);
    expect(own.length).toBe(setShape("lesson", 1).fluency + setShape("lesson", 1).reasoning);
    expect(own.every((i) => i.key.concept === "f1.statements")).toBe(true);

    for (const item of set.items) {
      await submitAnswer(
        db,
        learnerId,
        item.instanceId,
        rightAnswer(item.key.answer),
        3000,
        marking,
        t1,
      );
    }
    const [row] = await db
      .select()
      .from(conceptState)
      .where(and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, "f1.counting")));
    expect(row.lastReviewedAt?.toISOString()).toBe(t1.toISOString());
    expect(row.dueAt!.getTime()).toBeGreaterThan(t1.getTime() + 5 * 86_400_000);
    expect(
      (await db.select().from(lessonProgress).where(eq(lessonProgress.learnerId, learnerId))).find(
        (l) => l.lessonId === "f1.statements",
      )?.status,
    ).toBe("completed");
  });

  it("records each answer, with the grader that marked it", async () => {
    const rows = await db
      .select({ grader: attempt.grader, feedback: attempt.feedback, kind: itemInstance.kind })
      .from(attempt)
      .innerJoin(itemInstance, eq(attempt.itemInstanceId, itemInstance.id))
      .where(eq(attempt.learnerId, learnerId));
    expect(rows.length).toBeGreaterThan(9);
    for (const r of rows) {
      expect(r.grader).toBe(r.kind === "written" ? "rubric" : "exact");
      if (r.kind === "written") expect(r.feedback).toMatchObject({ graderVersion: "1" });
    }
  });
});

describe("practice sets", () => {
  it("keep one set open at a time", async () => {
    const id = await newLearner();
    const t = at("2026-12-01T09:00:00Z");
    const req = {
      context: "review" as const,
      purpose: "deepen" as const,
      lessonId: null,
      conceptIds: ["f1.counting"],
    };
    const first = (await createPracticeSet(db, id, req, deps, t))!;
    const second = (await createPracticeSet(db, id, req, deps, t))!;
    const sets = await db.select().from(practiceSet).where(eq(practiceSet.learnerId, id));
    expect(sets.find((s) => s.id === first)?.completedAt).not.toBeNull();
    expect(sets.find((s) => s.id === second)?.completedAt).toBeNull();
    const set = (await readSet(db, id, first))!;
    await expect(
      submitAnswer(
        db,
        id,
        set.items[0].instanceId,
        rightAnswer(set.items[0].key.answer),
        1,
        marking,
        t,
      ),
    ).rejects.toBeInstanceOf(NotAllowed);
  });

  it("belong to their lesson, so its page finds the newest, open or done, with answers kept", async () => {
    const id = await newLearner();
    const t = at("2026-12-01T09:00:00Z");
    expect(await latestLessonSetId(db, id, "f1.counting")).toBeNull();
    const lessonSet = (await createPracticeSet(
      db,
      id,
      {
        context: "lesson",
        purpose: "lesson",
        lessonId: "f1.counting",
        conceptIds: ["f1.counting"],
      },
      deps,
      t,
    ))!;
    // A review that belongs to no lesson is not a lesson's set.
    await createPracticeSet(
      db,
      id,
      { context: "review", purpose: "recall", lessonId: null, conceptIds: ["f1.counting"] },
      deps,
      at("2026-12-01T09:05:00Z"),
    );
    expect(await latestLessonSetId(db, id, "f1.counting")).toBe(lessonSet);
    // More practice from the lesson page belongs to the lesson, and is now the newest.
    const deeper = (await createPracticeSet(
      db,
      id,
      {
        context: "review",
        purpose: "deepen",
        lessonId: "f1.counting",
        conceptIds: ["f1.counting"],
      },
      deps,
      at("2026-12-01T09:10:00Z"),
    ))!;
    expect(await latestLessonSetId(db, id, "f1.counting")).toBe(deeper);

    const item = (await readSet(db, id, deeper))!.items.find(
      (i) => i.key.answer.kind !== "written",
    )!;
    const wrong = wrongAnswer(item.key.answer);
    const right = rightAnswer(item.key.answer);
    await submitAnswer(db, id, item.instanceId, wrong, 1000, marking, at("2026-12-01T09:11:00Z"));
    await submitAnswer(db, id, item.instanceId, right, 1000, marking, at("2026-12-01T09:12:00Z"));
    const kept = (await readSet(db, id, deeper))!.items.find(
      (i) => i.instanceId === item.instanceId,
    )!;
    expect(kept.lastAnswer).toEqual(right);
    expect(kept.firstScore).toBe(0);
    expect(kept.solved).toBe(true);
  });

  it("return nothing when a concept has no items", async () => {
    const id = await newLearner();
    const req = {
      context: "review" as const,
      purpose: "deepen" as const,
      lessonId: null,
      conceptIds: ["f1.addition"],
    };
    // As if Addition's practice had not been written yet.
    const without = {
      ...deps,
      itemsByConcept: new Map([...deps.itemsByConcept].filter(([c]) => c !== "f1.addition")),
    };
    expect(await createPracticeSet(db, id, req, without)).toBeNull();
    expect(await createPracticeSet(db, id, req, deps)).not.toBeNull();
  });

  it("remember the learner's time zone, and pass over one that is not real", async () => {
    const id = await newLearner();
    await saveTimeZone(db, id, "Asia/Kolkata");
    await saveTimeZone(db, id, "Nowhere/Real");
    expect((await learnerSettings(db, id)).timeZone).toBe("Asia/Kolkata");
  });

  it("have no daily limit: three new lessons in one morning, with no deeper practice between", async () => {
    const id = await newLearner();
    const morning = at("2026-11-30T04:00:00Z");
    for (let n = 0; n < 3; n++) {
      // Each lesson is finished and its ideas mastered within the same morning.
      const d = decide(graph, await loadSnapshot(db, id, morning));
      expect(d).toMatchObject({ action: "lesson" });
      const lessonId = (d as { lessonId: string }).lessonId;
      await db.insert(lessonProgress).values({
        learnerId: id,
        lessonId,
        contentVersion: "1",
        status: "completed",
        startedAt: morning,
        completedAt: morning,
      });
      for (const conceptId of graph.lessons.find((l) => l.id === lessonId)!.teaches) {
        await db.insert(conceptState).values({
          learnerId: id,
          conceptId,
          fluencyTheta: 3,
          reasoningTheta: 3,
          fluencyAttempts: 6,
          reasoningAttempts: 3,
          practisedAt: morning,
          stability: 30,
          difficulty: 5,
          lastReviewedAt: morning,
          dueAt: new Date(morning.getTime() + 30 * 86_400_000),
        });
      }
    }
    expect(decide(graph, await loadSnapshot(db, id, morning))).toMatchObject({ action: "lesson" });
  });
});

describe("fresh questions", () => {
  const items = [...byConcept.values()].flat().filter((i) => i.concept === "f1.counting");
  const review = {
    context: "review" as const,
    purpose: "recall" as const,
    lessonId: null,
    conceptIds: ["f1.counting"],
  };
  const instances = (learnerId: string) =>
    db.select().from(itemInstance).where(eq(itemInstance.learnerId, learnerId));

  it("serves a lesson's questions as written, and reviews as variants never seen before", async () => {
    const id = await newLearner();
    const t = at("2026-12-01T09:00:00Z");
    await createPracticeSet(
      db,
      id,
      {
        context: "lesson",
        purpose: "lesson",
        lessonId: "f1.counting",
        conceptIds: ["f1.counting"],
      },
      deps,
      t,
    );
    const lesson = await instances(id);
    expect(lesson.every((i) => i.variantSeed === null && i.source === "template")).toBe(true);
    const text = (i: { prompt: unknown }) => (i.prompt as ItemPrompt).text;
    expect(lesson.every((i) => text(i) === items.find((x) => x.id === i.templateId)!.prompt)).toBe(
      true,
    );

    // Twelve reviews in a row, each closing the last: no generated question comes round again.
    for (let n = 0; n < 12; n++) {
      const random = seeded(n + 1);
      await createPracticeSet(db, id, review, { ...deps, random: () => random.next() }, t);
    }
    const all = await instances(id);
    const generated = all.filter((i) => i.variantSeed !== null);
    expect(generated.length).toBeGreaterThan(12);
    expect(generated.every((i) => hasGenerator(i.templateId))).toBe(true);
    expect(generated.every((i) => i.generatorVersion.startsWith(`${i.templateId}@`))).toBe(true);
    const seen = all.filter((i) => hasGenerator(i.templateId)).map((i) => i.fingerprint);
    expect(new Set(seen).size).toBe(seen.length);
    // Each served variant is the one its seed gives, so a report can name it exactly.
    for (const i of generated.slice(0, 5)) {
      expect(text(i)).toBe(generate(i.templateId, i.variantSeed!).prompt);
    }
  });

  it("uses checked AI variants for templates without a generator, and marks them served", async () => {
    const id = await newLearner();
    const t = at("2026-12-01T09:00:00Z");
    const pooled = items.filter((i) => !hasGenerator(i.id) && i.answer.kind !== "written");
    const rows = await db
      .insert(variant)
      .values(
        pooled.map((i) => ({
          templateId: i.id,
          concept: i.concept,
          prompt: `A fresh question in the spirit of ${i.id}, set in a market.`,
          answer: i.answer,
          hints: i.hints,
          solution: i.solution,
          fingerprint: fingerprint(
            `A fresh question in the spirit of ${i.id}, set in a market.`,
            i.answer,
          ),
          status: "ready" as const,
          model: "claude-sonnet-5-5",
          createdAt: t,
          verifiedAt: t,
        })),
      )
      .returning();
    for (let n = 0; n < 3; n++) {
      const random = seeded(100 + n);
      await createPracticeSet(db, id, review, { ...deps, random: () => random.next() }, t);
    }
    const used = (await instances(id)).filter((i) => i.variantId !== null);
    expect(used.length).toBeGreaterThan(0);
    for (const i of used) {
      const v = rows.find((r) => r.id === i.variantId)!;
      expect(i).toMatchObject({
        source: "ai_variant",
        prompt: { text: v.prompt },
        fingerprint: v.fingerprint,
      });
    }
    // Each is served once: afterwards it is marked, and another learner's pool would not reuse it.
    expect(new Set(used.map((i) => i.variantId)).size).toBe(used.length);
    const after = await db.select().from(variant).where(eq(variant.status, "served"));
    expect(after.map((v) => v.id).sort()).toEqual(used.map((i) => i.variantId).sort());
    await db.delete(variant);
  });
});

describe("recall", () => {
  const lessonSet = (lesson: string) => ({
    context: "lesson" as const,
    purpose: "lesson" as const,
    lessonId: lesson,
    conceptIds: [lesson],
    reviewsBesides: [lesson],
  });

  it("has nothing to review before anything is learnt", async () => {
    const id = await newLearner();
    const setId = (await createPracticeSet(db, id, lessonSet("f1.counting"), deps))!;
    const set = (await readSet(db, id, setId))!;
    expect(set.items.every((i) => i.key.concept === "f1.counting")).toBe(true);
  });

  it("asks exactly five: three due, the most overdue first, then the two weakest", async () => {
    const id = await newLearner();
    const t = at("2026-12-10T09:00:00Z");
    // Four ideas past Practice, their first recall windows open three days after it:
    // Connectives' since 23 November, Statements' 28 November, Addition's 4 December
    // and Counting's 8 December. Division's opens on 12 December, so it is not due yet.
    const practised = {
      "f1.connectives": "2026-11-20",
      "f1.statements": "2026-11-25",
      "f1.addition": "2026-12-01",
      "f1.counting": "2026-12-05",
      "f1.division": "2026-12-09",
    };
    for (const [conceptId, day] of Object.entries(practised)) {
      const when = at(`${day}T09:00:00Z`);
      await db.insert(conceptState).values({
        learnerId: id,
        conceptId,
        practisedAt: when,
        stability: 3,
        difficulty: 5,
        lastReviewedAt: when,
        dueAt: new Date(when.getTime() + 3 * 86_400_000),
      });
    }
    // Two ideas met but not yet past Practice: Multiplication weak in both systems,
    // Place value weak only in reasoning.
    await db.insert(conceptState).values([
      {
        learnerId: id,
        conceptId: "f1.multiplication",
        fluencyTheta: -4,
        reasoningTheta: -4,
        fluencyAttempts: 4,
        reasoningAttempts: 2,
      },
      {
        learnerId: id,
        conceptId: "f1.place-value",
        fluencyTheta: 3,
        reasoningTheta: -2,
        fluencyAttempts: 4,
        reasoningAttempts: 2,
      },
    ]);
    const setId = (await createPracticeSet(db, id, lessonSet("f1.subtraction"), deps, t))!;
    const set = (await readSet(db, id, setId))!;
    const recall = set.items.slice(0, RECALLS_PER_SET);
    expect(recall.map((i) => i.key.concept)).toEqual([
      "f1.connectives",
      "f1.statements",
      "f1.addition",
      "f1.multiplication",
      "f1.place-value",
    ]);
    expect(recall.every((i) => i.role === "recall")).toBe(true);
    // System One only: a choice once past Practice, else the system the idea lags in, and
    // never a long answer.
    expect(recall.slice(0, 3).every((i) => i.mode === "fluency")).toBe(true);
    expect(recall[4].mode).toBe("reasoning");
    expect(recall.some((i) => isLongAnswer(i.key.answer))).toBe(false);
    // No more: the rest are the lesson's own.
    expect(set.items.slice(RECALLS_PER_SET).every((i) => i.key.concept === "f1.subtraction")).toBe(
      true,
    );
    // Never the lesson's own idea, even when it is the most overdue.
    const again = (await createPracticeSet(db, id, lessonSet("f1.connectives"), deps, t))!;
    const next = (await readSet(db, id, again))!.items.slice(0, RECALLS_PER_SET);
    expect(next.map((i) => i.key.concept)).toEqual([
      "f1.statements",
      "f1.addition",
      "f1.counting",
      "f1.multiplication",
      "f1.place-value",
    ]);
    // And every recall question is one never served before, in either set.
    const prints = (await db.select().from(itemInstance).where(eq(itemInstance.learnerId, id)))
      .filter((r) => r.role === "recall")
      .map((r) => r.fingerprint);
    expect(new Set(prints).size).toBe(prints.length);
  });
});

describe("quick questions", () => {
  const t = at("2026-12-01T09:00:00Z");
  const later = (ms: number) => new Date(t.getTime() + ms);
  const req = {
    context: "review" as const,
    purpose: "deepen" as const,
    lessonId: null,
    conceptIds: ["f1.counting"],
  };
  async function quickOne() {
    const id = await newLearner();
    const setId = (await createPracticeSet(db, id, req, deps, t))!;
    const items = (await readSet(db, id, setId))!.items;
    const quick = items.filter((i) => i.mode === "fluency");
    expect(quick.length).toBeGreaterThan(1);
    // System One's short typed answers are timed too; System Two's long answer, one a set, is not.
    const short = items.filter((i) => i.mode === "reasoning" && !isLongAnswer(i.key.answer));
    const long = items.filter((i) => isLongAnswer(i.key.answer));
    expect(short.length).toBeGreaterThan(1);
    expect(long).toHaveLength(1);
    return { id, setId, quick, short, slow: long[0] };
  }

  it("stay covered until Start: nothing but Start can be done with one", async () => {
    const { id, setId, quick, short, slow } = await quickOne();
    const [q] = quick;
    expect(q).toMatchObject({ covered: true, startedAt: null });
    expect(short[0]).toMatchObject({ covered: true, startedAt: null });
    expect(slow).toMatchObject({ covered: false });
    await expect(
      submit(db, id, q.instanceId, rightAnswer(q.key.answer), 1000, marking, t),
    ).rejects.toBeInstanceOf(NotStarted);
    await expect(hint(db, id, q.instanceId)).rejects.toBeInstanceOf(NotStarted);
    await expect(reveal(db, id, q.instanceId, t)).rejects.toBeInstanceOf(NotStarted);
    await expect(report(db, id, q.instanceId, null, t)).rejects.toBeInstanceOf(NotStarted);
    // Only a quick question has a Start.
    await expect(startItem(db, id, slow.instanceId, t)).rejects.toBeInstanceOf(NotAllowed);

    const first = await startItem(db, id, q.instanceId, t);
    expect(first.startedAt.toISOString()).toBe(t.toISOString());
    expect(first.prompt).toEqual(q.prompt);
    // Pressed again, as after a reload, the clock runs on from the first press.
    const again = await startItem(db, id, q.instanceId, later(9_000));
    expect(again.startedAt.toISOString()).toBe(t.toISOString());
    const after = (await readSet(db, id, setId))!.items.find((i) => i.instanceId === q.instanceId)!;
    expect(after).toMatchObject({ covered: false });
  });

  it("are timed on the server from Start, whatever the browser says", async () => {
    const { id, setId, quick } = await quickOne();
    const [inTime, overTime] = quick;
    const allowed = (i: SetItemState) => targetSeconds(i.key.seconds) * 1000;

    await startItem(db, id, inTime.instanceId, t);
    // The browser claims an hour; the server counts from Start, within the grace.
    const quickly = await submit(
      db,
      id,
      inTime.instanceId,
      rightAnswer(inTime.key.answer),
      3_600_000,
      marking,
      later(allowed(inTime) + TIMING.graceMs),
    );
    expect(quickly.result.score).toBe(1);
    expect(quickly.timing).toEqual({
      durationMs: allowed(inTime) + TIMING.graceMs,
      seconds: targetSeconds(inTime.key.seconds),
      overTime: false,
    });

    await startItem(db, id, overTime.instanceId, t);
    // The browser claims a second; the server counts past the time allowed. Right, for half.
    const slowly = await submit(
      db,
      id,
      overTime.instanceId,
      rightAnswer(overTime.key.answer),
      1_000,
      marking,
      later(allowed(overTime) + TIMING.graceMs + 1_000),
    );
    expect(slowly).toMatchObject({ solved: true, timing: { overTime: true } });
    expect(slowly.result.score).toBe(TIMING.overtimeCredit);

    const items = (await readSet(db, id, setId))!.items;
    const late = items.find((i) => i.instanceId === overTime.instanceId)!;
    // Never "right first time" over time, though the answer was right.
    expect(late).toMatchObject({ firstScore: 0.5, firstCorrect: true, solved: true });
    expect(late.firstDurationMs).toBe(allowed(overTime) + TIMING.graceMs + 1_000);
    const [row] = await db
      .select({ durationMs: attempt.durationMs })
      .from(attempt)
      .where(eq(attempt.itemInstanceId, inTime.instanceId));
    expect(row.durationMs).toBe(allowed(inTime) + TIMING.graceMs);
  });

  it("time a short typed answer against its own target, and one served untimed stays so", async () => {
    const { id, short } = await quickOne();
    const [first, second] = short;
    expect(first.key.seconds).toBeGreaterThanOrEqual(TIMING.short.minSeconds);
    expect(first.key.seconds).toBeLessThanOrEqual(TIMING.short.maxSeconds);
    const allowed = targetSeconds(first.key.seconds, "reasoning") * 1000;
    expect(allowed).toBe(first.key.seconds! * 1000);

    // Typed, not a choice, and over its time it counts half, as a choice does.
    expect(first.key.answer.kind).not.toBe("choice");
    await startItem(db, id, first.instanceId, t);
    const late = await submit(
      db,
      id,
      first.instanceId,
      rightAnswer(first.key.answer),
      1_000,
      marking,
      later(allowed + TIMING.graceMs + 1_000),
    );
    expect(late).toMatchObject({
      solved: true,
      timing: { seconds: first.key.seconds, overTime: true },
    });
    expect(late.result.score).toBe(TIMING.overtimeCredit);

    // A short answer served before short answers were timed carries no target: no Start, no clock.
    await db
      .update(itemInstance)
      .set({ key: { ...second.key, seconds: null } })
      .where(eq(itemInstance.id, second.instanceId));
    await expect(startItem(db, id, second.instanceId, t)).rejects.toBeInstanceOf(NotAllowed);
    const untimed = await submit(
      db,
      id,
      second.instanceId,
      rightAnswer(second.key.answer),
      600_000,
      marking,
      later(600_000),
    );
    expect(untimed).toMatchObject({ solved: true, timing: null });
    expect(untimed.result.score).toBe(1);
  });

  it("stay answerable at zero, and time only the first answer", async () => {
    const { id, quick } = await quickOne();
    const [q] = quick;
    await startItem(db, id, q.instanceId, t);
    const wrong = await submit(
      db,
      id,
      q.instanceId,
      wrongAnswer(q.key.answer),
      null,
      marking,
      later(600_000),
    );
    expect(wrong).toMatchObject({ solved: false, timing: { overTime: true } });
    const right = await submit(
      db,
      id,
      q.instanceId,
      rightAnswer(q.key.answer),
      null,
      marking,
      later(700_000),
    );
    expect(right).toMatchObject({ solved: true, first: false, timing: null });
  });
});

describe("completing a lesson", () => {
  const t = at("2026-12-10T09:00:00Z");
  const lessonSet = (lesson: string) => ({
    context: "lesson" as const,
    purpose: "lesson" as const,
    lessonId: lesson,
    conceptIds: [lesson],
    reviewsBesides: [lesson],
  });
  const status = async (learnerId: string, lessonId: string) =>
    (
      await db
        .select()
        .from(lessonProgress)
        .where(and(eq(lessonProgress.learnerId, learnerId), eq(lessonProgress.lessonId, lessonId)))
    )[0]?.status;

  /** A learner with Counting mastered a while ago, starting Statements. */
  async function startStatements() {
    const id = await newLearner();
    await db.insert(conceptState).values({
      learnerId: id,
      conceptId: "f1.counting",
      practisedAt: at("2026-11-01T09:00:00Z"),
      stability: 10,
      difficulty: 5,
      lastReviewedAt: at("2026-11-25T09:00:00Z"),
      dueAt: at("2026-12-05T09:00:00Z"),
    });
    await startLesson(db, id, { id: "f1.statements", version: 1 }, t);
    const setId = (await createPracticeSet(db, id, lessonSet("f1.statements"), deps, t))!;
    const set = (await readSet(db, id, setId))!;
    return {
      id,
      setId,
      recall: set.items.filter((i) => i.role === "recall"),
      own: set.items.filter((i) => i.role === "own"),
    };
  }

  const answer = (id: string, item: SetItemState, right: boolean) =>
    submitAnswer(
      db,
      id,
      item.instanceId,
      right ? rightAnswer(item.key.answer) : wrongAnswer(item.key.answer),
      3000,
      marking,
      t,
    );

  it("marks the recall questions on earlier ideas apart from the lesson's own", async () => {
    const { recall, own } = await startStatements();
    expect(recall).toHaveLength(RECALLS_PER_SET);
    expect(recall.every((i) => i.key.concept === "f1.counting")).toBe(true);
    expect(own.length).toBeGreaterThan(0);
    expect(own.every((i) => i.key.concept === "f1.statements" && i.replaces === null)).toBe(true);
  });

  it("keeps a wrong answer open until it is right", async () => {
    const { id, recall, own } = await startStatements();
    for (const r of recall) await answer(id, r, true);
    const [slip, ...rest] = own;
    expect(await answer(id, slip, false)).toMatchObject({ solved: false, solution: null });
    for (const item of rest) expect((await answer(id, item, true)).setFinished).toBe(false);
    expect(await status(id, "f1.statements")).toBe("started");
    expect((await answer(id, slip, true)).setFinished).toBe(true);
    expect(await status(id, "f1.statements")).toBe("completed");
  });

  it("never holds a lesson back for a wrong recall answer, though each must be answered", async () => {
    const { id, setId, recall, own } = await startStatements();
    for (const item of own) expect((await answer(id, item, true)).setFinished).toBe(false);
    // Every own question is right, but the recall questions have no answers yet.
    expect(await status(id, "f1.statements")).toBe("started");

    // A wrong recall answer shows the worked solution at once, and may be tried again.
    expect(recall).toHaveLength(RECALLS_PER_SET);
    const [first, ...others] = recall;
    const final = others.pop()!;
    const missed = await answer(id, first, false);
    expect(missed).toMatchObject({ solved: false, setFinished: false });
    expect(missed.solution).toBe(first.key.solution);
    const again = await answer(id, first, true);
    expect(again).toMatchObject({ first: false, solved: true });

    for (const r of others) expect((await answer(id, r, true)).setFinished).toBe(false);
    // The last recall question answered wrong finishes the set, and the lesson is complete.
    const last = await answer(id, final, false);
    expect(last).toMatchObject({ solved: false, setFinished: true });
    expect(last.solution).toBe(final.key.solution);
    expect(await status(id, "f1.statements")).toBe("completed");
    // It counts as a review of Counting from first answers: three right of five.
    const [row] = await db
      .select()
      .from(conceptState)
      .where(and(eq(conceptState.learnerId, id), eq(conceptState.conceptId, "f1.counting")));
    expect(row.lastReviewedAt?.toISOString()).toBe(t.toISOString());
    const set = (await readSet(db, id, setId))!;
    expect(set.items.find((i) => i.instanceId === final.instanceId)).toMatchObject({
      solved: false,
      revealed: false,
      attempts: 1,
    });
  });

  it("passes Practice on a clean lesson: every own question right first time, quick and slow", async () => {
    const { id, recall, own } = await startStatements();
    expect(own.some((i) => i.mode === "fluency") && own.some((i) => i.mode === "reasoning")).toBe(
      true,
    );
    // Statements made out to be far harder than it is, so the mastery model's bar is out of
    // reach after one set: only the clean-lesson route can pass Practice here.
    const hard = {
      ...marking,
      typical: new Map([...graph.typical, ["f1.statements", { fluency: 8, reasoning: 8 }]]),
    };
    for (const item of [...recall, ...own])
      await submitAnswer(db, id, item.instanceId, rightAnswer(item.key.answer), 3000, hard, t);
    expect(await status(id, "f1.statements")).toBe("completed");
    const [row] = await db
      .select()
      .from(conceptState)
      .where(and(eq(conceptState.learnerId, id), eq(conceptState.conceptId, "f1.statements")));
    expect(row.practisedAt?.toISOString()).toBe(t.toISOString());
    // Written under its old name too, for a rollback.
    expect(row.masteredAt?.toISOString()).toBe(t.toISOString());
    // Practised, not mastered: that waits for two spaced recalls and the mini-capstone.
    const standing = await loadStanding(db, id, graph, await loadSnapshot(db, id, t));
    expect(standing.ideas.get("f1.statements")).toMatchObject({ mastered: false });
    expect(standing.lessons.get("f1.statements")).toBe("complete");
  });

  it("keeps whether each recall was due for review, and counts one recall a window", async () => {
    const { id, recall, own } = await startStatements();
    for (const item of [...recall, ...own]) await answer(id, item, true);
    const rows = await db
      .select({ role: itemInstance.role, reviewDue: itemInstance.reviewDue })
      .from(itemInstance)
      .where(eq(itemInstance.learnerId, id));
    // Counting was last reviewed 15 days before, with 10 days' stability: its review was due.
    expect(rows.filter((r) => r.role === "recall").map((r) => r.reviewDue)).toEqual(
      Array(RECALLS_PER_SET).fill(true),
    );
    expect(rows.filter((r) => r.role === "own").every((r) => r.reviewDue === null)).toBe(true);
    // Five right on one day: the first counts, and the next window opens seven days on.
    const standing = await loadStanding(db, id, graph, await loadSnapshot(db, id, t));
    expect(standing.ideas.get("f1.counting")?.facts.recall).toMatchObject({ passed: 1 });
  });

  it("brings no fresh question after a recall question's solution, nor outside a lesson's own set", async () => {
    const { id, recall } = await startStatements();
    await answer(id, recall[0], false);
    expect(
      (await revealSolution(db, id, recall[0].instanceId, t, { fresh: deps })).fresh,
    ).toBeNull();

    const deeper = (await createPracticeSet(
      db,
      id,
      {
        context: "review",
        purpose: "deepen",
        lessonId: "f1.counting",
        conceptIds: ["f1.counting"],
      },
      deps,
      t,
    ))!;
    const [item] = (await readSet(db, id, deeper))!.items;
    await answer(id, item, false);
    expect((await revealSolution(db, id, item.instanceId, t, { fresh: deps })).fresh).toBeNull();
    expect((await readSet(db, id, deeper))!.items.every((i) => i.replaces === null)).toBe(true);
  });

  it("picks an Incomplete lesson up where it was left, answers kept", async () => {
    const { id, setId, recall, own } = await startStatements();
    for (const r of recall) await answer(id, r, true);
    await answer(id, own[0], true);
    // Another set opens, which closes the lesson's set before it is done.
    const other = (await createPracticeSet(
      db,
      id,
      { context: "review", purpose: "deepen", lessonId: null, conceptIds: ["f1.counting"] },
      deps,
      at("2026-12-10T09:30:00Z"),
    ))!;
    expect((await readSet(db, id, setId))!.completedAt).not.toBeNull();
    expect(await status(id, "f1.statements")).toBe("started");

    const later = at("2026-12-11T09:00:00Z");
    expect(await reopenLessonSet(db, id, "f1.statements", deps, later)).toBe(setId);
    const kept = (await readSet(db, id, setId))!;
    expect(kept.completedAt).toBeNull();
    expect(kept.items.find((i) => i.instanceId === own[0].instanceId)?.solved).toBe(true);
    expect((await readSet(db, id, other))!.completedAt?.toISOString()).toBe(later.toISOString());
    const s = await loadSnapshot(db, id, later);
    expect(decide(graph, s)).toMatchObject({ action: "resume", kind: "practice", setId });

    // Open already, it is simply the set; a completed lesson has none to pick up.
    expect(await reopenLessonSet(db, id, "f1.statements", deps, later)).toBe(setId);
    for (const item of own.slice(1)) await answer(id, item, true);
    expect(await status(id, "f1.statements")).toBe("completed");
    expect(await reopenLessonSet(db, id, "f1.statements", deps, later)).toBeNull();
  });
});

describe("reporting a problem", () => {
  const req = {
    context: "review" as const,
    purpose: "deepen" as const,
    lessonId: null,
    conceptIds: ["f1.counting"],
  };
  const t = at("2026-12-01T09:00:00Z");
  const state = async (learnerId: string) =>
    (
      await db
        .select()
        .from(conceptState)
        .where(
          and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, "f1.counting")),
        )
    )[0];

  it("sets the question aside, takes its answer back, and keeps the report", async () => {
    const id = await newLearner();
    const setId = (await createPracticeSet(db, id, req, deps, t))!;
    // Two questions in the same mode, so the first gives an ability to come back to.
    const items = (await readSet(db, id, setId))!.items;
    const first = items[0];
    const second = items.find((i) => i !== first && i.mode === first.mode)!;
    await submitAnswer(db, id, first.instanceId, rightAnswer(first.key.answer), 3000, marking, t);
    const before = await state(id);
    await submitAnswer(db, id, second.instanceId, wrongAnswer(second.key.answer), 3000, marking, t);
    const wrong = await state(id);

    const r = await reportProblem(db, id, second.instanceId, "  The numbers do not add up.  ", t);
    expect(r).toEqual({ setFinished: false });
    const back = await state(id);
    const theta = (s: typeof back) =>
      second.mode === "fluency" ? s.fluencyTheta : s.reasoningTheta;
    const tries = (s: typeof back) =>
      second.mode === "fluency" ? s.fluencyAttempts : s.reasoningAttempts;
    expect(theta(wrong)).not.toBeCloseTo(theta(before), 3);
    expect(theta(back)).toBeCloseTo(theta(before), 3);
    expect(tries(back)).toBe(tries(before));

    const set = (await readSet(db, id, setId))!;
    expect(set.items.find((i) => i.instanceId === second.instanceId)).toMatchObject({
      voided: true,
    });
    const [report] = await db.select().from(problemReport).where(eq(problemReport.learnerId, id));
    expect(report).toMatchObject({
      itemInstanceId: second.instanceId,
      templateId: second.templateId,
      note: "The numbers do not add up.",
    });

    // A second report changes nothing, and a set-aside question takes no answers.
    expect(await reportProblem(db, id, second.instanceId, null, t)).toEqual({ setFinished: false });
    await expect(
      submitAnswer(db, id, second.instanceId, rightAnswer(second.key.answer), 3000, marking, t),
    ).rejects.toBeInstanceOf(NotAllowed);
    expect(
      await db.select().from(problemReport).where(eq(problemReport.learnerId, id)),
    ).toHaveLength(1);
  });

  it("finishes the set when the last open question is reported, without counting it", async () => {
    const id = await newLearner();
    const setId = (await createPracticeSet(db, id, req, deps, t))!;
    const items = (await readSet(db, id, setId))!.items;
    for (const item of items.slice(0, -1)) {
      await submitAnswer(db, id, item.instanceId, rightAnswer(item.key.answer), 3000, marking, t);
    }
    const last = items.at(-1)!;
    expect(await reportProblem(db, id, last.instanceId, null, t)).toEqual({ setFinished: true });
    const [row] = await db.select().from(practiceSet).where(eq(practiceSet.id, setId));
    expect(row.completedAt?.toISOString()).toBe(t.toISOString());
    await expect(reportProblem(db, id, last.instanceId, null, t)).rejects.toBeInstanceOf(
      NotAllowed,
    );
  });

  it("retires a reported AI variant for good", async () => {
    const id = await newLearner();
    const item = [...byConcept.get("f1.counting")!].find(
      (i) => !hasGenerator(i.id) && i.answer.kind === "word",
    )!;
    const prompt = `Reported soon: a variant of ${item.id}.`;
    const [v] = await db
      .insert(variant)
      .values({
        templateId: item.id,
        concept: item.concept,
        prompt,
        answer: item.answer,
        hints: item.hints,
        solution: item.solution,
        fingerprint: fingerprint(prompt, item.answer),
        status: "ready",
        model: "claude-sonnet-5-5",
        createdAt: t,
      })
      .returning();
    // Only this template, so the set has to use it.
    const only = new Map([["f1.counting", [item]]]);
    const setId = (await createPracticeSet(db, id, req, { ...deps, itemsByConcept: only }, t))!;
    const served = (await readSet(db, id, setId))!.items.find((i) =>
      i.prompt.text.includes("Reported soon"),
    );
    expect(served).toBeDefined();
    await reportProblem(db, id, served!.instanceId, null, t);
    const [after] = await db.select().from(variant).where(eq(variant.id, v.id));
    expect(after).toMatchObject({
      status: "retired",
      reason: "Reported as a problem by the learner.",
    });
  });

  it("refuses another learner's question", async () => {
    const id = await newLearner();
    const other = await newLearner();
    const setId = (await createPracticeSet(db, id, req, deps, t))!;
    const [item] = (await readSet(db, id, setId))!.items;
    await expect(reportProblem(db, other, item.instanceId, null, t)).rejects.toBeInstanceOf(
      NotFound,
    );
  });
});
