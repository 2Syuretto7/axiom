/**
 * The rules behind the Foundations 1 visualisations. Each tool shows a
 * theorem in action, so the code under it must obey that theorem for every
 * input, not just the ones on screen: bundling never changes how many,
 * dealing leaves less than a round, the claims fail exactly where the lesson
 * says, and the definition tester calls each draft's faults correctly.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { CLAIMS, firstCounterexample, isPrime, sumOfThreeSquares } from "@/lib/viz/claims";
import { CASES, DRAFTS, isEven, judge } from "@/lib/viz/definitions";
import {
  bundleAll,
  bundleOnce,
  digits,
  isNumeral,
  loose,
  placeName,
  placesFor,
  total,
  unbundleOnce,
} from "@/lib/viz/place-value";
import { canDeal, deal, dealAll, left, start } from "@/lib/viz/sharing";

const base = fc.constantFrom(2, 5, 10);

describe("bundling", () => {
  it("has enough places for every number up to the limit", () => {
    expect(placesFor(10, 40)).toBe(2);
    expect(placesFor(5, 40)).toBe(3);
    expect(placesFor(2, 40)).toBe(6);
    fc.assert(
      fc.property(base, fc.integer({ min: 1, max: 500 }), (b, max) => {
        const n = placesFor(b, max);
        expect(b ** n).toBeGreaterThan(max);
        expect(b ** (n - 1)).toBeLessThanOrEqual(max);
      }),
    );
  });

  it("never changes how many things there are, whatever is bundled or opened", () => {
    fc.assert(
      fc.property(
        base,
        fc.integer({ min: 0, max: 200 }),
        fc.array(fc.boolean(), { maxLength: 40 }),
        (b, n, moves) => {
          let p = loose(b, n, 200);
          for (const bundle of moves) {
            p = (bundle ? bundleOnce(p) : unbundleOnce(p)) ?? p;
            expect(total(p)).toBe(n);
            expect(p.counts.every((c) => c >= 0)).toBe(true);
          }
        },
      ),
    );
  });

  it("ends, fully bundled, at the numeral for the number in that base", () => {
    fc.assert(
      fc.property(base, fc.integer({ min: 0, max: 200 }), (b, n) => {
        const p = bundleAll(loose(b, n, 200));
        expect(isNumeral(p)).toBe(true);
        expect(bundleOnce(p)).toBeNull();
        expect(digits(p)).toBe(n.toString(b));
      }),
    );
  });

  it("gets back to the same numeral after opening a bundle", () => {
    fc.assert(
      fc.property(base, fc.integer({ min: 0, max: 200 }), (b, n) => {
        const p = bundleAll(loose(b, n, 200));
        const opened = unbundleOnce(p);
        if (n < b) expect(opened).toBeNull();
        else {
          expect(isNumeral(opened!)).toBe(false);
          expect(digits(bundleAll(opened!))).toBe(digits(p));
        }
      }),
    );
  });

  it("names the places in words", () => {
    expect(placeName(10, 1)).toBe("tens");
    expect(placeName(5, 2)).toBe("twenty-fives");
    expect(placeName(2, 3)).toBe("eights");
  });
});

describe("sharing in rounds", () => {
  const sizes = fc.tuple(fc.integer({ min: 0, max: 60 }), fc.integer({ min: 1, max: 12 }));

  it("deals until less than a round is left, as the division theorem says", () => {
    fc.assert(
      fc.property(sizes, ([things, groups]) => {
        const done = dealAll(start(things, groups));
        expect(left(done)).toBeLessThan(groups);
        expect(left(done)).toBeGreaterThanOrEqual(0);
        expect(groups * done.rounds + left(done)).toBe(things);
        expect(canDeal(done)).toBe(false);
      }),
    );
  });

  it("reaches the same place one round at a time", () => {
    fc.assert(
      fc.property(sizes, ([things, groups]) => {
        let s = start(things, groups);
        while (canDeal(s)) s = deal(s);
        expect(s).toEqual(dealAll(start(things, groups)));
        expect(deal(s)).toEqual(s);
      }),
    );
  });

  it("gives the lesson's example: 17 among 5 is 3 each, 2 left", () => {
    const s = dealAll(start(17, 5));
    expect(s.rounds).toBe(3);
    expect(left(s)).toBe(2);
  });
});

describe("the counterexample hunter's claims", () => {
  it("knows the primes", () => {
    const primes = Array.from({ length: 100 }, (_, n) => n).filter(isPrime);
    expect(primes).toEqual([
      2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89,
      97,
    ]);
  });

  it("fail exactly where the lesson says", () => {
    const first = Object.fromEntries(CLAIMS.map((c) => [c.id, firstCounterexample(c)]));
    expect(first).toEqual({
      "odd-prime": 9,
      euler: 40,
      "three-squares": 7,
      "n-squared-plus-n": null,
    });
    const euler = CLAIMS.find((c) => c.id === "euler")!;
    expect(euler.show(40)).toBe("1681 = 41 × 41");
    expect(euler.show(39)).toBe("1601 is prime");
  });

  it("finds sums of three squares exactly where Legendre's theorem allows them", () => {
    // A number is a sum of three squares unless it is 4^a × (8b + 7).
    const excluded = (n: number) => {
      let m = n;
      while (m > 0 && m % 4 === 0) m /= 4;
      return m % 8 === 7;
    };
    for (let n = 0; n <= 2000; n++) expect(sumOfThreeSquares(n), String(n)).toBe(!excluded(n));
  });
});

describe("the definition tester", () => {
  const ids = (cases: { id: string }[]) => cases.map((c) => c.id);
  const verdicts = Object.fromEntries(
    DRAFTS.map((d) => {
      const j = judge(d, CASES);
      return [d.id, { tooBroad: ids(j.tooBroad), tooNarrow: ids(j.tooNarrow) }];
    }),
  );

  it("calls each draft's faults as the lesson does", () => {
    expect(verdicts).toEqual({
      "last-digit": { tooBroad: ["7-base-5"], tooNarrow: [] },
      halves: { tooBroad: ["7", "15", "7-base-5"], tooNarrow: [] },
      "two-k": { tooBroad: [], tooNarrow: [] },
      fours: { tooBroad: [], tooNarrow: ["2", "10"] },
      list: { tooBroad: [], tooNarrow: ["0", "10"] },
    });
  });

  it("agrees with the exact definition on every number, however it is written", () => {
    const exact = DRAFTS.find((d) => d.id === "two-k")!;
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 10_000 }), fc.constantFrom(2, 5, 10), (n, b) => {
        const c = { id: "n", label: String(n), n, numeral: n.toString(b) };
        expect(exact.says(c)).toBe(isEven(c));
      }),
    );
  });
});
