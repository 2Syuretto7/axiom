/**
 * Which items a practice set serves: fluency and reasoning, interleaved, and
 * exactly one long answer (System Two) where there is room for reasoning and
 * the set's ideas have any; none in a recall set.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isLongAnswer } from "@/lib/assess/answers";
import type { ItemInfo } from "@/lib/content/load";
import { chooseItems, setShape, type SetPurpose } from "@/lib/learn/select";
import { seeded } from "@/lib/assess/variants/random";

const written = {
  kind: "written",
  genre: "proof",
  rubric: [{ criterion: "strategy", guide: "Uses the right idea.", concepts: [] }],
  alternatives: [],
  anchors: [],
} as unknown as ItemInfo["answer"];

function item(
  concept: string,
  id: string,
  kind: "choice" | "short" | "long",
  difficulty = 0,
): ItemInfo {
  return {
    id: `${concept}.${id}`,
    concept,
    also: [],
    mode: kind === "choice" ? "fluency" : "reasoning",
    difficulty,
    seconds: kind === "choice" ? 20 : kind === "short" ? 60 : undefined,
    prompt: "What is $2 + 3$?",
    answer:
      kind === "long" ? written : { kind: "expression", expected: "5", form: "integer" as const },
    hints: [],
    solution: "Count on three from two.",
    file: "items.yaml",
  };
}

/** A bank for an idea: so many choices, short answers and long answers. */
const bank = (concept: string, choices: number, shorts: number, longs: number) => [
  ...Array.from({ length: choices }, (_, i) => item(concept, `c${i}`, "choice", i / 10)),
  ...Array.from({ length: shorts }, (_, i) => item(concept, `s${i}`, "short", i / 10)),
  ...Array.from({ length: longs }, (_, i) => item(concept, `l${i}`, "long", i / 10)),
];

function choose(
  purpose: SetPurpose,
  banks: ItemInfo[][],
  served = new Map<string, number>(),
  seed = 1,
): ItemInfo[] {
  const rng = seeded(seed);
  return chooseItems({
    purpose,
    conceptIds: banks.map((b) => b[0].concept),
    itemsByConcept: new Map(banks.map((b) => [b[0].concept, b])),
    served,
    progress: new Map(),
    typical: new Map(),
    random: () => rng.next(),
  });
}

const longs = (items: ItemInfo[]) => items.filter((i) => isLongAnswer(i.answer));

describe("a practice set", () => {
  it("carries one long answer in place of its idea's last reasoning pick", () => {
    const set = choose("lesson", [bank("a", 6, 6, 2)]);
    const shape = setShape("lesson", 1);
    expect(set).toHaveLength(shape.fluency + shape.reasoning);
    expect(longs(set)).toHaveLength(1);
    expect(set.filter((i) => i.mode === "reasoning")).toHaveLength(shape.reasoning);
  });

  it("carries one in all, however many of its ideas have long answers", () => {
    for (const purpose of ["lesson", "mastery", "deepen"] as const) {
      expect(longs(choose(purpose, [bank("a", 6, 6, 2), bank("b", 6, 6, 1)]))).toHaveLength(1);
    }
  });

  it("carries none when its ideas have none, and none in a recall set", () => {
    expect(longs(choose("lesson", [bank("a", 6, 6, 0)]))).toHaveLength(0);
    expect(longs(choose("recall", [bank("a", 6, 6, 3)]))).toHaveLength(0);
  });

  it("takes the long answer served least, so each comes round in turn", () => {
    const b = bank("a", 6, 6, 2);
    const first = longs(choose("deepen", [b]))[0];
    const next = longs(choose("deepen", [b], new Map([[first.id, 1]])))[0];
    expect(next.id).not.toBe(first.id);
  });

  it("never serves an item twice, nor more reasoning on an idea than its shape", () => {
    fc.assert(
      fc.property(
        fc.constantFrom<SetPurpose>("lesson", "mastery", "deepen", "recall"),
        fc.array(
          fc.record({
            choices: fc.integer({ min: 1, max: 8 }),
            shorts: fc.integer({ min: 0, max: 8 }),
            longs: fc.integer({ min: 0, max: 3 }),
          }),
          { minLength: 1, maxLength: 3 },
        ),
        fc.integer({ min: 1, max: 10_000 }),
        (purpose, sizes, seed) => {
          const banks = sizes.map((s, i) => bank(`k${i}`, s.choices, s.shorts, s.longs));
          const set = choose(purpose, banks, new Map(), seed);
          expect(new Set(set.map((i) => i.id)).size).toBe(set.length);
          const anyLong = sizes.some((s) => s.longs > 0);
          expect(longs(set)).toHaveLength(purpose !== "recall" && anyLong ? 1 : 0);
          const shape = setShape(purpose, banks.length);
          for (const b of banks) {
            const mine = set.filter((i) => i.concept === b[0].concept && i.mode === "reasoning");
            expect(mine.length).toBeLessThanOrEqual(Math.max(1, shape.reasoning));
          }
        },
      ),
    );
  });
});
