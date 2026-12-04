/**
 * Capstones: the verdict on the whole, what the grader is sent, and the
 * life of a submission in the database, from the first saved draft through
 * revisions, a rest after a round, a stalled grading and the portfolio.
 * Grading runs through the real SDK against a stand-in that marks each part
 * as its anchor is marked.
 */
import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiUnavailable } from "@/lib/ai/call";
import { ROUTES } from "@/lib/ai/models";
import {
  capstoneVerdict,
  gradePart,
  MAX_SUBMISSIONS,
  partRequest,
  REST_DAYS,
  weakConcepts,
  type PartGrade,
} from "@/lib/capstone/grade";
import { runGrading } from "@/lib/capstone/run";
import {
  capstoneProgress,
  capstoneState,
  cleanAnswers,
  portfolio,
  readAnswers,
  restartGrading,
  saveDraft,
  startRevision,
  STALLED_AFTER_MS,
  submitDraft,
  type Answers,
} from "@/lib/capstone/store";
import { loadContent, type CapstoneInfo } from "@/lib/content/load";
import { capstoneSubmission, conceptState, learner } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { buildEngineGraph } from "@/lib/learn/content-graph";
import { NotAllowed } from "@/lib/learn/store";
import { anchorClient } from "../support/anchor-client";
import { anchorGrade } from "../support/anchor-grader";
import { freshDatabase } from "../support/pglite";

const DAY = 86_400_000;
const content = loadContent();
const mini = content.capstones.find((c) => c.id === "f1.mini-1")!;

/** The answers an anchor of the given label gives, for each part, or the excellent one. */
function answersFrom(capstone: CapstoneInfo, labels: Record<string, string> = {}): Answers {
  return Object.fromEntries(
    capstone.parts.map((p) => {
      const want = labels[p.id] ?? p.answer.anchors[0].label;
      const anchor = p.answer.anchors.find((a) => a.label === want)!;
      return [p.id, anchor.answer];
    }),
  );
}

/** Grades as the anchors mark, without the grader: for the pure functions. */
function gradesFor(capstone: CapstoneInfo, answers: Answers): Record<string, PartGrade> {
  return Object.fromEntries(
    capstone.parts.map((p) => {
      const shown = anchorGrade(p.answer, answers[p.id] ?? "");
      return [p.id, { shown, gradings: [shown], flagged: false }];
    }),
  );
}

describe("mini-capstone 1", () => {
  it("is open to Learn, closing every concept of Foundations 1", () => {
    const graph = buildEngineGraph(content, { drafts: false });
    const open = graph.capstones?.find((c) => c.id === "f1.mini-1");
    expect(open).toMatchObject({ kind: "mini", minutes: 90 });
    const f1 = [...content.concepts.values()].filter((c) => c.batch === "foundations-1");
    expect(new Set(open!.closes)).toEqual(new Set(f1.map((c) => c.id)));
  });

  it("asks for the four things the plan names", () => {
    expect(mini.parts.map((p) => p.id)).toEqual(["define", "sums", "refute", "argument"]);
  });
});

describe("the verdict", () => {
  it("passes when every part meets its rubric", () => {
    const v = capstoneVerdict(mini, gradesFor(mini, answersFrom(mini)));
    expect(v).toEqual({ passed: true, score: 1 });
  });

  it("does not pass with a failing line anywhere, even when the total is high", () => {
    const answers = answersFrom(mini, { define: "k not said to be whole" });
    const v = capstoneVerdict(mini, gradesFor(mini, answers));
    expect(v.score).toBeGreaterThan(0.9);
    expect(v.passed).toBe(false);
  });

  it("does not pass with a criterion at zero, or a part not yet graded", () => {
    const answers = answersFrom(mini, { define: "last digit" });
    const grades = gradesFor(mini, answers);
    expect(grades.define.shown.failure).toBeNull();
    expect(capstoneVerdict(mini, grades).passed).toBe(false);
    const some = gradesFor(mini, answersFrom(mini));
    delete some.argument;
    expect(capstoneVerdict(mini, some).passed).toBe(false);
  });

  it("needs 75 per cent over every criterion of every part", () => {
    const grades = gradesFor(mini, answersFrom(mini));
    // Every criterion at 1 of 2, no failing line: met everywhere, but half the points.
    for (const g of Object.values(grades)) {
      g.shown = { ...g.shown, criteria: g.shown.criteria.map((c) => ({ ...c, score: 1 })) };
    }
    expect(capstoneVerdict(mini, grades)).toEqual({ passed: false, score: 0.5 });
  });

  it("sends the concepts behind weak criteria back into review, the weaker the sooner", () => {
    const answers = answersFrom(mini, { argument: "valid because the conclusion is likely" });
    const weak = weakConcepts(mini, gradesFor(mini, answers));
    const ids = weak.map((w) => w.conceptId).sort();
    expect(ids).toEqual(["f1.counterexamples", "f1.validity"]);
    // Validity is marked only by the argument's form criterion, which scored 0.
    expect(weak.find((w) => w.conceptId === "f1.validity")!.mean).toBe(0);
    // Counterexamples also earns full marks in the refutations, so it is weak, not lost.
    expect(weak.find((w) => w.conceptId === "f1.counterexamples")!.mean).toBeGreaterThan(0.5);
    expect(weakConcepts(mini, gradesFor(mini, answersFrom(mini)))).toEqual([]);
  });
});

describe("grading a part", () => {
  it("goes to the capstone route, at the highest effort, with the part set in its capstone", async () => {
    const { client, seen } = anchorClient(content);
    const part = mini.parts[1];
    const { db, close } = await freshDatabase();
    try {
      const g = await gradePart({ client, db }, mini, part, part.answer.anchors[0].answer);
      expect(g.shown.correct).toBe(true);
    } finally {
      await close();
    }
    expect(seen).toHaveLength(1);
    const body = seen[0].body as {
      model: string;
      output_config: { effort: string };
      max_tokens: number;
      system: Array<{ text: string }>;
    };
    expect(body.model).toBe(ROUTES.capstone_grading.model);
    expect(body.output_config.effort).toBe("max");
    expect(body.max_tokens).toBe(ROUTES.capstone_grading.maxTokens);
    const context = body.system.map((b) => b.text).join("\n");
    expect(context).toContain('Part 2 of 4 of the capstone "Reasoning about whole numbers"');
    expect(context).toContain("<reference_solution>");
    // The anchors are the test set the grader is held to: it never sees them.
    for (const a of part.answer.anchors.slice(1)) {
      expect(JSON.stringify(seen[0].body)).not.toContain(a.answer.split("\n")[0]);
    }
  });

  it("is never sent when nothing was written, and scores nothing", async () => {
    const { client, seen } = anchorClient(content);
    const g = await gradePart(
      { client, db: null as unknown as AppDb },
      mini,
      mini.parts[0],
      "\n  \n",
    );
    expect(seen).toHaveLength(0);
    expect(g.shown.criteria.every((c) => c.score === 0)).toBe(true);
    expect(g.shown.correct).toBe(false);
  });

  it("asks for the request the eval grades", () => {
    const part = mini.parts[0];
    const req = partRequest(mini, part, "text", "learner");
    expect(req).toMatchObject({ purpose: "capstone_grading", solution: part.solution });
  });
});

describe("drafts and submissions", () => {
  let db: AppDb;
  let close: () => Promise<void>;
  beforeAll(async () => {
    ({ db, close } = await freshDatabase());
  }, 60_000);
  afterAll(async () => close());

  async function newLearner(): Promise<string> {
    const [row] = await db
      .insert(learner)
      .values({ passphraseHash: "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA" })
      .returning();
    return row.id;
  }

  /** Every concept the capstone closes, mastered a week before `at`. */
  async function masterAll(learnerId: string, at: Date) {
    const when = new Date(at.getTime() - 7 * DAY);
    await db.insert(conceptState).values(
      mini.closes.map((conceptId) => ({
        learnerId,
        conceptId,
        fluencyTheta: 3,
        reasoningTheta: 3,
        fluencyAttempts: 6,
        reasoningAttempts: 3,
        recentHints: [0, 0, 0],
        stability: 30,
        difficulty: 5,
        lastReviewedAt: when,
        dueAt: new Date(when.getTime() + 30 * DAY),
        practisedAt: when,
        updatedAt: when,
      })),
    );
  }

  const fail = (e: unknown) => {
    if (e instanceof AiUnavailable) return "The grader could not be reached.";
    throw e;
  };

  it("keep only the capstone's parts, and read back what was saved", () => {
    const clean = cleanAnswers(["a", "b"], { a: "one", c: "stray", b: 7 });
    expect(clean).toEqual({ a: "one", b: "" });
    expect(readAnswers(JSON.stringify(clean))).toEqual(clean);
    expect(readAnswers("not json")).toEqual({});
  });

  it("go from a first draft, through grading and a revision, to a pass and the portfolio", async () => {
    const id = await newLearner();
    const t0 = new Date("2026-12-10T09:00:00Z");
    await masterAll(id, t0);
    expect((await capstoneState(db, id, mini.id, t0)).status).toBe("new");

    // Saving starts the first draft; later saves change it.
    await saveDraft(db, id, mini.id, { define: "A start." }, t0);
    let state = await capstoneState(db, id, mini.id, t0);
    expect(state).toMatchObject({ status: "writing", submissionsLeft: MAX_SUBMISSIONS });
    const weak = answersFrom(mini, { argument: "valid because the conclusion is likely" });
    await saveDraft(db, id, mini.id, weak, t0);
    expect((await capstoneState(db, id, mini.id, t0)).current?.answers).toEqual(weak);

    // Submitting needs every part.
    await expect(submitDraft(db, id, mini.id, { ...weak, sums: " " }, t0)).rejects.toThrow(
      NotAllowed,
    );
    const first = await submitDraft(db, id, mini.id, weak, t0);
    expect((await capstoneState(db, id, mini.id, t0)).status).toBe("grading");
    expect((await capstoneProgress(db, id, t0)).get(mini.id)).toMatchObject({ waiting: true });
    await expect(saveDraft(db, id, mini.id, weak, t0)).rejects.toThrow(NotAllowed);

    // Grading: every part, side by side; the weak argument falls short.
    const ai = anchorClient(content);
    const before = await db
      .select()
      .from(conceptState)
      .where(and(eq(conceptState.learnerId, id), eq(conceptState.conceptId, "f1.validity")));
    const out = await runGrading({ client: ai.client, db, now: () => t0 }, mini, first.id, fail);
    expect(out).toMatchObject({ done: true, passed: false });
    expect(ai.seen).toHaveLength(mini.parts.length);
    state = await capstoneState(db, id, mini.id, t0);
    expect(state).toMatchObject({ status: "revise", submittedThisRound: 1, submissionsLeft: 2 });
    expect(state.lastGraded?.feedback.parts?.argument.shown.correct).toBe(false);
    expect(state.lastGraded?.feedback.parts?.define.shown.correct).toBe(true);

    // The concept behind the zero comes back for review: its memory is reset.
    const after = await db
      .select()
      .from(conceptState)
      .where(and(eq(conceptState.learnerId, id), eq(conceptState.conceptId, "f1.validity")));
    expect(after[0].stability!).toBeLessThan(before[0].stability!);
    expect(after[0].dueAt!.getTime()).toBeLessThan(before[0].dueAt!.getTime());

    // A second run changes nothing.
    expect(
      await runGrading({ client: ai.client, db, now: () => t0 }, mini, first.id, fail),
    ).toMatchObject({ done: true, passed: false });
    expect(ai.seen).toHaveLength(mini.parts.length);

    // A revision starts from the answers submitted.
    const t1 = new Date(t0.getTime() + DAY);
    const revision = await startRevision(db, id, mini.id, t1);
    expect(revision).toMatchObject({ draft: 2, status: "draft", answers: weak });
    expect(await capstoneState(db, id, mini.id, t1)).toMatchObject({
      status: "writing",
      submittedThisRound: 1,
      submissionsLeft: 2,
    });
    const good = answersFrom(mini);
    const second = await submitDraft(db, id, mini.id, good, t1);
    expect(
      await runGrading({ client: ai.client, db, now: () => t1 }, mini, second.id, fail),
    ).toEqual({ done: true, passed: true, score: 1 });
    expect((await capstoneState(db, id, mini.id, t1)).status).toBe("passed");
    expect((await capstoneProgress(db, id, t1)).get(mini.id)).toMatchObject({ passed: true });
    await expect(startRevision(db, id, mini.id, t1)).rejects.toThrow(NotAllowed);

    // The portfolio keeps the passing submission.
    const kept = await portfolio(db, id);
    expect(kept).toHaveLength(1);
    expect(kept[0]).toMatchObject({ capstoneId: mini.id, draft: 2, score: 1, answers: good });
  });

  it("rest for a few days after a round falls short, then open a fresh round", async () => {
    const id = await newLearner();
    const t0 = new Date("2026-12-10T09:00:00Z");
    await masterAll(id, t0);
    const ai = anchorClient(content);
    const weak = answersFrom(mini, { sums: "examples only" });
    for (let i = 0; i < MAX_SUBMISSIONS; i++) {
      if (i === 0) await saveDraft(db, id, mini.id, weak, t0);
      else await startRevision(db, id, mini.id, t0);
      const sub = await submitDraft(db, id, mini.id, weak, t0);
      await runGrading({ client: ai.client, db, now: () => t0 }, mini, sub.id, fail);
    }
    const resting = await capstoneState(db, id, mini.id, t0);
    expect(resting).toMatchObject({ status: "resting", submissionsLeft: 0 });
    expect(resting.restUntil?.getTime()).toBe(t0.getTime() + REST_DAYS * DAY);
    expect((await capstoneProgress(db, id, t0)).get(mini.id)?.restUntil).toEqual(resting.restUntil);
    await expect(startRevision(db, id, mini.id, t0)).rejects.toThrow(NotAllowed);

    const later = new Date(t0.getTime() + REST_DAYS * DAY + 1);
    expect(await capstoneState(db, id, mini.id, later)).toMatchObject({
      status: "revise",
      submittedThisRound: 0,
      submissionsLeft: MAX_SUBMISSIONS,
    });
    const fresh = await startRevision(db, id, mini.id, later);
    expect(fresh.draft).toBe(MAX_SUBMISSIONS + 1);
    expect(await capstoneState(db, id, mini.id, later)).toMatchObject({
      status: "writing",
      submittedThisRound: 0,
      submissionsLeft: MAX_SUBMISSIONS,
    });
  });

  it("keep what was graded when grading stalls, and grade only the rest when started again", async () => {
    const id = await newLearner();
    const t0 = new Date("2026-12-10T09:00:00Z");
    await masterAll(id, t0);
    const good = answersFrom(mini);
    await saveDraft(db, id, mini.id, good, t0);
    const sub = await submitDraft(db, id, mini.id, good, t0);

    const ai = anchorClient(content);
    ai.failNext(1);
    const out = await runGrading({ client: ai.client, db, now: () => t0 }, mini, sub.id, fail);
    expect(out).toEqual({ done: false, error: "The grader could not be reached." });
    const stalled = await capstoneState(db, id, mini.id, t0);
    expect(stalled.status).toBe("stalled");
    expect(stalled.current?.feedback.error).toBe("The grader could not be reached.");
    expect(Object.keys(stalled.current?.feedback.parts ?? {})).toHaveLength(mini.parts.length - 1);

    await restartGrading(db, id, mini.id, t0);
    expect((await capstoneState(db, id, mini.id, t0)).status).toBe("grading");
    const again = await runGrading({ client: ai.client, db, now: () => t0 }, mini, sub.id, fail);
    expect(again).toEqual({ done: true, passed: true, score: 1 });
    // Four parts graded once each, plus the one request that failed.
    expect(ai.seen).toHaveLength(mini.parts.length + 1);
  });

  it("treat a grading that has gone quiet for too long as stalled", async () => {
    const id = await newLearner();
    const t0 = new Date("2026-12-10T09:00:00Z");
    await masterAll(id, t0);
    await saveDraft(db, id, mini.id, answersFrom(mini), t0);
    await submitDraft(db, id, mini.id, answersFrom(mini), t0);
    expect((await capstoneState(db, id, mini.id, t0)).status).toBe("grading");
    const quiet = new Date(t0.getTime() + STALLED_AFTER_MS + 1);
    expect((await capstoneState(db, id, mini.id, quiet)).status).toBe("stalled");
  });

  it("number drafts uniquely, even when two saves race to start the first", async () => {
    const id = await newLearner();
    const t0 = new Date("2026-12-10T09:00:00Z");
    await Promise.all([
      saveDraft(db, id, mini.id, { define: "one" }, t0),
      saveDraft(db, id, mini.id, { define: "two" }, t0),
    ]);
    const rows = await db
      .select()
      .from(capstoneSubmission)
      .where(eq(capstoneSubmission.learnerId, id));
    expect(rows).toHaveLength(1);
  });
});
