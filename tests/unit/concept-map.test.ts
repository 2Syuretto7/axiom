/**
 * The concept map's pure parts: where concepts sit, what status each shows,
 * the Ctrl K search, and the soft hyphens that keep long titles whole.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";
import type { EngineGraph, LessonState } from "@/lib/learn/engine";
import { MASTERY, freshProgress, memoryNow, type ConceptProgress } from "@/lib/learn/mastery";
import { layoutMap, stepsOf, type MapEdge, type MapNode } from "@/lib/map/layout";
import { STATUS_LABEL, STATUS_ORDER, conceptStatus } from "@/lib/map/status";
import { SEARCH_GROUPS, searchEntries, type SearchEntry } from "@/lib/search";
import { SOFT_HYPHEN, softHyphens } from "@/lib/text/hyphenate";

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
      // Wide enough to read on a phone: three concepts across at most.
      expect(layout.width, batch.id).toBeLessThanOrEqual(3);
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
  };
  const mastered = (daysAgo: number, stability = 10): ConceptProgress => ({
    ...freshProgress(),
    fluencyAttempts: 6,
    reasoningAttempts: 2,
    masteredAt: new Date(NOW.getTime() - 20 * DAY),
    memory: { stability, difficulty: 5, lastReviewedAt: new Date(NOW.getTime() - daysAgo * DAY) },
  });
  const status = (
    id: string,
    progress: Array<[string, ConceptProgress]> = [],
    lessons: Array<[string, LessonState]> = [],
  ) =>
    conceptStatus(id, { graph, progress: new Map(progress), lessons: new Map(lessons), now: NOW });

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

  it("opens the next idea once the first is mastered and remembered", () => {
    const fresh = mastered(1);
    expect(status("a", [["a", fresh]])).toBe("mastered");
    expect(status("b", [["a", fresh]])).toBe("ready");
  });

  it("asks for a review when recall slips, and locks what builds on it once it slips far", () => {
    const slipping = mastered(12);
    const recall = memoryNow(slipping.memory, NOW);
    expect(recall).toBeLessThanOrEqual(MASTERY.reviewAt);
    expect(recall).toBeGreaterThanOrEqual(MASTERY.memoryFloor);
    expect(status("a", [["a", slipping]])).toBe("review");
    expect(status("b", [["a", slipping]])).toBe("ready");

    const forgotten = mastered(60);
    expect(memoryNow(forgotten.memory, NOW)).toBeLessThan(MASTERY.memoryFloor);
    expect(status("a", [["a", forgotten]])).toBe("review");
    expect(status("b", [["a", forgotten]])).toBe("locked");
  });
});

describe("search", () => {
  const entries: SearchEntry[] = [
    { group: "Pages", label: "Learn", detail: "Your next step", href: "/" },
    { group: "Pages", label: "Concept map", detail: "Every idea", href: "/map" },
    { group: "Pages", label: "Settings", detail: "Theme and time", href: "/settings" },
    { group: "Lessons", label: "Counting", detail: "Foundations 1", href: "/lessons/f1.counting" },
    { group: "Lessons", label: "Addition", detail: "Foundations 1", href: "/lessons/f1.addition" },
    {
      group: "Concepts",
      label: "Counting",
      detail: "Mathematics · M0.1",
      href: "/map/f1.counting",
      keywords: "matching one to one",
    },
    {
      group: "Concepts",
      label: "Counterexamples",
      detail: "Philosophy · P0.1",
      href: "/map/f1.counterexamples",
    },
    {
      group: "Concepts",
      label: "Division with remainder",
      detail: "Mathematics · M0.1",
      href: "/map/f1.division",
    },
  ];
  const hrefs = (q: string) => searchEntries(entries, q).map((e) => e.href);

  it("shows the pages and lessons in their own order before anything is typed", () => {
    expect(hrefs("")).toEqual([
      "/",
      "/map",
      "/settings",
      "/lessons/f1.counting",
      "/lessons/f1.addition",
    ]);
  });

  it("needs every word typed, in any case, and groups pages, lessons, then concepts", () => {
    // Equally good matches in alphabetical order.
    expect(hrefs("COUNT")).toEqual([
      "/lessons/f1.counting",
      "/map/f1.counterexamples",
      "/map/f1.counting",
    ]);
    expect(hrefs("division remainder")).toEqual(["/map/f1.division"]);
    expect(hrefs("division zebra")).toEqual([]);
  });

  it("finds a concept by its keywords and its subject", () => {
    expect(hrefs("one to one")).toEqual(["/map/f1.counting"]);
    expect(hrefs("philosophy")).toEqual(["/map/f1.counterexamples"]);
  });

  it("puts a title that starts with the query ahead of one that merely contains it", () => {
    expect(hrefs("rem")).toEqual(["/map/f1.division"]);
    const more: SearchEntry[] = [
      { group: "Concepts", label: "Mapping a set", detail: "", href: "/x" },
      { group: "Concepts", label: "A map of words", detail: "", href: "/y" },
    ];
    expect(searchEntries(more, "map").map((e) => e.href)).toEqual(["/x", "/y"]);
  });

  it("never returns more than the limit in a group, and only known groups", () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 4 }), fc.integer({ min: 1, max: 3 }), (q, per) => {
        const found = searchEntries(entries, q, per);
        for (const g of SEARCH_GROUPS) {
          expect(found.filter((e) => e.group === g).length).toBeLessThanOrEqual(per);
        }
      }),
    );
  });
});

describe("soft hyphens", () => {
  it("marks syllable breaks in long words and leaves the text otherwise unchanged", () => {
    const out = softHyphens("Multiplication");
    expect(out).toContain(SOFT_HYPHEN);
    expect(out.replaceAll(SOFT_HYPHEN, "")).toBe("Multiplication");
    expect(softHyphens("Counterexamples").split(SOFT_HYPHEN)[0]).toBe("Counter");
  });

  it("leaves short words whole", () => {
    expect(softHyphens("Not, and, or")).toBe("Not, and, or");
    expect(softHyphens("Even and odd")).toBe("Even and odd");
  });
});
