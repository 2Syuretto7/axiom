/**
 * The map's pure parts: the order concepts are listed in, and what status
 * each shows.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";
import type { EngineGraph, LessonState } from "@/lib/learn/engine";
import type { RecallAnswer } from "@/lib/learn/ladder";
import { MASTERY, freshProgress, memoryNow, type ConceptProgress } from "@/lib/learn/mastery";
import { standingOf } from "@/lib/learn/standing";
import { layoutMap, stepsOf, type MapEdge, type MapNode } from "@/lib/map/layout";
import { STATUS_LABEL, STATUS_ORDER, conceptStatus } from "@/lib/map/status";

const DAY = 86_400_000;
const NOW = new Date("2026-12-01T08:00:00Z");

/** A random graph with no circles: edges only run from earlier to later in a hidden order. */
const acyclicGraph = fc
  .integer({ min: 1, max: 18 })
  .chain((n) =>
    fc.record({
      subjects: fc.array(fc.constantFrom("mathematics", "philosophy"), {
        minLength: n,
        maxLength: n,
      }),
      // Each edge runs from the lower number to the higher; a loop is dropped
      // afterwards rather than filtered, since one concept allows no edge at all.
      edges: fc
        .uniqueArray(
          fc
            .tuple(fc.nat(n - 1), fc.nat(n - 1))
            .map(([a, b]) => (a < b ? [a, b] : [b, a]) as [number, number]),
          { maxLength: n * 2, selector: ([a, b]) => `${a}>${b}` },
        )
        .map((list) => list.filter(([a, b]) => a !== b)),
      order: fc.shuffledSubarray(
        Array.from({ length: n }, (_, i) => i),
        { minLength: n, maxLength: n },
      ),
    }),
  )
  .map(({ subjects, edges, order }) => ({
    nodes: order.map((i) => ({ id: `c${i}`, subject: subjects[i] })) as MapNode[],
    edges: edges.map(([a, b]) => ({ from: `c${a}`, to: `c${b}` })) as MapEdge[],
  }));

describe("concept map layout", () => {
  it("puts every concept after everything it needs", () => {
    fc.assert(
      fc.property(acyclicGraph, ({ nodes, edges }) => {
        const { placed } = layoutMap(nodes, edges);
        const step = new Map(placed.map((p) => [p.id, p.step]));
        for (const e of edges) expect(step.get(e.to)!).toBeGreaterThan(step.get(e.from)!);
      }),
    );
  });

  it("starts a concept as early as it can: each one after the first step needs one just before it", () => {
    fc.assert(
      fc.property(acyclicGraph, ({ nodes, edges }) => {
        const { placed } = layoutMap(nodes, edges);
        const step = new Map(placed.map((p) => [p.id, p.step]));
        for (const p of placed) {
          const before = edges.filter((e) => e.to === p.id).map((e) => step.get(e.from)!);
          if (p.step === 0) expect(before).toEqual([]);
          else expect(Math.max(...before)).toBe(p.step - 1);
        }
      }),
    );
  });

  it("places every concept once, in its own cell, inside the grid", () => {
    fc.assert(
      fc.property(acyclicGraph, ({ nodes, edges }) => {
        const { placed, width, steps } = layoutMap(nodes, edges);
        expect(placed.map((p) => p.id).sort()).toEqual(nodes.map((n) => n.id).sort());
        for (const p of placed) {
          expect(p.step).toBeGreaterThanOrEqual(0);
          expect(p.step).toBeLessThan(steps);
          expect(p.start).toBeGreaterThanOrEqual(0);
          // Each concept spans two half-slots of the 2 × width.
          expect(p.start + 2).toBeLessThanOrEqual(2 * width);
        }
        for (let s = 0; s < steps; s++) {
          const starts = placed
            .filter((p) => p.step === s)
            .map((p) => p.start)
            .sort((a, b) => a - b);
          for (let i = 1; i < starts.length; i++) {
            expect(starts[i] - starts[i - 1]).toBeGreaterThanOrEqual(2);
          }
        }
      }),
    );
  });

  it("lists mathematics before philosophy within each step", () => {
    fc.assert(
      fc.property(acyclicGraph, ({ nodes, edges }) => {
        const { placed, steps } = layoutMap(nodes, edges);
        const subject = new Map(nodes.map((n) => [n.id, n.subject]));
        for (let s = 0; s < steps; s++) {
          const row = placed.filter((p) => p.step === s).sort((a, b) => a.start - b.start);
          const subjects = row.map((p) => subject.get(p.id));
          const firstPhilosophy = subjects.indexOf("philosophy");
          if (firstPhilosophy !== -1) {
            expect(subjects.slice(firstPhilosophy)).not.toContain("mathematics");
          }
        }
      }),
    );
  });

  it("gives the same map every time for the same graph", () => {
    fc.assert(
      fc.property(acyclicGraph, ({ nodes, edges }) => {
        expect(layoutMap(nodes, edges)).toEqual(layoutMap(nodes, edges));
      }),
    );
  });

  it("refuses prerequisites that run in a circle", () => {
    const nodes: MapNode[] = ["a", "b", "c"].map((id) => ({ id, subject: "mathematics" }));
    const edges: MapEdge[] = [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "a" },
    ];
    expect(() => stepsOf(nodes, edges)).toThrow("The prerequisites run in a circle.");
  });

  it("lays out every batch of the real course", () => {
    const content = loadContent();
    for (const batch of content.batches) {
      const nodes = [...content.concepts.values()].filter((c) => c.batch === batch.id);
      const ids = new Set(nodes.map((c) => c.id));
      const edges = content.edges.filter(
        (e) => e.type === "requires" && ids.has(e.from) && ids.has(e.to),
      );
      const layout = layoutMap(nodes, edges);
      expect(layout.placed).toHaveLength(nodes.length);
      // The map is a list in this order (step, then place), so every idea must
      // come after everything it needs. The old drawn map also capped a step at
      // three ideas across, to fit a phone; the list has no width to cap.
      const listed = [...layout.placed].sort((a, b) => a.step - b.step || a.start - b.start);
      const at = new Map(listed.map((p, i) => [p.id, i]));
      for (const e of edges)
        expect(at.get(e.from)!, `${e.from} -> ${e.to}`).toBeLessThan(at.get(e.to)!);
    }
  });
});

describe("concept status", () => {
  // a ← b (b needs a), and c, which no lesson teaches yet.
  const graph: EngineGraph = {
    concepts: new Map([
      ["a", { id: "a", title: "A", subject: "mathematics" }],
      ["b", { id: "b", title: "B", subject: "mathematics" }],
      ["c", { id: "c", title: "C", subject: "philosophy" }],
    ]),
    edges: [{ from: "a", to: "b", type: "requires" }],
    lessons: [
      { id: "L1", title: "One", teaches: ["a"] },
      { id: "L2", title: "Two", teaches: ["b"] },
    ],
    typical: new Map(),
    capstones: [{ id: "m", kind: "mini", title: "Mini", closes: ["a", "b"], minutes: 60 }],
  };
  /** Practised `practisedAgo` days ago, last reviewed `daysAgo` days ago. */
  const practised = (daysAgo: number, stability = 10, practisedAgo = daysAgo): ConceptProgress => ({
    ...freshProgress(),
    fluencyAttempts: 6,
    reasoningAttempts: 2,
    practisedAt: new Date(NOW.getTime() - practisedAgo * DAY),
    memory: { stability, difficulty: 5, lastReviewedAt: new Date(NOW.getTime() - daysAgo * DAY) },
  });
  const done: LessonState = {
    status: "completed",
    startedAt: new Date(NOW.getTime() - 20 * DAY),
    completedAt: new Date(NOW.getTime() - 20 * DAY),
  };
  /** Two recalls right in their windows, 3 and 10 days after Practice. */
  const climbed: Array<[string, RecallAnswer[]]> = [
    [
      "a",
      [17, 10].map((ago) => ({ at: new Date(NOW.getTime() - ago * DAY), right: true, due: false })),
    ],
  ];
  const status = (
    id: string,
    progress: Array<[string, ConceptProgress]> = [],
    lessons: Array<[string, LessonState]> = [],
    ladder: { recall?: Array<[string, RecallAnswer[]]>; miniPassed?: boolean } = {},
  ) => {
    const snapshot = {
      now: NOW,
      progress: new Map(progress),
      lessons: new Map(lessons),
      capstones: new Map(
        ladder.miniPassed
          ? [["m", { started: true, passed: true, passedAt: NOW, waiting: false, restUntil: null }]]
          : [],
      ),
    };
    const { ideas } = standingOf({
      graph,
      snapshot,
      recall: new Map(ladder.recall ?? []),
      timeZone: "UTC",
    });
    return conceptStatus(id, { graph, ...snapshot, ideas });
  };

  it("names every status, in the key's order", () => {
    expect(STATUS_ORDER).toEqual(Object.keys(STATUS_LABEL));
  });

  it("starts with the first idea ready, the next locked, and the unwritten one to come", () => {
    expect(status("a")).toBe("ready");
    expect(status("b")).toBe("locked");
    expect(status("c")).toBe("unwritten");
  });

  it("calls an idea learning once its lesson is open or it has been practised", () => {
    const started: LessonState = { status: "started", startedAt: NOW, completedAt: null };
    expect(status("a", [], [["L1", started]])).toBe("learning");
    expect(status("a", [["a", { ...freshProgress(), fluencyAttempts: 1 }]])).toBe("learning");
  });

  it("opens the next idea once the first is practised and remembered", () => {
    const fresh = practised(1);
    expect(status("a", [["a", fresh]], [["L1", done]])).toBe("practised");
    expect(status("b", [["a", fresh]], [["L1", done]])).toBe("ready");
  });

  it("calls an idea mastered only once it has climbed the ladder", () => {
    // Practised 20 days ago, so both recall windows have opened since; reviewed yesterday.
    const fresh = practised(1, 10, 20);
    const lessons: Array<[string, LessonState]> = [["L1", done]];
    // Two recalls in their windows, but the mini-capstone not yet passed.
    expect(status("a", [["a", fresh]], lessons, { recall: climbed })).toBe("practised");
    expect(status("a", [["a", fresh]], lessons, { recall: climbed, miniPassed: true })).toBe(
      "mastered",
    );
    // Passed the mini-capstone, but without its recalls: the window is open, so a review is due.
    expect(status("a", [["a", fresh]], lessons, { miniPassed: true })).toBe("review");
  });

  it("asks for a review when recall slips, and locks what builds on it once it slips far", () => {
    const slipping = practised(12);
    const recall = memoryNow(slipping.memory, NOW);
    expect(recall).toBeLessThanOrEqual(MASTERY.reviewAt);
    expect(recall).toBeGreaterThanOrEqual(MASTERY.memoryFloor);
    expect(status("a", [["a", slipping]])).toBe("review");
    expect(status("b", [["a", slipping]])).toBe("ready");

    const forgotten = practised(60);
    expect(memoryNow(forgotten.memory, NOW)).toBeLessThan(MASTERY.memoryFloor);
    expect(status("a", [["a", forgotten]])).toBe("review");
    expect(status("b", [["a", forgotten]])).toBe("locked");
  });
});
