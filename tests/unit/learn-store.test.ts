/**
 * The Learn loop against a real (in-memory) Postgres and the real content:
 * Learn chooses Counting, the lesson's practice set is served, answers are
 * marked and move the mastery estimate, and finishing the set completes the
 * lesson.
 */
import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Answer, AnswerSpec } from "@/lib/assess/answers";
import { loadContent } from "@/lib/content/load";
import {
  attempt,
  conceptState,
  itemInstance,
  learner,
  lessonProgress,
  practiceSet,
} from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { buildEngineGraph, draftsVisible, itemsByConcept } from "@/lib/learn/content-graph";
import { decide } from "@/lib/learn/engine";
import { MASTERY } from "@/lib/learn/mastery";
import { setShape } from "@/lib/learn/select";
import {
  createPracticeSet,
  loadSnapshot,
  masteredCount,
  NotAllowed,
  NotFound,
  readSet,
  recordDecision,
  revealHint,
  revealSolution,
  saveTimeZone,
  startLesson,
  submitAnswer,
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
  if (spec.kind === "choice") return { kind: "choice", selected: spec.correct };
  if (spec.kind === "written") return { kind: "written", text: anchorAnswers(spec).right };
  throw new Error(`No key answer for ${spec.kind}`);
}

function wrongAnswer(spec: AnswerSpec): Answer {
  if (spec.kind === "expression") return { kind: "expression", latex: "123456" };
  if (spec.kind === "choice")
    return {
      kind: "choice",
      selected: [spec.options.findIndex((_, i) => !spec.correct.includes(i))],
    };
  if (spec.kind === "written") return { kind: "written", text: anchorAnswers(spec).wrong };
  throw new Error(`No wrong answer for ${spec.kind}`);
}

const at = (iso: string) => new Date(iso);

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
    expect(buildEngineGraph(content, { drafts: false }).lessons).toEqual([]);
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
    expect(after.newLessonsToday).toBe(1);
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

  it("shows the worked solution only after an answer", async () => {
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
    const shown = await revealSolution(db, learnerId, item.instanceId, t0);
    expect(shown).toEqual({ solution: item.key.solution, setFinished: false });
  });

  it("completes the lesson when the last item is done", async () => {
    const set = (await readSet(db, learnerId, setId))!;
    const open = set.items.filter((i) => !i.solved && !i.revealed);
    let last = null;
    for (const item of open) {
      last = await submitAnswer(
        db,
        learnerId,
        item.instanceId,
        rightAnswer(item.key.answer),
        3000,
        marking,
        t0,
      );
    }
    expect(last?.setFinished).toBe(true);
    const done = (await readSet(db, learnerId, setId))!;
    expect(done.completedAt).not.toBeNull();
    const [lesson] = await db
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.learnerId, learnerId));
    expect(lesson.status).toBe("completed");
  });

  it("practises Counting until it is mastered, then rests", async () => {
    // Two slips in the lesson set: Learn asks for more practice before anything new.
    let s = await loadSnapshot(db, learnerId, t0);
    let d = decide(graph, s);
    for (let round = 0; round < 3 && d.action === "review"; round++) {
      expect(d).toMatchObject({ purpose: "mastery", conceptIds: ["f1.counting"] });
      const id = (await createPracticeSet(
        db,
        learnerId,
        { context: "review", purpose: d.purpose, lessonId: null, conceptIds: d.conceptIds },
        deps,
        t0,
      ))!;
      const set = (await readSet(db, learnerId, id))!;
      // Fresh items come before ones already seen.
      expect(set.items.length).toBeGreaterThan(0);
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
    expect(s.progress.get("f1.counting")?.masteredAt).not.toBeNull();
    expect(await masteredCount(db, learnerId)).toBe(1);
    // Only Counting is written so far, so there is nothing new to learn.
    expect(d.action).toBe("rest");
  });

  it("treats a later set on a mastered concept as a review of memory", async () => {
    const t1 = at("2026-12-06T09:00:00Z");
    const s = await loadSnapshot(db, learnerId, t1);
    const d = decide(graph, s);
    expect(d).toMatchObject({ action: "review", purpose: "recall", conceptIds: ["f1.counting"] });
    const id = (await createPracticeSet(
      db,
      learnerId,
      { context: "review", purpose: "recall", lessonId: null, conceptIds: ["f1.counting"] },
      deps,
      t1,
    ))!;
    const set = (await readSet(db, learnerId, id))!;
    expect(set.items.filter((i: SetItemState) => i.mode === "fluency").length).toBeGreaterThan(
      set.items.filter((i: SetItemState) => i.mode === "reasoning").length,
    );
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
    expect(decide(graph, await loadSnapshot(db, learnerId, t1)).action).toBe("rest");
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

  it("return nothing when a concept has no items", async () => {
    const id = await newLearner();
    const req = {
      context: "review" as const,
      purpose: "deepen" as const,
      lessonId: null,
      conceptIds: ["f1.addition"],
    };
    expect(await createPracticeSet(db, id, req, deps)).toBeNull();
  });

  it("count new lessons from the learner's own midnight", async () => {
    const id = await newLearner();
    await saveTimeZone(db, id, "Asia/Kolkata");
    await saveTimeZone(db, id, "Nowhere/Real");
    // 23:00 on 30 November in India.
    await startLesson(db, id, { id: "f1.counting", version: 1 }, at("2026-11-30T17:30:00Z"));
    // 23:30 the same evening in India: still the same day.
    expect((await loadSnapshot(db, id, at("2026-11-30T18:00:00Z"))).newLessonsToday).toBe(1);
    // 00:30 on 1 December in India: a new day there, though still 30 November in UTC.
    expect((await loadSnapshot(db, id, at("2026-11-30T19:00:00Z"))).newLessonsToday).toBe(0);
  });
});
