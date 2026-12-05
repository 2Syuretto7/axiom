/**
 * The rules behind the later Foundations 5 visualisations: rationals between
 * rationals, digits moving through the places, long division, percentage
 * changes in a row, and proportion. Each must obey its rule for every input,
 * not just the ones on screen.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { compare, lowest, type Frac } from "@/lib/viz/fractions";
import {
  average,
  between,
  chain,
  decimalOrFraction,
  fitsAfter,
  kindOf,
  longDivision,
  mediantOf,
  minus,
  multiplier,
  percentText,
  placeDigits,
  plus,
  shift,
  table,
  terminates,
  undoing,
  written,
  type Scaled,
} from "@/lib/viz/rationals";

const value = (f: Frac) => f.n / f.d;
const positive = fc
  .tuple(fc.integer({ min: 1, max: 60 }), fc.integer({ min: 1, max: 24 }))
  .map(([n, d]): Frac => ({ n, d }));
const signed = fc
  .tuple(fc.integer({ min: -60, max: 60 }), fc.integer({ min: 1, max: 24 }))
  .map(([n, d]): Frac => ({ n, d }));

describe("sums and differences", () => {
  it("agree with the values, signs included", () => {
    fc.assert(
      fc.property(signed, signed, (f, g) => {
        expect(value(plus(f, g))).toBeCloseTo(value(f) + value(g), 9);
        expect(value(minus(f, g))).toBeCloseTo(value(f) - value(g), 9);
      }),
    );
  });
});

describe("a rational between", () => {
  it("is strictly between two different rationals, by averaging or by the mediant", () => {
    fc.assert(
      fc.property(positive, positive, (f, g) => {
        fc.pre(compare(f, g) === "less");
        for (const m of [average(f, g), mediantOf(f, g)]) {
          expect(compare(f, m)).toBe("less");
          expect(compare(m, g)).toBe("less");
        }
      }),
    );
  });

  it("can be found again and again, each nearer the left end, never reaching it", () => {
    const left = { n: 1, d: 3 };
    for (const how of ["average", "mediant"] as const) {
      const found = between(left, { n: 1, d: 2 }, 12, how);
      expect(found).toHaveLength(12);
      found.forEach((f, i) => {
        expect(compare(left, f)).toBe("less");
        if (i > 0) expect(compare(f, found[i - 1])).toBe("less");
      });
    }
    // Averaging halves the gap each time.
    const halves = between(left, { n: 1, d: 2 }, 8, "average");
    expect(minus(halves[7], left)).toEqual({ n: 1, d: 1536 });
  });
});

const scaled = fc
  .tuple(fc.integer({ min: 1, max: 999 }), fc.integer({ min: -3, max: 0 }))
  .filter(([m]) => m % 10 !== 0)
  .map(([m, p]): Scaled => ({ m, p }));

describe("the place value chart", () => {
  it("writes a number as its value, with the point after the ones", () => {
    fc.assert(
      fc.property(scaled, (s) => {
        expect(Number(written(s))).toBeCloseTo(s.m * 10 ** s.p, 9);
      }),
    );
    expect(written({ m: 52, p: -3 })).toBe("0.052");
    expect(written({ m: 347, p: -1 })).toBe("34.7");
    expect(written({ m: 12, p: 1 })).toBe("120");
  });

  it("multiplies by 10 by moving every digit one place left, keeping the digits", () => {
    fc.assert(
      fc.property(scaled, (s) => {
        const moved = shift(s, 1);
        expect(Number(written(moved))).toBeCloseTo(Number(written(s)) * 10, 6);
        const before = placeDigits(s);
        const after = placeDigits(moved);
        for (const [place, digit] of before) expect(after.get(place + 1)).toBe(digit);
        expect(after.size).toBe(before.size);
      }),
    );
  });

  it("refuses a move that would push a digit off the chart", () => {
    expect(fitsAfter({ m: 347, p: 0 }, 1)).toBe(false);
    expect(fitsAfter({ m: 347, p: -1 }, 1)).toBe(true);
    expect(fitsAfter({ m: 347, p: -3 }, -1)).toBe(false);
  });
});

const fraction = fc
  .tuple(fc.integer({ min: 1, max: 40 }), fc.integer({ min: 2, max: 40 }))
  .map(([n, d]) => ({ n, d }));

describe("long division", () => {
  it("gives the digits of the value, and stops or repeats within d steps", () => {
    fc.assert(
      fc.property(fraction, ({ n, d }) => {
        const { whole, steps, repeatsFrom, period } = longDivision(n, d);
        expect(whole).toBe(Math.floor(n / d));
        expect(steps.length).toBeLessThanOrEqual(d);
        // Each digit is the next digit of n/d, worked out another way.
        steps
          .slice(0, 12)
          .forEach((s, i) => expect(s.digit).toBe(Math.floor((n * 10 ** (i + 1)) / d) % 10));
        if (repeatsFrom === null) expect(steps.at(-1)?.remainder ?? 0).toBe(0);
        else {
          expect(period).toBeGreaterThan(0);
          expect(period!).toBeLessThan(d);
        }
      }),
    );
  });

  it("stops exactly when the denominator in lowest terms has no primes but 2 and 5", () => {
    fc.assert(
      fc.property(fraction, ({ n, d }) => {
        expect(longDivision(n, d).repeatsFrom === null).toBe(terminates(n, d));
      }),
    );
    expect(longDivision(1, 7).period).toBe(6);
    expect(longDivision(1, 6)).toMatchObject({ repeatsFrom: 1, period: 1 });
  });
});

describe("percentages", () => {
  const percent = fc.integer({ min: 1, max: 99 }).map((n): Frac => ({ n, d: 1 }));

  it("never return to the start with the same percentage back", () => {
    fc.assert(
      fc.property(percent, fc.boolean(), (p, up) => {
        const { end, overall } = chain({ n: 200, d: 1 }, multiplier(p, up), multiplier(p, !up));
        expect(compare(end, { n: 200, d: 1 })).toBe("less");
        expect(value(overall)).toBeCloseTo(1 - (p.n / 100) ** 2, 9);
      }),
    );
  });

  it("return exactly to the start with the change that undoes the first", () => {
    fc.assert(
      fc.property(percent, fc.boolean(), (p, up) => {
        const back = undoing(p, up);
        const { end } = chain({ n: 200, d: 1 }, multiplier(p, up), multiplier(back, !up));
        expect(end).toEqual({ n: 200, d: 1 });
      }),
    );
    expect(percentText(undoing({ n: 20, d: 1 }, true))).toBe("16 2/3%");
    expect(percentText(undoing({ n: 20, d: 1 }, false))).toBe("25%");
  });

  it("are written as decimals when they stop, and as fractions when they do not", () => {
    expect(decimalOrFraction({ n: 24, d: 25 })).toBe("0.96");
    expect(decimalOrFraction({ n: 375, d: 2 })).toBe("187.5");
    expect(decimalOrFraction({ n: 200, d: 3 })).toBe("200/3");
    expect(decimalOrFraction(lowest({ n: 400, d: 2 }))).toBe("200");
  });
});

describe("proportion", () => {
  const xs = [1, 2, 3, 4, 6];
  const k = fc.integer({ min: 1, max: 50 });

  it("finds direct proportion when y is a fixed multiple of x", () => {
    fc.assert(
      fc.property(k, (c) => {
        expect(kindOf(table((x) => ({ n: c * x, d: 1 }), xs))).toBe("direct");
      }),
    );
  });

  it("finds inverse proportion when x times y is fixed", () => {
    fc.assert(
      fc.property(k, (c) => {
        expect(kindOf(table((x) => ({ n: c, d: x }), xs))).toBe("inverse");
      }),
    );
  });

  it("finds neither when there is a fixed amount to start", () => {
    fc.assert(
      fc.property(k, fc.integer({ min: 1, max: 100 }), (c, start) => {
        expect(kindOf(table((x) => ({ n: start + c * x, d: 1 }), xs))).toBe("neither");
      }),
    );
  });
});
