/**
 * Spaced repetition at the start of every lesson: exactly three review
 * questions on earlier ideas, the most faded first, never the lesson's own.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { ItemInfo } from "@/lib/content/load";
import { freshProgress, type ConceptProgress } from "@/lib/learn/mastery";
import { REVIEWS_PER_LESSON, chooseReviewItems, reviewOrder } from "@/lib/learn/review";

const NOW = new Date("2026-12-10T09:00:00Z");
const DAY = 86_400_000;

function mastered(daysAgo: number, stability = 10): ConceptProgress {
  return {
    ...freshProgress(),
    fluencyAttempts: 5,
    practisedAt: new Date(NOW.getTime() - 60 * DAY),
    memory: { stability, difficulty: 5, lastReviewedAt: new Date(NOW.getTime() - daysAgo * DAY) },
  };
}

function learning(theta: number): ConceptProgress {
  return { ...freshProgress(), fluencyAttempts: 3, fluencyTheta: theta, reasoningTheta: theta };
}

const item = (concept: string, n: number, mode: "fluency" | "reasoning" = "fluency") =>
  ({ id: `${concept}.${mode}.${n}`, concept, mode, difficulty: 0 }) as unknown as ItemInfo;

describe("which earlier ideas", () => {
  it("puts the most faded first, then ideas still being learnt, weakest first", () => {
    const progress = new Map([
      ["a", mastered(2)],
      ["b", mastered(20)],
      ["c", learning(0.5)],
      ["d", mastered(9)],
      ["e", learning(-1)],
    ]);
    expect(reviewOrder(progress, [], NOW)).toEqual(["b", "d", "a", "e", "c"]);
  });

  it("never includes the lesson's own ideas, or ideas never met", () => {
    const progress = new Map([
      ["a", mastered(20)],
      ["b", mastered(2)],
      ["untouched", freshProgress()],
    ]);
    expect(reviewOrder(progress, ["a"], NOW)).toEqual(["b"]);
  });
});

describe("the review questions", () => {
  const pools = new Map([
    ["a", [item("a", 1), item("a", 2), item("a", 3, "reasoning")]],
    ["b", [item("b", 1, "reasoning"), item("b", 2)]],
    ["c", [item("c", 1)]],
    ["d", [item("d", 1)]],
  ]);
  const choose = (order: string[], served = new Map<string, number>()) =>
    chooseReviewItems({ order, itemsByConcept: pools, served, random: () => 0.5 });

  it("are three, one from each of the three most due ideas, quick ones first", () => {
    expect(choose(["b", "a", "c", "d"]).map((i) => i.id)).toEqual([
      "b.fluency.2",
      "a.fluency.1",
      "c.fluency.1",
    ]);
  });

  it("go round fewer ideas, never repeating a question", () => {
    expect(choose(["a"]).map((i) => i.id)).toEqual(["a.fluency.1", "a.fluency.2", "a.reasoning.3"]);
    expect(choose(["c", "a"]).map((i) => i.id)).toEqual([
      "c.fluency.1",
      "a.fluency.1",
      "a.fluency.2",
    ]);
  });

  it("serve the least served question first", () => {
    const served = new Map([["a.fluency.1", 2]]);
    expect(choose(["a"], served)[0].id).toBe("a.fluency.2");
  });

  it("are none before anything is learnt", () => {
    expect(choose([])).toEqual([]);
  });

  it("are exactly three whenever three questions exist, on as many different ideas as can be", () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: 4 }), { minLength: 0, maxLength: 6 }),
        (sizes) => {
          const order = sizes.map((_, i) => `k${i}`);
          const itemsByConcept = new Map(
            order.map((c, i) => [c, Array.from({ length: sizes[i] }, (_, n) => item(c, n))]),
          );
          const picked = chooseReviewItems({
            order,
            itemsByConcept,
            served: new Map(),
            random: () => 0.5,
          });
          const total = sizes.reduce((a, b) => a + b, 0);
          expect(picked).toHaveLength(Math.min(REVIEWS_PER_LESSON, total));
          expect(new Set(picked.map((i) => i.id)).size).toBe(picked.length);
          const withItems = sizes.filter((n) => n > 0).length;
          expect(new Set(picked.map((i) => i.concept)).size).toBe(
            Math.min(REVIEWS_PER_LESSON, withItems),
          );
        },
      ),
      { numRuns: 500 },
    );
  });
});
