/**
 * The rules behind the Foundations 2 visualisations. Each tool shows a
 * theorem or a convention in action, so the code under it must obey it for
 * every input, not just the ones on screen.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { candidates, TRIES, undo } from "@/lib/viz/division";
import { allSteps, nextOperation, step, tokenise, write } from "@/lib/viz/expressions";
import { apply, same, show, sides, whole, type Op } from "@/lib/viz/laws";
import { BAG_SIZE, BLUE, BLUE_ON_TOP, TOP, bag, draw, generator, share } from "@/lib/viz/sampling";

const small = fc.integer({ min: 0, max: 20 });

describe("the law tester", () => {
  it("finds addition and multiplication commutative and associative for every input", () => {
    for (const op of ["+", "×"] as Op[]) {
      fc.assert(
        fc.property(small, small, small, (a, b, c) => {
          for (const law of ["order", "grouping"] as const) {
            const s = sides(op, law, a, b, c);
            expect(same(s.leftValue, s.rightValue)).toBe(true);
          }
        }),
      );
    }
  });

  it("finds the lesson's counterexamples for subtraction and division", () => {
    expect(same(...pair(sides("−", "order", 7, 3, 0)))).toBe(false);
    expect(show(sides("−", "order", 7, 3, 0).rightValue)).toBe("no whole number");
    expect(sides("−", "grouping", 8, 4, 2)).toMatchObject({
      leftValue: whole(2),
      rightValue: whole(6),
    });
    expect(show(sides("÷", "order", 12, 4, 0).rightValue)).toBe("0 r 4");
    expect(sides("÷", "grouping", 16, 4, 2)).toMatchObject({
      leftValue: whole(2),
      rightValue: whole(8),
    });
  });

  it("never calls two sides the same unless both are the same whole number", () => {
    expect(same(apply("÷", whole(7), whole(2)), apply("÷", whole(7), whole(2)))).toBe(false);
    expect(show(apply("÷", whole(3), whole(0)))).toBe("no whole number");
  });
});

function pair(s: ReturnType<typeof sides>) {
  return [s.leftValue, s.rightValue] as const;
}

describe("the order stepper", () => {
  const value = (text: string) => {
    const steps = allSteps(text);
    return write(steps[steps.length - 1].tokens);
  };

  it("gives the lesson's answers", () => {
    expect(value("2 + 3 × 4")).toBe("14");
    expect(value("(2 + 3) × 4")).toBe("20");
    expect(value("18 − 2 × 5 + 12 ÷ 4")).toBe("11");
    expect(value("20 − 6 − 4")).toBe("10");
    expect(value("8 ÷ 2 × 4")).toBe("16");
    expect(value("3 × (10 − (2 + 5))")).toBe("9");
    expect(value("2 × 3 ^ 2")).toBe("18");
  });

  it("does the innermost brackets first, then × and ÷ left to right", () => {
    expect(step(tokenise("3 × (10 − (2 + 5))")).did).toBe("2 + 5 = 7");
    expect(step(tokenise("8 ÷ 2 × 4")).did).toBe("8 ÷ 2 = 4");
    expect(nextOperation(tokenise("7"))).toBe(-1);
  });

  it("agrees with the usual reading of every expression of + − × on small numbers", () => {
    const op = fc.constantFrom("+", "−", "×");
    fc.assert(
      fc.property(
        fc.array(fc.tuple(op, fc.integer({ min: 0, max: 9 })), { maxLength: 5 }),
        fc.integer({ min: 0, max: 9 }),
        (rest, first) => {
          const text = [String(first), ...rest.flatMap(([o, n]) => [o, String(n)])].join(" ");
          const js = text.replace(/−/g, "-").replace(/×/g, "*");
            const expected = Function(`return (${js})`)() as number;
          expect(Number(value(text))).toBe(expected);
          // One operation per step.
          expect(allSteps(text).length).toBe(rest.length + 1);
        },
      ),
    );
  });
});

describe("the undo machine", () => {
  it("finds exactly the q with q × b = a", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 12 }), fc.integer({ min: 0, max: 6 }), (a, b) => {
        const found = candidates(a, b);
        const result = undo(a, b);
        if (b === 0 && a === 0) {
          expect(result.kind).toBe("every");
          expect(found).toHaveLength(TRIES);
        } else if (b === 0) {
          expect(result).toEqual({ kind: "none", reason: "zero" });
          expect(found).toEqual([]);
        } else if (a % b === 0) {
          expect(result).toEqual({ kind: "one", q: a / b });
          expect(found).toEqual([a / b]);
        } else {
          expect(result).toEqual({ kind: "none", reason: "remainder" });
          expect(found).toEqual([]);
        }
      }),
    );
  });
});

describe("the sample drawer", () => {
  const contents = bag();

  it("fills the bag as the lesson says, with the blue ones risen to the top", () => {
    expect(contents).toHaveLength(BAG_SIZE);
    expect(contents.filter(Boolean)).toHaveLength(BLUE);
    expect(contents.slice(0, TOP).filter(Boolean)).toHaveLength(BLUE_ON_TOP);
  });

  it("never draws a counter twice, and draws only from the top when asked", () => {
    fc.assert(
      fc.property(
        fc.integer(),
        fc.array(fc.integer({ min: 1, max: 30 }), { maxLength: 6 }),
        fc.boolean(),
        (seed, sizes, top) => {
          const random = generator(seed);
          const taken = new Set<number>();
          for (const n of sizes) {
            for (const i of draw(contents, taken, n, top ? "top" : "anywhere", random)) {
              expect(taken.has(i)).toBe(false);
              if (top) expect(i).toBeLessThan(TOP);
              taken.add(i);
            }
          }
          expect(taken.size).toBeLessThanOrEqual(top ? TOP : BAG_SIZE);
        },
      ),
    );
  });

  it("estimates the whole bag's share when it draws all of it, and the top's when only the top", () => {
    const everything = draw(contents, new Set(), BAG_SIZE, "anywhere", generator(1));
    expect(share(contents, everything)).toBe(BLUE / BAG_SIZE);
    const top = draw(contents, new Set(), BAG_SIZE, "top", generator(1));
    expect(share(contents, top)).toBe(BLUE_ON_TOP / TOP);
    expect(share(contents, [])).toBe(0);
  });
});
