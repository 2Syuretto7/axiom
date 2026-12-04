/**
 * The mastery model and the Learn engine, ending with the gate the plan sets
 * for this pull request: simulated learners, 10,000 random runs, never receive
 * a lesson with an unmastered (or forgotten) prerequisite.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  CAPSTONE_AFTER_DAYS,
  capstoneMayBegin,
  capstoneSettlesAt,
  decide,
  gateHolds,
  prerequisitesOf,
  waitingFor,
  type EngineGraph,
  type EngineLesson,
  type LearnerSnapshot,
  type LessonState,
} from "@/lib/learn/engine";
import {
  cleanPractice,
  isRightFirstTime,
  type LessonMastery,
  type RecallAnswer,
} from "@/lib/learn/ladder";
import {
  DUE_SLOTS,
  RECALLS_PER_SET,
  recallLanes,
  recallMode,
  recallRound,
} from "@/lib/learn/review";
import { standingOf } from "@/lib/learn/standing";
import { localDay } from "@/lib/learn/time";
import {
  MASTERY,
  applyAttempt,
  applyReview,
  creditedScore,
  targetSeconds,
  TIMING,
  firstMemory,
  freshProgress,
  meetsPracticeBar,
  memoryNow,
  predictSuccess,
  retrievability,
  reviewMemory,
  stepSize,
  updateTheta,
  withdrawAttempt,
  type ConceptProgress,
} from "@/lib/learn/mastery";

const DAY = 86_400_000;
const T0 = new Date("2026-12-01T08:00:00Z");

describe("the mastery model", () => {
  it("moves ability towards the evidence, by less as evidence builds", () => {
    expect(stepSize(0)).toBeCloseTo(1);
    expect(stepSize(200)).toBeCloseTo(0.1);
    expect(updateTheta(0, 0, 1, 0)).toBeCloseTo(0.5);
    expect(updateTheta(0, 0, 0, 0)).toBeCloseTo(-0.5);
    expect(updateTheta(0, 0, 0.5, 0)).toBeCloseTo(0);
    fc.assert(
      fc.property(
        fc.double({ min: -4, max: 4, noNaN: true }),
        fc.double({ min: -3, max: 3, noNaN: true }),
        fc.nat(50),
        (theta, b, n) => {
          expect(updateTheta(theta, b, 1, n)).toBeGreaterThanOrEqual(theta);
          expect(updateTheta(theta, b, 0, n)).toBeLessThanOrEqual(theta);
        },
      ),
    );
  });

  it("takes 15 per cent per hint level, and half for a timed answer over its time", () => {
    const untimed = (hintLevel: number) =>
      creditedScore({ score: 1, hintLevel, mode: "reasoning", timed: false });
    expect(untimed(0)).toBe(1);
    expect(untimed(2)).toBeCloseTo(0.7);
    const choice = (durationMs: number, seconds: number | null = 20) =>
      creditedScore({
        score: 1,
        hintLevel: 0,
        mode: "fluency",
        timed: true,
        durationMs,
        targetSeconds: seconds,
      });
    // Inside the 20 seconds, or the 2 seconds of grace for the network: full credit.
    expect(choice(5_000)).toBe(1);
    expect(choice(20_000 + TIMING.graceMs)).toBe(1);
    // Over it, by a little or a lot: half.
    expect(choice(20_000 + TIMING.graceMs + 1)).toBe(0.5);
    expect(choice(600_000)).toBe(0.5);
    // A hint and over time: both.
    expect(
      creditedScore({
        score: 1,
        hintLevel: 1,
        mode: "fluency",
        timed: true,
        durationMs: 60_000,
        targetSeconds: 20,
      }),
    ).toBeCloseTo(0.425);
    // A choice's time is kept within 15 to 45 seconds, and none means 20.
    expect(targetSeconds(10)).toBe(15);
    expect(targetSeconds(60)).toBe(45);
    expect(targetSeconds(null)).toBe(20);
    expect(choice(16_000, 10)).toBe(1);
    expect(choice(21_000, null)).toBe(1);
    expect(choice(47_001 + 1_000, 60)).toBe(0.5);

    // A short typed answer is System One too: timed, within 45 seconds to three and a half minutes.
    const short = (durationMs: number, seconds: number | null) =>
      creditedScore({
        score: 1,
        hintLevel: 0,
        mode: "reasoning",
        timed: true,
        durationMs,
        targetSeconds: seconds,
      });
    expect(targetSeconds(90, "reasoning")).toBe(90);
    expect(targetSeconds(30, "reasoning")).toBe(45);
    expect(targetSeconds(300, "reasoning")).toBe(210);
    expect(short(90_000 + TIMING.graceMs, 90)).toBe(1);
    expect(short(90_000 + TIMING.graceMs + 1, 90)).toBe(0.5);
    expect(short(200_000, 210)).toBe(1);
    expect(short(215_000, 300)).toBe(0.5);

    // A long answer (System Two), or a short one served before short answers were timed: no clock.
    expect(
      creditedScore({
        score: 1,
        hintLevel: 0,
        mode: "reasoning",
        timed: false,
        durationMs: 600_000,
        targetSeconds: 10,
      }),
    ).toBe(1);
  });

  it("takes an attempt back exactly when it was the latest, and closely otherwise", () => {
    const typical = { fluency: 0, reasoning: 0 };
    fc.assert(
      fc.property(
        fc.double({ min: -3, max: 3, noNaN: true }),
        fc.double({ min: -3, max: 3, noNaN: true }),
        fc.constantFrom(0, 0.5, 0.85, 1),
        fc.integer({ min: 1, max: 40 }),
        (theta, b, score, attempts) => {
          const p: ConceptProgress = {
            ...freshProgress(),
            reasoningTheta: theta,
            reasoningAttempts: attempts,
          };
          const after = applyAttempt(
            p,
            { mode: "reasoning", difficulty: b, score, hintLevel: 0 },
            typical,
            T0,
          );
          const back = withdrawAttempt(after, { mode: "reasoning", difficulty: b, score });
          expect(back.reasoningTheta).toBeCloseTo(theta, 9);
          expect(back.reasoningAttempts).toBe(attempts);
          expect(back.fluencyTheta).toBe(p.fluencyTheta);
        },
      ),
    );
    // With a later attempt in between, the wrong answer's pull is still mostly undone.
    const start: ConceptProgress = { ...freshProgress(), fluencyTheta: 1, fluencyAttempts: 4 };
    const wrong = applyAttempt(
      start,
      { mode: "fluency", difficulty: 0, score: 0, hintLevel: 0 },
      typical,
      T0,
    );
    const later = applyAttempt(
      wrong,
      { mode: "fluency", difficulty: 0.5, score: 1, hintLevel: 0 },
      typical,
      T0,
    );
    const back = withdrawAttempt(later, { mode: "fluency", difficulty: 0, score: 0 });
    const onlyLater = applyAttempt(
      start,
      { mode: "fluency", difficulty: 0.5, score: 1, hintLevel: 0 },
      typical,
      T0,
    );
    const pull = Math.abs(wrong.fluencyTheta - start.fluencyTheta);
    expect(Math.abs(back.fluencyTheta - onlyLater.fluencyTheta)).toBeLessThan(pull / 5);
    expect(back.fluencyAttempts).toBe(5);
    expect(withdrawAttempt(freshProgress(), { mode: "fluency", difficulty: 0, score: 1 })).toEqual(
      freshProgress(),
    );
  });

  it("follows the FSRS curve: 90 per cent recall after S days", () => {
    expect(retrievability(0, 5)).toBeCloseTo(1);
    expect(retrievability(5, 5)).toBeCloseTo(0.9);
    expect(retrievability(50, 5)).toBeLessThan(0.6);
    const m = firstMemory(3, T0);
    const later = new Date(T0.getTime() + m.stability * DAY);
    expect(reviewMemory(m, 3, later).stability).toBeGreaterThan(m.stability);
    expect(reviewMemory(m, 1, later).stability).toBeLessThan(m.stability);
    expect(reviewMemory(m, 4, later).stability).toBeGreaterThan(
      reviewMemory(m, 3, later).stability,
    );
  });

  it("requires every condition for mastery", () => {
    const typical = { fluency: 0, reasoning: 0 };
    const strong: ConceptProgress = {
      ...freshProgress(),
      fluencyTheta: 2,
      reasoningTheta: 2,
      fluencyAttempts: 4,
      reasoningAttempts: 2,
      recentHints: [0, 1, 0],
    };
    expect(meetsPracticeBar(strong, typical)).toBe(true);
    expect(meetsPracticeBar({ ...strong, reasoningTheta: 1.5 }, typical)).toBe(false);
    expect(meetsPracticeBar({ ...strong, fluencyAttempts: 3 }, typical)).toBe(false);
    expect(meetsPracticeBar({ ...strong, reasoningAttempts: 1, fluencyAttempts: 5 }, typical)).toBe(
      false,
    );
    expect(meetsPracticeBar({ ...strong, recentHints: [0, 2, 0] }, typical)).toBe(false);
    expect(predictSuccess(2, 0)).toBeGreaterThan(MASTERY.threshold);
  });

  it("masters a concept after one clean practice set, and not after a sloppy one", () => {
    const typical = { fluency: -1, reasoning: 0 };
    const set = (scores: number[]) => {
      let p = freshProgress();
      scores.forEach((score, i) => {
        const mode = i % 9 >= 5 ? "reasoning" : "fluency";
        p = applyAttempt(
          p,
          { mode, difficulty: mode === "fluency" ? -1 : 0, score, hintLevel: 0 },
          typical,
          T0,
        );
      });
      return p;
    };
    expect(set([1, 1, 1, 1, 1, 1, 1, 1, 1]).practisedAt).toEqual(T0);
    expect(set([1, 0, 1, 1, 1, 1, 0, 1, 1]).practisedAt).toBeNull();
    const slipThenSteady = [1, 0, 1, 1, 1, 1, 0, 1, 1, ...Array<number>(18).fill(1)];
    expect(set(slipThenSteady).practisedAt).toEqual(T0);
  });

  it("starts memory at mastery, and reviews change it", () => {
    let p = freshProgress();
    const typical = { fluency: -1, reasoning: -1 };
    for (let i = 0; i < 12; i++) {
      p = applyAttempt(
        p,
        { mode: i % 3 === 0 ? "reasoning" : "fluency", difficulty: -1, score: 1, hintLevel: 0 },
        typical,
        T0,
      );
    }
    expect(p.practisedAt).toEqual(T0);
    expect(memoryNow(p.memory, T0)).toBeCloseTo(1);
    const week = new Date(T0.getTime() + 7 * DAY);
    expect(memoryNow(p.memory, week)).toBeLessThan(0.9);
    const reviewed = applyReview(p, 1, week);
    expect(reviewed.memory!.stability).toBeGreaterThan(p.memory!.stability);
  });
});

// ---------------------------------------------------------------------------
// Scenarios on a small graph

const concept = (id: string, subject: "mathematics" | "philosophy" = "mathematics") => ({
  id,
  title: id.toUpperCase(),
  subject,
});

function graphOf(
  ids: string[],
  edges: Array<[string, string, string?]>,
  subjects: Record<string, "philosophy"> = {},
): EngineGraph {
  return {
    concepts: new Map(ids.map((id) => [id, concept(id, subjects[id] ?? "mathematics")])),
    edges: edges.map(([from, to, type]) => ({ from, to, type: type ?? "requires" })),
    lessons: ids.map((id) => ({ id: `l-${id}`, title: id.toUpperCase(), teaches: [id] })),
    typical: new Map(ids.map((id) => [id, { fluency: 0, reasoning: 0 }])),
  };
}

function snapshot(over: Partial<LearnerSnapshot> = {}): LearnerSnapshot {
  return {
    now: T0,
    progress: new Map(),
    lessons: new Map(),
    openSet: null,
    setsByConcept: new Map(),
    ...over,
  };
}

const practisedAt = (when: Date, stability = 30): ConceptProgress => ({
  ...freshProgress(),
  fluencyTheta: 3,
  reasoningTheta: 3,
  fluencyAttempts: 6,
  reasoningAttempts: 3,
  recentHints: [0, 0, 0],
  practisedAt: when,
  memory: { stability, difficulty: 5, lastReviewedAt: when },
});

const done = (at = T0) => ({ status: "completed" as const, startedAt: at, completedAt: at });

describe("the Learn engine", () => {
  const g = graphOf(
    ["a", "b", "c", "p"],
    [
      ["a", "b"],
      ["b", "c"],
      ["a", "p", "applies"],
    ],
    { p: "philosophy" },
  );

  it("starts with a root, and says why in one line", () => {
    const d = decide(g, snapshot());
    expect(d).toMatchObject({ action: "lesson", lessonId: "l-a", bridge: false });
    expect(d.line).toBe("A: where it all starts, unlocks B");
  });

  it("finishes an open practice set first, then an unfinished lesson", () => {
    const openSet = { id: "set-1", context: "lesson" as const, lessonId: "l-a", conceptIds: ["a"] };
    expect(decide(g, snapshot({ openSet }))).toMatchObject({
      action: "resume",
      kind: "practice",
      setId: "set-1",
    });
    const lessons = new Map([
      ["l-a", { status: "started" as const, startedAt: T0, completedAt: null }],
    ]);
    expect(decide(g, snapshot({ lessons }))).toMatchObject({
      action: "resume",
      kind: "lesson",
      lessonId: "l-a",
    });
  });

  it("moves straight on from a taught concept short of Practice, but never past the gate", () => {
    const lessons = new Map([["l-a", done()]]);
    // No more practice sets on A first: P is a root, so it opens; B still waits for A.
    expect(decide(g, snapshot({ lessons }))).toMatchObject({ action: "lesson", lessonId: "l-p" });
    // With nothing else open, A gets deeper practice on its own lesson's page.
    const pDone = new Map([...lessons, ["l-p", done()]]);
    const progress = new Map([["p", practisedAt(T0)]]);
    expect(decide(g, snapshot({ lessons: pDone, progress }))).toMatchObject({
      action: "review",
      purpose: "deepen",
      lessonId: "l-a",
    });
    // Once A has passed Practice, B opens.
    const d = decide(g, snapshot({ lessons, progress: new Map([["a", practisedAt(T0)]]) }));
    expect(d).toMatchObject({ action: "lesson" });
    expect(["l-b", "l-p"]).toContain((d as { lessonId: string }).lessonId);
    expect(d.line).toMatch(/builds on A/);
  });

  it("opens Practise again when recalls are due and nothing else is offered", () => {
    const all = new Map(
      g.lessons.map((l, i) => [l.id, done(new Date(T0.getTime() - (10 - i) * DAY))]),
    );
    const progress = new Map([...g.concepts.keys()].map((c) => [c, practisedAt(T0)]));
    expect(decide(g, snapshot({ lessons: all, progress }))).toMatchObject({ action: "rest" });
    // A is due: the latest finished lesson that does not teach A, so its set recalls A.
    const latest = g.lessons.filter((l) => !l.teaches.includes("a")).at(-1)!;
    expect(decide(g, snapshot({ lessons: all, progress, recallDue: ["a"] }))).toMatchObject({
      action: "review",
      purpose: "deepen",
      lessonId: latest.id,
      conceptIds: latest.teaches,
    });
  });

  it("has no warm-up: due recalls wait for the five questions that open the next lesson", () => {
    const old = new Date(T0.getTime() - 40 * DAY);
    const progress = new Map([["a", practisedAt(old, 10)]]);
    const lessons = new Map([["l-a", done(old)]]);
    // A has faded, so B, which needs it, stays closed; P opens, and its first questions review A.
    expect(memoryNow(progress.get("a")!.memory, T0)).toBeLessThan(MASTERY.memoryFloor);
    expect(decide(g, snapshot({ lessons, progress }))).toMatchObject({
      action: "lesson",
      lessonId: "l-p",
    });
    const lanes = recallLanes({
      progress,
      recall: new Map(),
      timeZone: "UTC",
      lessonConcepts: ["p"],
      typical: g.typical,
      now: T0,
    });
    expect(lanes.due).toEqual(["a"]);
  });

  it("gives deeper practice on one lesson's page, on its weakest concepts", () => {
    // Three lessons done, and D waits on B, which has had its practice sets without mastery.
    const ids = ["a", "b", "c"];
    const flat = graphOf([...ids, "d"], [["b", "d"]]);
    const progress = new Map(ids.map((id) => [id, practisedAt(T0)]));
    // B is the weakest; it is alone in its lesson, so the practice is on B alone.
    progress.set("b", {
      ...progress.get("b")!,
      fluencyTheta: -2,
      reasoningTheta: -2,
      practisedAt: null,
      memory: null,
    });
    const lessons = new Map(ids.map((id) => [`l-${id}`, done()]));
    expect(decide(flat, snapshot({ lessons, progress }))).toMatchObject({
      action: "review",
      purpose: "deepen",
      lessonId: "l-b",
      conceptIds: ["b"],
    });
    // With two concepts in one lesson, both of its weakest are practised there together.
    const paired: EngineGraph = {
      ...flat,
      lessons: [
        { id: "l-ab", title: "AB", teaches: ["a", "b"] },
        { id: "l-c", title: "C", teaches: ["c"] },
        { id: "l-d", title: "D", teaches: ["d"] },
      ],
    };
    const pairedLessons = new Map([
      ["l-ab", done()],
      ["l-c", done()],
    ]);
    const d = decide(paired, snapshot({ lessons: pairedLessons, progress }));
    expect(d).toMatchObject({ action: "review", purpose: "deepen", lessonId: "l-ab" });
    expect((d as { conceptIds: string[] }).conceptIds).toEqual(["b", "a"]);
  });

  it("has no daily limit: every open lesson is taught the same day, with no deeper practice between", () => {
    const lessons = new Map<string, LessonState>();
    const progress = new Map<string, ConceptProgress>();
    const taught: string[] = [];
    for (let i = 0; i < g.lessons.length; i++) {
      const d = decide(g, snapshot({ lessons, progress }));
      expect(d).toMatchObject({ action: "lesson" });
      const id = (d as { lessonId: string }).lessonId;
      taught.push(id);
      lessons.set(id, done());
      for (const c of g.lessons.find((l) => l.id === id)!.teaches) progress.set(c, practisedAt(T0));
    }
    expect(taught.sort()).toEqual(["l-a", "l-b", "l-c", "l-p"]);
  });

  it("prefers a lesson linked to the previous one, and flags a bridge otherwise", () => {
    // a -> b and an unrelated root x; after a, b is linked.
    const g2 = graphOf(["a", "b", "x"], [["a", "b"]]);
    const after = (id: string) =>
      snapshot({
        lessons: new Map([[`l-${id}`, done()]]),
        progress: new Map([[id, practisedAt(T0)]]),
      });
    expect(decide(g2, after("a"))).toMatchObject({ lessonId: "l-b", bridge: false });
    // After b, only x is left and it shares no edge with b.
    const s = snapshot({
      lessons: new Map([
        ["l-a", done(new Date(T0.getTime() - DAY))],
        ["l-b", done()],
      ]),
      progress: new Map([
        ["a", practisedAt(T0)],
        ["b", practisedAt(T0)],
      ]),
    });
    expect(decide(g2, s)).toMatchObject({ lessonId: "l-x", bridge: true });
  });

  it("rests when everything open is learnt", () => {
    const g3 = graphOf(["a"], []);
    const s = snapshot({
      lessons: new Map([["l-a", done()]]),
      progress: new Map([["a", practisedAt(T0)]]),
    });
    expect(decide(g3, s)).toMatchObject({ action: "rest" });
  });
});

describe("capstones in Learn", () => {
  // a and b form a cluster closed by a mini-capstone; c builds on b, outside it.
  const g = (): EngineGraph => ({
    ...graphOf(
      ["a", "b", "c"],
      [
        ["a", "b"],
        ["b", "c"],
      ],
    ),
    capstones: [{ id: "m1", kind: "mini", title: "Cluster", closes: ["a", "b"], minutes: 90 }],
  });
  const learnt = (over: Partial<LearnerSnapshot> = {}) =>
    snapshot({
      lessons: new Map([
        ["l-a", done()],
        ["l-b", done()],
      ]),
      progress: new Map([
        ["a", practisedAt(T0)],
        ["b", practisedAt(T0)],
      ]),
      ...over,
    });

  it("comes next once every concept it closes has passed Practice, and says so", () => {
    const d = decide(g(), learnt());
    expect(d).toMatchObject({ action: "milestone", capstoneId: "m1", resume: false });
    expect(d.line).toBe("Cluster: the mini-capstone has unlocked, about 1.5 hours");
  });

  it("waits three days after the last lesson it closes while another lesson can come first", () => {
    // x is a root outside the cluster, so a lesson can come first.
    const withRoot = (): EngineGraph => {
      const graph = g();
      return {
        ...graph,
        concepts: new Map([...graph.concepts, ["x", concept("x")]]),
        lessons: [...graph.lessons, { id: "l-x", title: "X", teaches: ["x"] }],
        typical: new Map([...graph.typical, ["x", { fluency: 0, reasoning: 0 }]]),
      };
    };
    const at = (days: number) => new Date(T0.getTime() + days * DAY);
    expect(CAPSTONE_AFTER_DAYS).toBe(3);
    // The cluster's last lesson was finished a day after its first.
    const lessons = new Map([
      ["l-a", done()],
      ["l-b", done(at(1))],
    ]);
    const s = (days: number) => learnt({ lessons, now: at(days) });
    expect(capstoneSettlesAt(withRoot(), s(1), withRoot().capstones![0])).toEqual(at(4));
    // Within three days of it: another lesson first.
    expect(decide(withRoot(), s(1))).toMatchObject({ action: "lesson", lessonId: "l-x" });
    expect(decide(withRoot(), s(3.9))).toMatchObject({ action: "lesson", lessonId: "l-x" });
    expect(capstoneMayBegin(withRoot(), s(3.9), "m1")).toBe(false);
    // Three days on, the mini-capstone, before anything new.
    const d = decide(withRoot(), s(4));
    expect(d).toMatchObject({ action: "milestone", capstoneId: "m1", resume: false });
    expect(d.reason).toMatch(/its last lesson is 3 days old/);
    expect(capstoneMayBegin(withRoot(), s(4), "m1")).toBe(true);
  });

  it("comes at once when no new lesson can come first, and may be begun then", () => {
    // c waits for the capstone, so nothing new can come first.
    const d = decide(g(), learnt({ now: new Date(T0.getTime() + DAY) }));
    expect(d).toMatchObject({ action: "milestone", capstoneId: "m1", resume: false });
    expect(d.reason).toMatch(/no new lesson can come first/);
    expect(capstoneMayBegin(g(), learnt(), "m1")).toBe(true);
    // Never before every idea it closes has passed Practice.
    const half = learnt({ progress: new Map([["a", practisedAt(T0)]]) });
    expect(capstoneMayBegin(g(), half, "m1")).toBe(false);
    // One already begun stays open.
    const begun = new Map([
      ["m1", { started: true, passed: false, waiting: false, restUntil: null }],
    ]);
    expect(capstoneMayBegin(g(), { ...half, capstones: begun }, "m1")).toBe(true);
  });

  it("waits while a concept it closes has not yet passed Practice", () => {
    const s = learnt({ progress: new Map([["a", practisedAt(T0)]]) });
    expect(decide(g(), s).action).not.toBe("milestone");
  });

  it("comes before anything new, even when a review is due", () => {
    const later = new Date(T0.getTime() + 40 * DAY);
    const s = learnt({
      now: later,
      progress: new Map([
        ["a", practisedAt(T0, 5)],
        ["b", practisedAt(later)],
      ]),
    });
    expect(decide(g(), s)).toMatchObject({ action: "milestone" });
  });

  it("picks up where the learner left off", () => {
    const capstones = new Map([
      ["m1", { started: true, passed: false, waiting: false, restUntil: null }],
    ]);
    expect(decide(g(), learnt({ capstones }))).toMatchObject({
      action: "milestone",
      resume: true,
      line: "Cluster: pick up your mini-capstone",
    });
  });

  it("holds back lessons beyond the cluster until it is passed, never those inside it", () => {
    const graph = g();
    const s = learnt();
    const c = graph.lessons.find((l) => l.id === "l-c")!;
    const b = graph.lessons.find((l) => l.id === "l-b")!;
    expect(waitingFor(graph, s, c)?.id).toBe("m1");
    expect(waitingFor(graph, s, b)).toBeNull();
    expect(gateHolds(graph, s, "l-c")).toBe(false);

    const passed = new Map([
      ["m1", { started: true, passed: true, waiting: false, restUntil: null }],
    ]);
    expect(gateHolds(graph, { ...s, capstones: passed }, "l-c")).toBe(true);
    expect(decide(graph, { ...s, capstones: passed })).toMatchObject({
      action: "lesson",
      lessonId: "l-c",
    });
  });

  it("gives practice instead while it is graded or resting, and rests when only grading is left", () => {
    const waiting = new Map([
      ["m1", { started: true, passed: false, waiting: true, restUntil: null }],
    ]);
    const graph = g();
    graph.lessons = graph.lessons.filter((l) => l.id !== "l-c");
    graph.edges = graph.edges.filter((e) => e.to !== "c");
    expect(decide(graph, learnt({ capstones: waiting }))).toMatchObject({
      action: "rest",
      line: "Cluster is being graded. The result is shown when it is ready.",
    });

    const resting = new Map([
      [
        "m1",
        {
          started: true,
          passed: false,
          waiting: false,
          restUntil: new Date(T0.getTime() + 3 * DAY),
        },
      ],
    ]);
    // c still waits for the capstone, so Learn gives deeper practice meanwhile.
    expect(decide(g(), learnt({ capstones: resting }))).toMatchObject({
      action: "review",
      purpose: "deepen",
    });
    const after = learnt({ capstones: resting, now: new Date(T0.getTime() + 3 * DAY + 1) });
    expect(decide(g(), after).action).toBe("milestone");
  });
});

// ---------------------------------------------------------------------------
// Simulated learners

type World = { graph: EngineGraph; order: EngineLesson[] };

/** A random concept graph: a DAG of requires edges plus some horizontal edges, lessons in a valid order. */
const worldArb: fc.Arbitrary<World> = fc
  .record({
    n: fc.integer({ min: 2, max: 14 }),
    seed: fc.array(fc.nat(1000), { minLength: 60, maxLength: 60 }),
  })
  .map(({ n, seed }) => {
    let k = 0;
    const r = () => seed[k++ % seed.length] / 1001;
    const ids = Array.from({ length: n }, (_, i) => `c${i}`);
    const edges: Array<[string, string, string?]> = [];
    for (let j = 1; j < n; j++) {
      // Each non-root concept requires one or two earlier ones; some are extra roots.
      if (r() < 0.15) continue;
      const a = Math.floor(r() * j);
      edges.push([ids[a], ids[j]]);
      if (r() < 0.35) {
        const b = Math.floor(r() * j);
        if (b !== a) edges.push([ids[b], ids[j]]);
      }
      if (r() < 0.3) {
        const h = Math.floor(r() * n);
        if (h !== j) edges.push([ids[h], ids[j], "revisits"]);
      }
    }
    const subjects = Object.fromEntries(
      ids.filter(() => r() < 0.4).map((id) => [id, "philosophy" as const]),
    );
    const graph = graphOf(ids, edges, subjects);
    graph.typical = new Map(
      ids.map((id) => [id, { fluency: r() * 2 - 1.5, reasoning: r() * 2 - 1.5 }]),
    );
    // Half the worlds close their first few concepts with a mini-capstone.
    if (r() < 0.5) {
      const m = Math.min(n - 1, 2 + Math.floor(r() * 3));
      graph.capstones = [
        { id: "m", kind: "mini", title: "Mini", closes: ids.slice(0, Math.max(1, m)), minutes: 90 },
      ];
    }
    return { graph, order: graph.lessons };
  });

const learnerArb = fc.record({
  ability: fc.double({ min: -1, max: 3, noNaN: true }),
  seed: fc.integer({ min: 1, max: 2 ** 30 }),
  steps: fc.integer({ min: 10, max: 60 }),
});

function simulate(world: World, learner: { ability: number; seed: number; steps: number }) {
  const { graph } = world;
  let state = learner.seed;
  const rand = () => {
    state = (state * 1103515245 + 12345) % 2 ** 31;
    return state / 2 ** 31;
  };
  let now = new Date(T0);
  const s = snapshot();
  const violations: string[] = [];
  // The ladder (lib/learn/ladder.ts): recall answers by idea, when each idea was first taught,
  // and each lesson's state so far.
  const recall = new Map<string, RecallAnswer[]>();
  const taughtAt = new Map<string, Date>();
  const lessonStates = new Map<string, LessonMastery>();
  let mastered = 0;
  // How many sets each due idea has waited since it came among the nine most overdue.
  const waited = new Map<string, number>();
  const lanesNow = (own: string[]) =>
    recallLanes({
      progress: s.progress,
      recall,
      timeZone: "UTC",
      lessonConcepts: own,
      typical: graph.typical,
      now,
    });
  // Every set is on a lesson's page, and opens with five recall questions on earlier
  // ideas (lib/learn/review.ts), from the due and the weak lanes, before its own.
  const takeSet = (conceptIds: string[], size: number, lesson: EngineLesson) => {
    const lanes = lanesNow(lesson.teaches);
    const round = recallRound(lanes);
    const reviews = round.length
      ? Array.from({ length: RECALLS_PER_SET }, (_, i) => round[i % round.length])
      : [];
    // No due idea waits more than three sets once it is among the nine most overdue.
    const asked = new Set(round);
    for (const id of [...waited.keys()])
      if (!lanes.due.includes(id) && !lesson.teaches.includes(id)) waited.delete(id);
    for (const id of lanes.due.slice(0, 3 * DUE_SLOTS)) {
      if (asked.has(id)) {
        waited.delete(id);
        continue;
      }
      waited.set(id, (waited.get(id) ?? 0) + 1);
      if (waited.get(id)! > 3) violations.push(`${id} was due and waited ${waited.get(id)} sets`);
    }
    const scores = new Map<string, number[]>();
    const own = new Map<string, Array<{ mode: "fluency" | "reasoning"; firstScore: number }>>();
    for (let i = 0; i < reviews.length + size; i++) {
      const review = i < reviews.length;
      const c = review ? reviews[i] : conceptIds[(i - reviews.length) % conceptIds.length];
      const typical = graph.typical.get(c)!;
      // A recall question is System One, of the kind ./review gives the idea.
      const mode = review
        ? recallMode(s.progress.get(c), typical)
        : (i - reviews.length) % 3 === 2
          ? "reasoning"
          : "fluency";
      const b = (mode === "fluency" ? typical.fluency : typical.reasoning) + (rand() - 0.5);
      const correct = rand() < predictSuccess(learner.ability, b);
      const hintLevel = rand() < 0.15 ? 1 + Math.floor(rand() * 2) : 0;
      // No time is simulated: every answer here is inside its time.
      const score = creditedScore({ score: correct ? 1 : 0, hintLevel, mode, timed: false });
      const before = s.progress.get(c) ?? freshProgress();
      const wasMastered = !!before.practisedAt;
      if (review) {
        // Whether the idea's spaced review was due, as the store keeps it.
        const due = wasMastered && memoryNow(before.memory, now) <= MASTERY.reviewAt;
        recall.set(c, [...(recall.get(c) ?? []), { at: now, right: isRightFirstTime(score), due }]);
      } else {
        own.set(c, [...(own.get(c) ?? []), { mode, firstScore: score }]);
      }
      s.progress.set(
        c,
        applyAttempt(before, { mode, difficulty: b, score, hintLevel }, typical, now),
      );
      if (wasMastered) scores.set(c, [...(scores.get(c) ?? []), score]);
    }
    for (const [c, list] of scores) {
      s.progress.set(
        c,
        applyReview(s.progress.get(c)!, list.reduce((a, b) => a + b, 0) / list.length, now),
      );
    }
    for (const c of conceptIds) s.setsByConcept.set(c, (s.setsByConcept.get(c) ?? 0) + 1);
    return own;
  };

  let previous: EngineLesson | null = null;
  for (let step = 0; step < learner.steps; step++) {
    s.now = now;
    s.recallDue = lanesNow([]).due;
    const d = decide(graph, s);
    // Recall never stalls: while a recall is due, Learn offers a set rather than rest.
    if (d.action === "rest" && s.recallDue.length > 0)
      violations.push(`rested while recall was due on ${s.recallDue.join(", ")}`);
    if (d.action === "lesson") {
      const lesson = graph.lessons.find((l) => l.id === d.lessonId)!;
      // The gate, checked independently of the engine's own helpers.
      for (const e of graph.edges) {
        if (e.type !== "requires" || !lesson.teaches.includes(e.to)) continue;
        const p = s.progress.get(e.from);
        const recall = p?.memory
          ? retrievability(
              (now.getTime() - p.memory.lastReviewedAt.getTime()) / DAY,
              p.memory.stability,
            )
          : 0;
        if (!p?.practisedAt || recall < MASTERY.memoryFloor) {
          violations.push(
            `${lesson.id} offered with ${e.from} not solid (mastered: ${!!p?.practisedAt}, recall ${recall.toFixed(3)})`,
          );
        }
      }
      // Nothing beyond a cluster before its capstone is passed.
      for (const c of graph.capstones ?? []) {
        if (s.capstones?.get(c.id)?.passed) continue;
        if (lesson.teaches.every((t) => c.closes.includes(t))) continue;
        const leans = graph.edges.some(
          (e) =>
            e.type === "requires" && lesson.teaches.includes(e.to) && c.closes.includes(e.from),
        );
        if (leans) violations.push(`${lesson.id} offered before capstone ${c.id} was passed`);
      }
      if (s.lessons.has(lesson.id)) violations.push(`${lesson.id} offered twice`);
      if (previous && !d.bridge) {
        const a = new Set(previous.teaches);
        const linked = graph.edges.some(
          (e) =>
            (a.has(e.from) && lesson.teaches.includes(e.to)) ||
            (lesson.teaches.includes(e.from) && a.has(e.to)),
        );
        if (!linked)
          violations.push(`${lesson.id} follows ${previous.id} without an edge or a bridge`);
      }
      previous = lesson;
      for (const t of lesson.teaches) if (!taughtAt.has(t)) taughtAt.set(t, now);
      s.lessons.set(lesson.id, { status: "started", startedAt: now, completedAt: null });
    } else if (d.action === "resume" && d.kind === "lesson") {
      const lesson = graph.lessons.find((l) => l.id === d.lessonId)!;
      const own = takeSet(lesson.teaches, 9, lesson);
      // The clean-lesson route to Practice, as the store takes it when the lesson is finished.
      for (const [c, answers] of own) {
        const p = s.progress.get(c)!;
        if (!p.practisedAt && cleanPractice(answers))
          s.progress.set(c, { ...p, practisedAt: now, memory: firstMemory(3, now) });
      }
      s.lessons.set(lesson.id, {
        status: "completed",
        startedAt: s.lessons.get(lesson.id)!.startedAt,
        completedAt: now,
      });
    } else if (d.action === "review") {
      // No daily limit: deeper practice comes only when no new lesson can open.
      if (d.purpose === "deepen") {
        const open = graph.lessons.find((l) => !s.lessons.has(l.id) && gateHolds(graph, s, l.id));
        if (open) violations.push(`deeper practice while ${open.id} was open`);
      }
      // More practice is on the page of the lesson that teaches it, never a page of its own.
      const lesson = graph.lessons.find((l) => l.id === d.lessonId);
      if (!lesson || !d.conceptIds.every((c) => lesson.teaches.includes(c)))
        violations.push(`practice on ${d.conceptIds.join(", ")} is not on its lesson's page`);
      else takeSet(d.conceptIds, 6, lesson);
    } else if (d.action === "milestone") {
      const capstone = graph.capstones!.find((c) => c.id === d.capstoneId)!;
      for (const c of capstone.closes) {
        if (!s.progress.get(c)?.practisedAt)
          violations.push(`capstone ${capstone.id} offered with ${c} not past Practice`);
      }
      // Within three days of its last lesson only when no new lesson could come first.
      const settles = capstoneSettlesAt(graph, s, capstone);
      const lessonOpen = graph.lessons.some(
        (l) => !s.lessons.has(l.id) && gateHolds(graph, s, l.id),
      );
      if (!d.resume && settles && settles > now && lessonOpen)
        violations.push(`capstone ${capstone.id} offered before ${settles.toISOString()}`);
      // A round: pass, or rest three days before the next.
      const passed = rand() < predictSuccess(learner.ability, 0.5);
      s.capstones ??= new Map();
      s.capstones.set(capstone.id, {
        started: true,
        passed,
        passedAt: passed ? now : null,
        waiting: false,
        restUntil: passed ? null : new Date(now.getTime() + 3 * DAY),
      });
    }
    // The ladder: no idea is mastered sooner than ten calendar days after it was first
    // taught, and a lesson once Complete never drops below it.
    const standing = standingOf({ graph, snapshot: s, recall, timeZone: "UTC" });
    mastered = 0;
    for (const [id, idea] of standing.ideas) {
      if (!idea.mastered) continue;
      mastered++;
      const from = taughtAt.get(id);
      const days = from ? localDay(idea.masteredAt!, "UTC") - localDay(from, "UTC") : -1;
      if (days < 10) violations.push(`${id} mastered ${days} days after it was taught`);
    }
    for (const [id, state] of standing.lessons) {
      const was = lessonStates.get(id);
      if (was && was !== "incomplete" && state === "incomplete")
        violations.push(`${id} dropped from ${was} to Incomplete`);
      lessonStates.set(id, state);
    }
    // Time passes: usually hours, sometimes days or weeks away.
    const gap = rand() < 0.1 ? (1 + rand() * 30) * DAY : (1 + rand() * 6) * 3_600_000;
    now = new Date(now.getTime() + gap);
  }
  return { violations, lessonsTaken: s.lessons.size, mastered };
}

describe("simulated learners (property)", () => {
  it("never receive a lesson with an unmastered or forgotten prerequisite, in 10,000 runs", () => {
    let lessonsTaken = 0;
    let mastered = 0;
    fc.assert(
      fc.property(worldArb, learnerArb, (world, learner) => {
        const r = simulate(world, learner);
        lessonsTaken += r.lessonsTaken;
        mastered += r.mastered;
        expect(r.violations).toEqual([]);
      }),
      { numRuns: 10_000 },
    );
    // The runs really do teach: on average more than one lesson each.
    expect(lessonsTaken).toBeGreaterThan(10_000);
    // And some ideas really are mastered, so the ten-day check is not empty.
    expect(mastered).toBeGreaterThan(0);
  }, 120_000);

  it("teach every lesson to a strong learner who keeps coming back", () => {
    let mastered = 0;
    fc.assert(
      fc.property(worldArb, (world) => {
        const r = simulate(world, { ability: 4, seed: 7, steps: 400 });
        mastered += r.mastered;
        expect(r.violations).toEqual([]);
        expect(r.lessonsTaken).toBe(world.graph.lessons.length);
      }),
      { numRuns: 300 },
    );
    // Mastery comes, after ten days at the earliest (checked in every run).
    expect(mastered).toBeGreaterThan(0);
  }, 120_000);

  it("check prerequisites the same way the engine does", () => {
    const g = graphOf(["a", "b"], [["a", "b"]]);
    expect(prerequisitesOf(g, g.lessons[1])).toEqual(["a"]);
    expect(prerequisitesOf(g, g.lessons[0])).toEqual([]);
  });
});
