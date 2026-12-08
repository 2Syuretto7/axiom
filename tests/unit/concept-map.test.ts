/**
 * The map's pure parts: the order ideas are listed in, which is the order
 * they are taught, and what status each shows.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";
import type { EngineGraph, LessonState } from "@/lib/learn/engine";
import type { RecallAnswer } from "@/lib/learn/ladder";
import { MASTERY, freshProgress, memoryNow, type ConceptProgress } from "@/lib/learn/mastery";
import { standingOf } from "@/lib/learn/standing";
import { teachingOrder } from "@/lib/map/order";
import { STATUS_LABEL, STATUS_ORDER, conceptStatus } from "@/lib/map/status";

const DAY = 86_400_000;
const NOW = new Date("2026-12-01T08:00:00Z");

/**
 * A random course: some ideas, and lessons that each teach one or more of
 * them, never one taught twice. Some ideas no lesson teaches yet, and a
 * lesson may teach an idea from another batch, which the batch leaves out.
 */
const course = fc
  .integer({ min: 0, max: 18 })
  .chain((n) =>
    fc.record({
      ideas: fc.constant(Array.from({ length: n }, (_, i) => `c${i}`)),
      // Each idea's lesson, or none; lessons are numbered in teaching order.
      lessonOf: fc.array(fc.option(fc.nat(6), { nil: null }), { minLength: n, maxLength: n }),
      elsewhere: fc.array(fc.nat(6), { maxLength: 3 }),
      shuffle: fc.shuffledSubarray(
        Array.from({ length: n }, (_, i) => i),
        { minLength: n, maxLength: n },
      ),
    }),
  )
  .map(({ ideas, lessonOf, elsewhere, shuffle }) => {
    const lessons = Array.from({ length: 7 }, () => ({ teaches: [] as string[] }));
    for (const i of shuffle) if (lessonOf[i] !== null) lessons[lessonOf[i]].teaches.push(ideas[i]);
    elsewhere.forEach((l, i) => lessons[l].teaches.push(`other${i}`));
    return { ideas, lessons, lessonOf: new Map(ideas.map((id, i) => [id, lessonOf[i]])) };
  });

describe("map order", () => {
  it("lists every idea of the batch once, and nothing else", () => {
    fc.assert(
      fc.property(course, ({ ideas, lessons }) => {
        const order = teachingOrder(ideas, lessons);
        expect([...order].sort()).toEqual([...ideas].sort());
      }),
    );
  });

  it("lists the ideas in the order their lessons teach them, then those no lesson teaches", () => {
    fc.assert(
      fc.property(course, ({ ideas, lessons, lessonOf }) => {
        const order = teachingOrder(ideas, lessons);
        const taught = lessons.flatMap((l) => l.teaches.filter((id) => ideas.includes(id)));
        expect(order.slice(0, taught.length)).toEqual(taught);
        expect(order.slice(taught.length)).toEqual(ideas.filter((id) => lessonOf.get(id) === null));
      }),
    );
  });

  it("lists every batch of the real course in lesson order, each idea after everything it needs", () => {
    const content = loadContent();
    const batchOrder = new Map(content.batches.map((b) => [b.id, b.order]));
    const lessons = [...content.lessons].sort(
      (a, b) =>
        (batchOrder.get(a.batch) ?? 0) - (batchOrder.get(b.batch) ?? 0) || a.order - b.order,
    );
    for (const batch of content.batches) {
      const ideas = [...content.concepts.values()]
        .filter((c) => c.batch === batch.id)
        .map((c) => c.id);
      const own = lessons.filter((l) => l.batch === batch.id);
      const order = teachingOrder(ideas, own);
      const taught = own.flatMap((l) => l.teaches);
      expect(order).toHaveLength(ideas.length);
      expect(order.slice(0, taught.length)).toEqual(taught);
      const at = new Map(order.map((id, i) => [id, i]));
      for (const e of content.edges.filter(
        (x) => x.type === "requires" && at.has(x.from) && at.has(x.to),
      ))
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
