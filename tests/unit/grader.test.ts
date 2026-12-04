/**
 * The rubric grader: how a rubric's marks become a verdict, what the grader
 * is shown (and never shown), second opinions, appeals, and what a learner
 * sees. Recorded-shape responses are replayed through the real SDK.
 */
import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AiRefusal } from "@/lib/ai/call";
import type { WrittenSpec } from "@/lib/assess/answers";
import {
  answerMessage,
  GRADER_INSTRUCTIONS,
  gradeAppeal,
  gradeWritten,
  itemContext,
  storedGrading,
  toCheckResult,
  weakConcepts,
  type Grade,
} from "@/lib/assess/grade";
import { numberLines, PASS_MARK, rubricScore, rubricVerdict } from "@/lib/assess/rubric";
import { recordUsage } from "@/lib/ai/usage";
import { loadContent } from "@/lib/content/load";
import { aiUsage, attempt, conceptState, learner } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { buildEngineGraph, itemsByConcept } from "@/lib/learn/content-graph";
import { applyCorrection, freshProgress, stepSize } from "@/lib/learn/mastery";
import {
  createPracticeSet,
  NotAllowed,
  peekItem,
  readSet,
  recordAppeal,
  revealSolution,
  submitAnswer,
} from "@/lib/learn/store";
import type { Fixture } from "../support/anthropic-replay";
import { replayClient } from "../support/anthropic-replay";
import { anchorAnswers, anchorGrade, markByAnchors } from "../support/anchor-grader";
import { freshDatabase } from "../support/pglite";

const content = loadContent();
const fingers = content.items.find((i) => i.id === "f1.counting.prove-through-fingers")!;
const spec = fingers.answer as WrittenSpec;
const request = {
  prompt: fingers.prompt,
  spec,
  solution: fingers.solution,
  text: "Each red bead has a finger.\n\nEach finger has a blue bead.\nSo they are the same size.",
};

type Raw = {
  criteria: Record<string, { reason: string; score: number }>;
  failure: { line: number; kind: string; why: string } | null;
  summary: string;
  confidence: "high" | "medium" | "low";
};

const marks = (scores: number[]): Raw["criteria"] =>
  Object.fromEntries(
    spec.rubric.map((r, i) => [
      r.criterion,
      { reason: `Reason for ${r.criterion}.`, score: scores[i] },
    ]),
  );

function graded(raw: Raw, model = "claude-opus-5-5"): Fixture {
  return {
    recorded: "2026-11-30",
    source: "Built in the test to the documented response shape.",
    message: {
      id: `msg_${Math.random().toString(36).slice(2)}`,
      model,
      content: [
        { type: "thinking", thinking: "", signature: "EsgBCkYICxgCKkB0ZXN0LXNpZ25hdHVyZQ" },
        { type: "text", text: JSON.stringify(raw) },
      ],
      stop_reason: "end_turn",
      usage: {
        input_tokens: 900,
        output_tokens: 2400,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 1800,
        cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 0 },
      },
    },
  };
}

const excellent: Raw = {
  criteria: marks([2, 2, 2, 2]),
  failure: null,
  summary: "Every step follows.",
  confidence: "high",
};
const gap: Raw = {
  criteria: marks([2, 1, 0, 1]),
  failure: { line: 3, kind: "missing-case", why: "You have not checked the blue beads." },
  summary: "One direction is missing.",
  confidence: "high",
};

let db: AppDb;
let close: () => Promise<void>;
beforeAll(async () => {
  ({ db, close } = await freshDatabase());
}, 60_000);
afterAll(async () => close());
beforeEach(async () => {
  await db.delete(aiUsage);
});

describe("rubric marks", () => {
  it("turn criterion scores into a share of the points", () => {
    expect(rubricScore([2, 2, 2, 2])).toBe(1);
    expect(rubricScore([2, 1, 0, 1])).toBe(0.5);
    expect(rubricScore([])).toBe(0);
  });

  it("count as right only with no failing line, nothing at zero, and the pass mark", () => {
    expect(rubricVerdict([2, 2, 2, 2], null)).toBe(true);
    expect(rubricVerdict([2, 2, 1, 1], null)).toBe(true);
    expect(rubricScore([2, 2, 1, 1])).toBe(PASS_MARK);
    expect(rubricVerdict([2, 2, 2, 2], 3)).toBe(false);
    expect(rubricVerdict([2, 2, 2, 0], null)).toBe(false);
    expect(rubricVerdict([2, 1, 1, 1], null)).toBe(false);
  });

  it("number an answer's lines as the learner sees them, without blank lines", () => {
    expect(numberLines("a\n\n  \nb\r\nc  ")).toEqual(["a", "b", "c"]);
  });

  it("agree with every anchor in the content, by construction", () => {
    for (const item of content.items) {
      if (item.answer.kind !== "written") continue;
      for (const a of item.answer.anchors) {
        const g = anchorGrade(item.answer, a.answer);
        const scores = item.answer.rubric.map((r) => a.scores[r.criterion]);
        expect(g.correct).toBe(rubricVerdict(scores, a.failsAt));
      }
    }
  });
});

describe("what the grader is shown", () => {
  it("gets the question, rubric guides, reference and other routes, cached", async () => {
    const { client, seen } = replayClient([graded(excellent)]);
    await gradeWritten({ client, db }, request);
    const body = seen[0].body as {
      model: string;
      system: Array<{ text: string; cache_control?: unknown }>;
      messages: Array<{ content: string }>;
      output_config: { effort: string; format: { type: string; schema: Record<string, unknown> } };
      fallbacks?: string;
    };
    expect(body.model).toBe("claude-opus-5-5");
    expect(body.output_config.effort).toBe("high");
    expect(body.fallbacks).toBe("default");
    expect(body.system[0].text).toBe(GRADER_INSTRUCTIONS);
    expect(body.system[1].text).toBe(itemContext(request));
    for (const block of body.system) expect(block.cache_control).toEqual({ type: "ephemeral" });
    for (const r of spec.rubric) expect(body.system[1].text).toContain(r.guide);
    expect(body.system[1].text).toContain(spec.alternatives[0]);
    expect(body.system[1].text).toContain(fingers.solution.trim().slice(0, 60));

    const schema = JSON.stringify(body.output_config.format.schema);
    expect(body.output_config.format.type).toBe("json_schema");
    for (const r of spec.rubric) expect(schema).toContain(`"${r.criterion}"`);
  });

  it("numbers the learner's lines, skipping blank ones", () => {
    expect(answerMessage(numberLines(request.text))).toBe(
      "<answer>\n1: Each red bead has a finger.\n2: Each finger has a blue bead.\n3: So they are the same size.\n</answer>",
    );
  });

  it("never sees the anchors it is tested against", async () => {
    const { client, seen } = replayClient([graded(gap)]);
    await gradeWritten({ client, db }, request);
    const sent = JSON.stringify(seen[0].body);
    for (const a of spec.anchors) {
      for (const line of numberLines(a.answer)) {
        if (!request.text.includes(line)) expect(sent).not.toContain(line);
      }
    }
  });

  it("is told on appeal to grade afresh, with the note, at higher effort", async () => {
    const { client, seen } = replayClient([graded(excellent)]);
    const g = await gradeAppeal({ client, db }, request, "Line 2 covers the blue beads.");
    expect(g.correct).toBe(true);
    const body = seen[0].body as {
      max_tokens: number;
      output_config: { effort: string };
      messages: Array<{ content: string }>;
    };
    expect(body.output_config.effort).toBe("xhigh");
    expect(body.max_tokens).toBe(64_000);
    expect(body.messages[0].content).toContain(
      "<learner_note>\nLine 2 covers the blue beads.\n</learner_note>",
    );
    expect(body.messages[0].content).toContain("not evidence that the answer is right");
  });
});

describe("grading", () => {
  it("works out the mark in code and finds the failing line", async () => {
    const { client } = replayClient([graded(gap)]);
    const g = await gradeWritten({ client, db }, request);
    expect(g.flagged).toBe(false);
    expect(g.gradings).toHaveLength(1);
    expect(g.shown).toMatchObject({
      score: 0.5,
      correct: false,
      failure: { line: 3, kind: "missing-case" },
      model: "claude-opus-5-5",
    });
    expect(g.shown.costUsd).toBeGreaterThan(0);
    const [row] = await db.select().from(aiUsage);
    expect(row).toMatchObject({ purpose: "grading", model: "claude-opus-5-5" });
  });

  it("keeps a failing line inside the answer", async () => {
    const { client } = replayClient([
      graded({ ...gap, failure: { line: 40, kind: "non-sequitur", why: "x" } }),
    ]);
    const g = await gradeWritten({ client, db }, request);
    expect(g.shown.failure?.line).toBe(3);
  });

  it("asks for a second opinion when unsure, and keeps the first when they agree", async () => {
    const { client, remaining } = replayClient([
      graded({ ...excellent, confidence: "medium" }),
      graded(excellent),
    ]);
    const g = await gradeWritten({ client, db }, request);
    expect(remaining()).toBe(0);
    expect(g.gradings).toHaveLength(2);
    expect(g.flagged).toBe(false);
    expect(g.shown).toBe(g.gradings[0]);
  });

  it("asks for a second opinion on a borderline mark", async () => {
    const borderline: Raw = { ...excellent, criteria: marks([2, 2, 1, 1]) };
    const { client, remaining } = replayClient([graded(borderline), graded(borderline)]);
    const g = await gradeWritten({ client, db }, request);
    expect(remaining()).toBe(0);
    expect(g.shown.correct).toBe(true);
  });

  it("shows the lower grade, with a flag, when the two disagree", async () => {
    const { client } = replayClient([graded({ ...excellent, confidence: "low" }), graded(gap)]);
    const g = await gradeWritten({ client, db }, request);
    expect(g.flagged).toBe(true);
    expect(g.shown).toBe(g.gradings[1]);
    expect(g.shown.correct).toBe(false);
  });

  it("still gets the second opinion however much the month has cost: there is no cap", async () => {
    await recordUsage(
      db,
      {
        learnerId: null,
        purpose: "tutor",
        model: "claude-sonnet-5-5",
        tokens: { input: 0, output: 0, cacheRead: 0, cacheWrite5m: 0, cacheWrite1h: 0 },
        costUsd: 1000,
        batch: false,
        requestId: null,
      },
      new Date(),
    );
    const { client, remaining } = replayClient([
      graded({ ...excellent, confidence: "low" }),
      graded(gap),
    ]);
    const g = await gradeWritten({ client, db }, request);
    expect(remaining()).toBe(0);
    expect(g.gradings).toHaveLength(2);
    expect(g.flagged).toBe(true);
  });

  it("goes without a second opinion that the model declines", async () => {
    const refused: Fixture = {
      ...graded(excellent),
      message: { ...graded(excellent).message, content: [], stop_reason: "refusal" },
    };
    const { client } = replayClient([graded({ ...excellent, confidence: "low" }), refused]);
    const g = await gradeWritten({ client, db }, request);
    expect(g.gradings).toHaveLength(1);
    expect(g.shown.correct).toBe(true);
  });

  it("refuses when the first grading is declined", async () => {
    const refused: Fixture = {
      ...graded(excellent),
      message: { ...graded(excellent).message, content: [], stop_reason: "refusal" },
    };
    await expect(
      gradeWritten({ client: replayClient([refused]).client, db }, request),
    ).rejects.toBeInstanceOf(AiRefusal);
  });

  it("grades however much the month has cost: there is no hard stop", async () => {
    await recordUsage(
      db,
      {
        learnerId: null,
        purpose: "tutor",
        model: "claude-sonnet-5-5",
        tokens: { input: 0, output: 0, cacheRead: 0, cacheWrite5m: 0, cacheWrite1h: 0 },
        costUsd: 1000,
        batch: false,
        requestId: null,
      },
      new Date(),
    );
    const { client, seen } = replayClient([graded(excellent)]);
    await expect(gradeWritten({ client, db }, request)).resolves.toMatchObject({
      shown: { correct: true },
    });
    expect(seen).toHaveLength(1);
  });
});

describe("what the learner sees", () => {
  const grade: Grade = {
    criteria: spec.rubric.map((r, i) => ({
      id: r.criterion,
      label: r.criterion,
      score: ([2, 1, 0, 1] as const)[i],
      reason: "r",
    })),
    failure: { line: 3, kind: "missing-case", why: "You have not checked the blue beads." },
    confidence: "high",
    summary: "One direction is missing.",
    score: 0.5,
    correct: false,
    model: "claude-opus-5-5",
    costUsd: 0.05,
  };

  it("leads with the verdict, points at the line, and offers an appeal", () => {
    const r = toCheckResult(grade, request.text, { flagged: true, appeal: null, appealable: true });
    expect(r.message).toBe("Not yet. One direction is missing.");
    expect(r.lineIssues).toEqual([{ line: 3, message: "You have not checked the blue beads." }]);
    expect(r.rubric).toMatchObject({
      failure: { line: 3, label: "Missing case" },
      flagged: true,
      appealable: true,
      lines: numberLines(request.text),
    });
  });

  it("offers no appeal on a right answer", () => {
    const right = { ...grade, correct: true, failure: null, score: 1 };
    const r = toCheckResult(right, request.text, {
      flagged: false,
      appeal: null,
      appealable: true,
    });
    expect(r.rubric?.appealable).toBe(false);
    expect(r.message.startsWith("Correct.")).toBe(true);
  });

  it("names the concepts behind criteria that scored zero", () => {
    const mapped: WrittenSpec = {
      ...spec,
      rubric: spec.rubric.map((r) =>
        r.criterion === "cases" ? { ...r, concepts: ["f1.counting"] } : r,
      ),
    };
    expect(weakConcepts(mapped, grade)).toEqual(["f1.counting"]);
    expect(weakConcepts(spec, grade)).toEqual([]);
  });
});

describe("appeals and the practice store", () => {
  const graph = buildEngineGraph(content, { drafts: true });
  const writtenOnly = new Map([
    [
      "f1.counting",
      itemsByConcept(content)
        .get("f1.counting")!
        .filter((i) => i.id === fingers.id),
    ],
  ]);
  const t0 = new Date("2026-12-01T09:00:00Z");

  async function setWithWrittenItem() {
    const [row] = await db
      .insert(learner)
      .values({ passphraseHash: "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA" })
      .returning();
    const setId = (await createPracticeSet(
      db,
      row.id,
      { context: "review", purpose: "deepen", lessonId: null, conceptIds: ["f1.counting"] },
      { itemsByConcept: writtenOnly, typical: graph.typical, random: () => 0.5 },
      t0,
    ))!;
    const set = (await readSet(db, row.id, setId))!;
    return { learnerId: row.id, setId, item: set.items[0] };
  }

  const theta = async (learnerId: string) =>
    (
      await db
        .select()
        .from(conceptState)
        .where(
          and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, "f1.counting")),
        )
    )[0];

  it("records a rubric grading in full with the attempt", async () => {
    const { learnerId, item } = await setWithWrittenItem();
    const { wrong } = anchorAnswers(spec);
    const r = await submitAnswer(
      db,
      learnerId,
      item.instanceId,
      { kind: "written", text: wrong },
      60_000,
      { mark: markByAnchors, typical: graph.typical },
      t0,
    );
    expect(r).toMatchObject({ first: true, solved: false });
    const [row] = await db.select().from(attempt).where(eq(attempt.learnerId, learnerId));
    expect(row).toMatchObject({ grader: "rubric", graderModel: "anchor-grader" });
    expect(row.feedback).toMatchObject({ graderVersion: "1", correct: false });
    const peek = await peekItem(db, learnerId, item.instanceId);
    expect(peek).toMatchObject({ kind: "written", attempts: 1, appealed: false });
  });

  it("raises the mark on a successful appeal, and corrects the estimate", async () => {
    const { learnerId, item } = await setWithWrittenItem();
    const { wrong, right } = anchorAnswers(spec);
    await submitAnswer(
      db,
      learnerId,
      item.instanceId,
      { kind: "written", text: wrong },
      60_000,
      { mark: markByAnchors, typical: graph.typical },
      t0,
    );
    const before = await theta(learnerId);
    const [first] = await db.select().from(attempt).where(eq(attempt.learnerId, learnerId));

    const fresh = anchorGrade(spec, right);
    const out = await recordAppeal(
      db,
      learnerId,
      item.instanceId,
      first.id,
      { note: "I covered both directions.", grade: fresh },
      { typical: graph.typical },
      t0,
    );
    expect(out).toMatchObject({ raised: true, solved: true, credited: 1, setFinished: true });
    expect(out.solution).toBe(fingers.solution);

    const after = await theta(learnerId);
    expect(after.reasoningAttempts).toBe(before.reasoningAttempts);
    expect(after.reasoningTheta - before.reasoningTheta).toBeCloseTo(
      stepSize(0) * (1 - first.score),
    );
    const [row] = await db.select().from(attempt).where(eq(attempt.id, first.id));
    expect(row).toMatchObject({ score: 1, outcome: "correct" });
    expect(row.feedback).toMatchObject({
      correct: true,
      appeal: { outcome: "raised", note: "I covered both directions." },
    });
  });

  it("keeps the mark when the fresh grading is no higher, and allows one appeal", async () => {
    const { learnerId, item } = await setWithWrittenItem();
    const { wrong } = anchorAnswers(spec);
    await submitAnswer(
      db,
      learnerId,
      item.instanceId,
      { kind: "written", text: wrong },
      60_000,
      { mark: markByAnchors, typical: graph.typical },
      t0,
    );
    const before = await theta(learnerId);
    const [first] = await db.select().from(attempt).where(eq(attempt.learnerId, learnerId));
    const out = await recordAppeal(
      db,
      learnerId,
      item.instanceId,
      first.id,
      { note: "", grade: anchorGrade(spec, wrong) },
      { typical: graph.typical },
      t0,
    );
    expect(out).toMatchObject({ raised: false, solved: false, credited: first.score });
    expect((await theta(learnerId)).reasoningTheta).toBe(before.reasoningTheta);
    expect((await peekItem(db, learnerId, item.instanceId)).appealed).toBe(true);
    await expect(
      recordAppeal(
        db,
        learnerId,
        item.instanceId,
        first.id,
        { note: "", grade: anchorGrade(spec, anchorAnswers(spec).right) },
        { typical: graph.typical },
        t0,
      ),
    ).rejects.toBeInstanceOf(NotAllowed);
  });

  it("lets a written question be set aside unanswered only when asked to", async () => {
    const { learnerId, item, setId } = await setWithWrittenItem();
    await expect(revealSolution(db, learnerId, item.instanceId, t0)).rejects.toBeInstanceOf(
      NotAllowed,
    );
    const r = await revealSolution(db, learnerId, item.instanceId, t0, { allowUnanswered: true });
    expect(r).toMatchObject({ solution: fingers.solution, setFinished: true });
    expect((await readSet(db, learnerId, setId))!.completedAt).not.toBeNull();
  });

  it("sends a mastered concept behind a zero-scoring criterion back into review", async () => {
    const { learnerId, item } = await setWithWrittenItem();
    const memory = {
      stability: 30,
      difficulty: 5,
      lastReviewedAt: new Date("2026-11-20T09:00:00Z"),
    };
    await db.insert(conceptState).values({
      learnerId,
      conceptId: "f0.elsewhere",
      fluencyTheta: 3,
      reasoningTheta: 3,
      fluencyAttempts: 10,
      reasoningAttempts: 10,
      stability: memory.stability,
      difficulty: memory.difficulty,
      lastReviewedAt: memory.lastReviewedAt,
      practisedAt: new Date("2026-11-10T09:00:00Z"),
      dueAt: new Date("2026-12-20T09:00:00Z"),
      updatedAt: new Date("2026-11-20T09:00:00Z"),
    });
    await submitAnswer(
      db,
      learnerId,
      item.instanceId,
      { kind: "written", text: anchorAnswers(spec).wrong },
      60_000,
      {
        mark: (key, answer) => ({ ...markByAnchors(key, answer), weakConcepts: ["f0.elsewhere"] }),
        typical: graph.typical,
      },
      t0,
    );
    const [row] = await db
      .select()
      .from(conceptState)
      .where(
        and(eq(conceptState.learnerId, learnerId), eq(conceptState.conceptId, "f0.elsewhere")),
      );
    expect(row.lastReviewedAt?.toISOString()).toBe(t0.toISOString());
    expect(row.stability!).toBeLessThan(memory.stability);
    expect(row.dueAt!.getTime()).toBeLessThan(new Date("2026-12-20T09:00:00Z").getTime());
  });

  it("corrects mastery after the fact without taking it away", () => {
    const typical = { fluency: 0, reasoning: 0 };
    const p = { ...freshProgress(), reasoningTheta: 1, reasoningAttempts: 3 };
    const up = applyCorrection(
      p,
      { mode: "reasoning", delta: 0.5, attemptsBefore: 2 },
      typical,
      t0,
    );
    expect(up.reasoningTheta).toBeCloseTo(1 + stepSize(2) * 0.5);
    expect(up.reasoningAttempts).toBe(3);
  });

  it("stores what the shown grading was", () => {
    const g = anchorGrade(spec, anchorAnswers(spec).right);
    expect(storedGrading(spec, { shown: g, gradings: [g], flagged: false })).toMatchObject({
      rawScore: 1,
      correct: true,
      flagged: false,
      weakConcepts: [],
    });
  });
});
