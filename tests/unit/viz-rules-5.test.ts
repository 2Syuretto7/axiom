/**
 * The rules behind the Foundations 5 visualisations. Each fraction tool shows
 * a rule of arithmetic at work, so the code under it must obey that rule for
 * every input, not just the ones on screen.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  add,
  bars,
  compare,
  cut,
  gcd,
  grid,
  inLowestTerms,
  lcm,
  lowest,
  mediant,
  mixed,
  multiply,
  overCommon,
  same,
  show,
  type Frac,
} from "@/lib/viz/fractions";

const denominator = fc.integer({ min: 1, max: 24 });
const frac = fc
  .tuple(fc.integer({ min: 0, max: 60 }), denominator)
  .map(([n, d]): Frac => ({ n, d }));
const positive = fc
  .tuple(fc.integer({ min: 1, max: 60 }), denominator)
  .map(([n, d]): Frac => ({ n, d }));

/** The value as a number, for comparing with the exact rules. */
const value = (f: Frac) => f.n / f.d;

describe("lowest terms", () => {
  it("name the same number with no common factor left, and only one such name", () => {
    fc.assert(
      fc.property(frac, (f) => {
        const l = lowest(f);
        expect(same(l, f)).toBe(true);
        expect(inLowestTerms(l)).toBe(true);
        expect(l.d).toBeLessThanOrEqual(f.d);
      }),
    );
    fc.assert(
      fc.property(frac, fc.integer({ min: 1, max: 12 }), (f, k) => {
        expect(lowest(cut(f, k))).toEqual(lowest(f));
      }),
    );
  });

  it("share the highest common factor and lowest common multiple of Foundations 3", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 200 }), fc.integer({ min: 1, max: 200 }), (a, b) => {
        expect(a % gcd(a, b)).toBe(0);
        expect(b % gcd(a, b)).toBe(0);
        expect(gcd(a, b) * lcm(a, b)).toBe(a * b);
      }),
    );
  });
});

describe("fraction bars", () => {
  it("shade exactly the numerator's parts, a whole at a time", () => {
    fc.assert(
      fc.property(frac, (f) => {
        const strips = bars(f);
        expect(strips.flat().filter(Boolean)).toHaveLength(f.n);
        for (const s of strips) expect(s).toHaveLength(f.d);
        expect(strips).toHaveLength(Math.max(1, Math.ceil(f.n / f.d)));
      }),
    );
  });

  it("split an improper fraction into wholes and a proper part, as division with remainder does", () => {
    fc.assert(
      fc.property(frac, (f) => {
        const { whole, part } = mixed(f);
        expect(whole * f.d + part.n).toBe(f.n);
        expect(part.n).toBeLessThan(f.d);
        expect(part.d).toBe(f.d);
      }),
    );
  });

  it("print a fraction as a reader writes it", () => {
    expect(show({ n: 3, d: 4 })).toBe("3/4");
    expect(show({ n: 6, d: 1 })).toBe("6");
  });
});

describe("equivalent bars", () => {
  it("cut every part into k pieces without changing the amount", () => {
    fc.assert(
      fc.property(frac, fc.integer({ min: 1, max: 12 }), (f, k) => {
        const g = cut(f, k);
        expect(g.d).toBe(f.d * k);
        expect(g.n).toBe(f.n * k);
        expect(same(f, g)).toBe(true);
        expect(value(g)).toBeCloseTo(value(f), 12);
      }),
    );
  });

  it("tell equal fractions by cross-multiplying, exactly when their values agree", () => {
    fc.assert(
      fc.property(frac, frac, (f, g) => {
        expect(same(f, g)).toBe(lowest(f).n === lowest(g).n && lowest(f).d === lowest(g).d);
      }),
    );
  });
});

describe("comparing", () => {
  it("rewrite both fractions over the least common denominator, which both divide", () => {
    fc.assert(
      fc.property(frac, frac, (f, g) => {
        const c = overCommon(f, g);
        expect(c.d % f.d).toBe(0);
        expect(c.d % g.d).toBe(0);
        expect(same(c.f, f)).toBe(true);
        expect(same(c.g, g)).toBe(true);
        for (let smaller = 1; smaller < c.d; smaller++)
          expect(smaller % f.d === 0 && smaller % g.d === 0).toBe(false);
      }),
    );
  });

  it("order fractions as their values are ordered, and agree with counting over one denominator", () => {
    fc.assert(
      fc.property(frac, frac, (f, g) => {
        const order = compare(f, g);
        const c = overCommon(f, g);
        const counted = c.f.n < c.g.n ? "less" : c.f.n === c.g.n ? "equal" : "greater";
        expect(order).toBe(counted);
        expect(compare(g, f)).toBe(
          order === "less" ? "greater" : order === "greater" ? "less" : "equal",
        );
      }),
    );
  });

  it("put the mediant strictly between two different fractions, and on both when they are equal", () => {
    fc.assert(
      fc.property(frac, frac, (f, g) => {
        const m = mediant(f, g);
        const order = compare(f, g);
        if (order === "equal") {
          expect(same(m, f)).toBe(true);
        } else {
          const [lo, hi] = order === "less" ? [f, g] : [g, f];
          expect(compare(lo, m)).toBe("less");
          expect(compare(m, hi)).toBe("less");
        }
      }),
    );
  });
});

describe("adding", () => {
  it("gives the sum, in lowest terms, by the rule (ad + bc)/bd", () => {
    fc.assert(
      fc.property(frac, frac, (f, g) => {
        const s = add(f, g);
        expect(inLowestTerms(s)).toBe(true);
        expect(same(s, { n: f.n * g.d + g.n * f.d, d: f.d * g.d })).toBe(true);
        expect(same(add(g, f), s)).toBe(true);
      }),
    );
  });

  it("never gives the mediant for two fractions greater than 0", () => {
    fc.assert(
      fc.property(positive, positive, (f, g) => {
        expect(compare(mediant(f, g), add(f, g))).toBe("less");
      }),
    );
  });
});

describe("the area model", () => {
  it("shades a × c of the b × d cells, which is the product", () => {
    fc.assert(
      fc.property(
        fc
          .integer({ min: 1, max: 6 })
          .chain((b) => fc.tuple(fc.integer({ min: 0, max: b }), fc.constant(b))),
        fc
          .integer({ min: 1, max: 6 })
          .chain((d) => fc.tuple(fc.integer({ min: 0, max: d }), fc.constant(d))),
        ([a, b], [c, d]) => {
          const first = { n: a, d: b };
          const second = { n: c, d };
          const { cells, both, total } = grid(first, second);
          expect(cells).toHaveLength(b * d);
          expect(total).toBe(b * d);
          expect(both).toBe(a * c);
          expect(same(multiply(first, second), { n: both, d: total })).toBe(true);
          expect(cells.filter((x) => x.shaded)).toHaveLength(b * c);
          expect(cells.filter((x) => x.taken)).toHaveLength(a * d);
        },
      ),
    );
  });

  it("multiplies in either order, and by 1 changes nothing", () => {
    fc.assert(
      fc.property(frac, frac, (f, g) => {
        expect(multiply(f, g)).toEqual(multiply(g, f));
        expect(same(multiply(f, { n: 1, d: 1 }), f)).toBe(true);
      }),
    );
  });
});
