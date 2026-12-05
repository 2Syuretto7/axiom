/**
 * The rules behind the Foundations 6 mathematics figures. Each shows a fact
 * about order or size, so the code under it must obey that fact for every
 * input, not just the ones on screen.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  both,
  bounds,
  fixed,
  normalise,
  ordinary,
  over,
  roundingVerdict,
  roundTo,
  squeeze,
  times,
  trap,
  trim,
} from "@/lib/viz/order";

const small = fc.integer({ min: -30, max: 30 });
const pair = fc
  .tuple(small, small)
  .filter(([a, b]) => a !== b)
  .map(([a, b]): [number, number] => (a < b ? [a, b] : [b, a]));

describe("doing the same to both sides", () => {
  it("keeps the order when adding any number", () => {
    fc.assert(fc.property(pair, small, ([a, b], k) => both(a, b, "add", k).verdict === "kept"));
  });

  it("keeps it when multiplying by a positive number, and reverses it for a negative one", () => {
    fc.assert(
      fc.property(pair, small, ([a, b], k) => {
        const { verdict, after } = both(a, b, "multiply", k);
        if (k > 0) return verdict === "kept" && after === "<";
        if (k < 0) return verdict === "reversed" && after === ">";
        return verdict === "lost" && after === "=";
      }),
    );
  });
});

describe("rounding", () => {
  const units = fc.constantFrom(10, 100, 1000);
  const hundredths = fc.integer({ min: 1000, max: 9999 });

  it("moves a number by at most half the unit, to a multiple of the unit", () => {
    fc.assert(
      fc.property(hundredths, units, (h, unit) => {
        const r = roundTo(h, unit);
        return r % unit === 0 && Math.abs(h - r) <= unit / 2;
      }),
    );
  });

  it("rounds every number from the lower bound up to the upper bound, and nothing else, to the same value", () => {
    fc.assert(
      fc.property(hundredths, units, (h, unit) => {
        const r = roundTo(h, unit);
        const [lower, upper] = bounds(r, unit);
        return (
          lower <= h &&
          h < upper &&
          roundTo(lower, unit) === r &&
          roundTo(upper - 1, unit) === r &&
          roundTo(upper, unit) === r + unit &&
          roundTo(lower - 1, unit) === r - unit
        );
      }),
    );
  });

  it("calls a number halfway exactly when it is, and sends it up", () => {
    fc.assert(
      fc.property(hundredths, units, (h, unit) => {
        const halfway = h - (roundTo(h, unit) - unit / 2) === 0;
        return (
          (roundingVerdict(h, unit) === "halfway") === halfway && (!halfway || roundTo(h, unit) > h)
        );
      }),
    );
  });

  it("writes hundredths as decimals", () => {
    expect(fixed(2650, 1)).toBe("26.5");
    expect(fixed(2647, 2)).toBe("26.47");
    expect(fixed(3000, 0)).toBe("30");
    expect(trim(2645)).toBe("26.45");
    expect(trim(2650)).toBe("26.5");
    expect(trim(2500)).toBe("25");
    expect(trim(5)).toBe("0.05");
  });
});

describe("scientific notation", () => {
  const front = fc.double({ min: 1, max: 9.999, noNaN: true });
  const exponent = fc.integer({ min: -20, max: 20 });

  it("puts every positive number in the form a × 10^n with 1 ≤ a < 10, keeping its value", () => {
    fc.assert(
      fc.property(fc.double({ min: 1e-9, max: 1e9, noNaN: true }), exponent, (a, n) => {
        const x = normalise(a, n);
        const before = Math.log10(a) + n;
        const after = Math.log10(x.a) + x.n;
        return x.a >= 1 && x.a < 10 && Math.abs(before - after) < 1e-9;
      }),
    );
  });

  it("gives a product the exponent m + n or m + n + 1, and a quotient m - n or m - n - 1", () => {
    fc.assert(
      fc.property(front, exponent, front, exponent, (a, m, b, n) => {
        const p = times({ a, n: m }, { a: b, n });
        const q = over({ a, n: m }, { a: b, n });
        return (
          (p.n === m + n || p.n === m + n + 1) &&
          (q.n === m - n || q.n === m - n - 1) &&
          p.a >= 1 &&
          p.a < 10 &&
          q.a >= 1 &&
          q.a < 10
        );
      }),
    );
  });

  it("writes numbers out in full, grouping thousands", () => {
    expect(ordinary("3.844", 8)).toBe("384,400,000");
    expect(ordinary("1.496", 11)).toBe("149,600,000,000");
    expect(ordinary("8", -6)).toBe("0.000008");
    expect(ordinary("1", -10)).toBe("0.0000000001");
    expect(ordinary("1.7", 0)).toBe("1.7");
    expect(ordinary("8.849", 3)).toBe("8,849");
    expect(ordinary("1.2742", 7)).toBe("12,742,000");
  });
});

describe("trapping a square root", () => {
  const n = fc.integer({ min: 1, max: 99 });
  const k = fc.integer({ min: 0, max: 6 });
  const value = (s: string) => {
    const [whole, part = ""] = s.split(".");
    return { m: BigInt(whole + part), k: part.length };
  };

  it("puts the root between two numbers k places apart, the lower squared at most n and the upper squared above it", () => {
    fc.assert(
      fc.property(n, k, (x, places) => {
        const t = trap(x, places);
        const lo = value(t.lo);
        const hi = value(t.hi);
        const scale = BigInt(10) ** BigInt(2 * places);
        const target = BigInt(x) * scale;
        return (
          lo.k === places &&
          hi.m - lo.m === BigInt(1) &&
          lo.m * lo.m <= target &&
          hi.m * hi.m > target
        );
      }),
    );
  });

  it("lands exactly only on perfect squares, and never for 2, 3 or 5", () => {
    fc.assert(
      fc.property(n, k, (x, places) => {
        const perfect = Number.isInteger(Math.sqrt(x));
        return trap(x, places).exact === perfect;
      }),
    );
    for (const x of [2, 3, 5]) expect(squeeze(x, 6).every((t) => !t.exact)).toBe(true);
  });

  it("stops the squeeze at the first exact step", () => {
    expect(squeeze(9, 5)).toHaveLength(1);
    expect(squeeze(2, 3).map((t) => [t.lo, t.hi])).toEqual([
      ["1", "2"],
      ["1.4", "1.5"],
      ["1.41", "1.42"],
      ["1.414", "1.415"],
    ]);
    expect(trap(2, 2)).toMatchObject({ loSquared: "1.9881", hiSquared: "2.0164" });
  });
});
