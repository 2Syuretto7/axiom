/**
 * The rules behind the Foundations 4 visualisations. Each tool shows a
 * theorem about the integers in action, so the code under it must obey it
 * for every input, not just the ones on screen.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  abs,
  bracketed,
  compare,
  distance,
  hops,
  landing,
  move,
  pattern,
  signed,
  signOf,
  triangle,
} from "@/lib/viz/integers";

const int = fc.integer({ min: -60, max: 60 });

describe("hops along the line", () => {
  it("take one step each, in the direction of the count, and land on start plus count", () => {
    fc.assert(
      fc.property(int, int, (start, count) => {
        const steps = hops(start, count);
        expect(steps).toHaveLength(Math.abs(count));
        for (const s of steps) expect(Math.abs(s.to - s.from)).toBe(1);
        steps.slice(1).forEach((s, i) => expect(s.from).toBe(steps[i].to));
        expect(landing(start, steps)).toBe(start + count);
      }),
    );
  });

  it("subtract by adding the opposite, so every difference lands somewhere", () => {
    fc.assert(
      fc.property(int, int, (a, b) => {
        expect(move(a, b, "add").result).toBe(a + b);
        expect(move(a, b, "subtract").result).toBe(a - b);
        expect(move(a, b, "subtract").by).toBe(0 - b);
        // Subtracting a negative moves right.
        if (b < 0) expect(move(a, b, "subtract").result).toBeGreaterThan(a);
        // The landing plus the second number takes you back.
        expect(move(a, b, "subtract").result + b).toBe(a);
      }),
    );
  });

  it("show the lesson's example: 3 − 5 lands two steps below zero", () => {
    const steps = hops(3, -5);
    expect(landing(3, steps)).toBe(-2);
    expect(steps.map((s) => s.to)).toEqual([2, 1, 0, -1, -2]);
  });
});

describe("order and opposites", () => {
  it("puts exactly one of less, equal and greater between any two integers", () => {
    fc.assert(
      fc.property(int, int, (a, b) => {
        const o = compare(a, b);
        expect(o === "less").toBe(a < b);
        expect(o === "equal").toBe(a === b);
        expect(o === "greater").toBe(a > b);
      }),
    );
  });

  it("turns the order round when both numbers are replaced by their opposites", () => {
    fc.assert(
      fc.property(int, int, (a, b) => {
        expect(compare(-b, -a)).toBe(compare(a, b));
      }),
    );
  });

  it("ranks −10 below −2, as the lesson says", () => {
    expect(compare(-10, -2)).toBe("less");
    expect(compare(-1000, 1)).toBe("less");
  });
});

describe("the sign pattern", () => {
  it("changes by the same amount, the opposite of the number, at every step down", () => {
    fc.assert(
      fc.property(fc.integer({ min: -9, max: 9 }), (m) => {
        const rows = pattern(m, 4);
        expect(rows.map((r) => r.k)).toEqual([4, 3, 2, 1, 0, -1, -2, -3, -4]);
        rows.slice(1).forEach((r, i) => expect(r.product - rows[i].product).toBe(0 - m));
        for (const r of rows) expect(r.product).toBe(m * r.k + 0);
      }),
    );
  });

  it("follows the rule of signs: even negatives positive, odd negative, any zero zero", () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: -9, max: 9 }), { minLength: 1, maxLength: 6 }),
        (fs) => {
          const product = fs.reduce((p, f) => p * f, 1);
          const sign = signOf(fs);
          expect(sign).toBe(product > 0 ? "positive" : product < 0 ? "negative" : "zero");
        },
      ),
    );
  });

  it("gives (−2) × (−3) = 6 when the table for −2 is carried past zero", () => {
    expect(pattern(-2).at(-1)).toEqual({ k: -3, product: 6 });
  });
});

describe("absolute value and distance", () => {
  it("is never negative, is zero only at zero, and is the same for a number and its opposite", () => {
    fc.assert(
      fc.property(int, (a) => {
        expect(abs(a)).toBeGreaterThanOrEqual(0);
        expect(abs(a) === 0).toBe(a === 0);
        expect(abs(0 - a)).toBe(abs(a));
        expect(abs(a)).toBe(Math.abs(a) + 0);
      }),
    );
  });

  it("measures the distance between two integers as |a − b|, either way round", () => {
    fc.assert(
      fc.property(int, int, (a, b) => {
        expect(distance(a, b)).toBe(abs(a - b));
        expect(distance(a, b)).toBe(distance(b, a));
      }),
    );
  });

  it("keeps the triangle inequality, with equality exactly when the signs do not differ", () => {
    fc.assert(
      fc.property(int, int, (a, b) => {
        const t = triangle(a, b);
        expect(t.sum).toBeLessThanOrEqual(t.sizes);
        expect(t.equal).toBe(!t.opposite);
        expect(abs(a * b)).toBe(abs(a) * abs(b) + 0);
      }),
    );
  });
});

describe("printing", () => {
  it("writes a true minus sign, and brackets a negative factor", () => {
    expect(signed(-3)).toBe("−3");
    expect(signed(0)).toBe("0");
    expect(bracketed(-3)).toBe("(−3)");
    expect(bracketed(4)).toBe("4");
  });
});
