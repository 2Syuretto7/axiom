/**
 * The rules behind the Foundations 8 figures: parities worked out in
 * letters, the boundary of a claim proved by contrapositive, Euclid's
 * construction, remainders case by case, claims run until they break,
 * equations and their solutions, boxes filled evenly, and a chain of
 * dominoes. Each figure shows a fact about proof, so the code under it must
 * agree with brute force everywhere, not just on the screen.
 */
import { describe, expect, it } from "vitest";
import {
  CHAIN,
  EQUATIONS,
  EUCLID_PRIMES,
  EXPRESSIONS,
  RUN_CLAIMS,
  SEARCH,
  boundCheck,
  caseRows,
  chainReach,
  euclid,
  fillEvenly,
  forcedFullest,
  isPrime,
  parityProof,
  parityValues,
  primeFactors,
  remaindersLeft,
  runClaim,
  type Operation,
  type Parity,
} from "@/lib/viz/proof";
import {
  SEARCH_SETS,
  SEQUENCES,
  SPLIT_NUMBERS,
  horseGroups,
  leaves,
  search,
  split,
  splitCount,
  type SequenceKey,
} from "@/lib/viz/induction";
import { VENN, linePoint, regionAt, regionPoint, separatingTerm } from "@/lib/viz/venn";
import { REGIONS } from "@/lib/assess/logic/categorical";

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const parities: Parity[] = ["odd", "even"];
const ops: Operation[] = ["sum", "product"];

describe("odd and even, in letters", () => {
  it("gives the parity every pair of the chosen kinds has", () => {
    for (const op of ops)
      for (const p of parities)
        for (const q of parities) {
          const proof = parityProof(op, p, q, false);
          for (const a of range(0, 12))
            for (const b of range(0, 12)) {
              const { m, n } = parityValues(p, q, a, b, false);
              const v = op === "sum" ? m + n : m * n;
              expect(v % 2 === 0 ? "even" : "odd", `${op} ${m} ${n}`).toBe(proof.result);
            }
        }
  });

  it("ends its working in 2(...) or 2(...) + 1, as the result says", () => {
    for (const op of ops)
      for (const p of parities)
        for (const q of parities) {
          const proof = parityProof(op, p, q, false);
          const last = proof.working.at(-1)!;
          expect(last.startsWith("2(")).toBe(true);
          expect(last.endsWith(" + 1")).toBe(proof.result === "odd");
        }
  });

  it("with one letter for both, ties the second number to the first", () => {
    for (const p of parities)
      for (const q of parities) {
        const proof = parityProof("sum", p, q, true);
        for (const a of range(0, 12)) {
          const { m, n } = parityValues(p, q, a, 99, true);
          const tie = proof.tie!;
          const expected = tie === "n = m" ? m : tie === "n = m − 1" ? m - 1 : m + 1;
          expect(n).toBe(expected);
        }
      }
  });
});

describe("where a big sum forces a big part", () => {
  it("holds exactly when no pair of small parts reaches the bound", () => {
    for (const t of range(2, 8))
      for (const s of range(1, 16)) {
        const brute = range(0, 30).every((a) =>
          range(0, 30).every((b) => a + b < s || a >= t || b >= t),
        );
        expect(boundCheck(t, s).holds, `t = ${t}, s = ${s}`).toBe(brute);
        expect(boundCheck(t, s).holds).toBe(s > 2 * t - 2);
      }
  });

  it("names only real counterexamples", () => {
    for (const [a, b] of boundCheck(5, 6).counterexamples) {
      expect(a).toBeLessThan(5);
      expect(b).toBeLessThan(5);
      expect(a + b).toBeGreaterThanOrEqual(6);
    }
  });
});

describe("Euclid's construction", () => {
  const lists = range(1, 2 ** EUCLID_PRIMES.length - 1).map((mask) =>
    EUCLID_PRIMES.filter((_, i) => mask & (1 << i)),
  );

  it("always finds a prime missing from the list, for every list", () => {
    for (const list of lists) {
      const e = euclid(list);
      expect(e.factors.reduce((x, y) => x * y, 1)).toBe(e.n);
      expect(e.factors.every(isPrime)).toBe(true);
      expect(e.fresh).toBe(true);
      for (const p of list) expect(e.n % p).toBe(1);
    }
  });

  it("gives 30031 = 59 × 509 for the first six primes, as the lesson says", () => {
    expect(euclid(EUCLID_PRIMES)).toMatchObject({ n: 30031, factors: [59, 509], prime: false });
    expect(euclid([2, 3, 5])).toMatchObject({ n: 31, prime: true });
  });

  it("factorises into primes whose product is the number", () => {
    for (const n of range(2, 500)) {
      const f = primeFactors(n);
      expect(f.reduce((x, y) => x * y, 1)).toBe(n);
      expect(f.every(isPrime)).toBe(true);
    }
  });
});

describe("cases by remainder", () => {
  it("gives each case the remainder every number in it leaves", () => {
    for (const e of EXPRESSIONS)
      for (const m of range(2, 6))
        for (const row of caseRows(e, m))
          for (const k of range(0, 20)) expect(e.at(m * k + row.r) % m).toBe(row.left);
  });

  it("agrees with the lesson: squares leave 0 or 1 on division by 3, and n² + 1 never 0", () => {
    const square = EXPRESSIONS.find((e) => e.key === "square")!;
    const plusOne = EXPRESSIONS.find((e) => e.key === "square-plus-one")!;
    const cubeMinus = EXPRESSIONS.find((e) => e.key === "cube-minus-n")!;
    expect(remaindersLeft(square, 3)).toEqual([0, 1]);
    expect(remaindersLeft(plusOne, 3)).toEqual([1, 2]);
    expect(remaindersLeft(cubeMinus, 6)).toEqual([0]);
  });
});

describe("running a claim until it breaks", () => {
  it("breaks where the lesson says, and not before", () => {
    const at = Object.fromEntries(RUN_CLAIMS.map((c) => [c.key, runClaim(c)]));
    expect(at.euler.results[at.euler.firstFailure].n).toBe(40);
    expect(at.fermat.results[at.fermat.firstFailure].n).toBe(5);
    expect(at.fermat.results[5].factors).toEqual([641, 6700417]);
    expect(at.mersenne.results[at.mersenne.firstFailure].n).toBe(11);
    expect(at.mersenne.results[at.mersenne.firstFailure].factors).toEqual([23, 89]);
    for (const c of RUN_CLAIMS) {
      const r = at[c.key];
      expect(r.results.slice(0, r.firstFailure).every((x) => x.prime)).toBe(true);
    }
  });
});

describe("how many solutions", () => {
  it("states a count that the search over a wide window agrees with", () => {
    const wide = range(-1000, 1000);
    for (const eq of EQUATIONS) {
      const found = wide.filter(eq.holds).length;
      const count =
        found === 0 ? "none" : found === 1 ? "one" : found === 2 ? "two" : "infinitely many";
      expect(count, eq.label).toBe(eq.count);
    }
  });

  it("shows all four answers, and finds each solution inside the window it shows", () => {
    expect(new Set(EQUATIONS.map((e) => e.count)).size).toBe(4);
    for (const eq of EQUATIONS.filter((e) => e.count === "one" || e.count === "two")) {
      const inWindow = SEARCH.filter(eq.holds).length;
      expect(inWindow, eq.label).toBe(eq.count === "one" ? 1 : 2);
    }
  });
});

describe("the pigeonhole principle", () => {
  it("fills evenly, so the fullest box holds exactly N / k rounded up", () => {
    for (const k of range(2, 6))
      for (const n of range(0, 3 * k)) {
        const boxes = fillEvenly(k, n);
        expect(boxes.reduce((x, y) => x + y, 0)).toBe(n);
        expect(Math.max(...boxes) - Math.min(...boxes)).toBeLessThanOrEqual(1);
        expect(Math.max(...boxes)).toBe(forcedFullest(k, n));
      }
  });

  it("forces two into a box exactly when there are more objects than boxes", () => {
    for (const k of range(2, 6))
      for (const n of range(1, 3 * k)) expect(forcedFullest(k, n) >= 2).toBe(n > k);
  });
});

describe("induction as a chain", () => {
  it("reaches exactly the numbers the steps land on from the base", () => {
    for (const b of range(0, 5))
      for (const s of range(1, 4)) {
        const reached = new Set<number>();
        for (let n = b; n <= 20; n += s) reached.add(n);
        expect(chainReach(b, s, true)).toEqual([...reached]);
      }
  });

  it("reaches every number from a base of 0 and a step of 1, and nothing without a base", () => {
    expect(chainReach(0, 1, true)).toEqual(CHAIN);
    for (const b of range(0, 5))
      for (const s of range(1, 4)) expect(chainReach(b, s, false)).toEqual([]);
  });
});

describe("sequences built from recursive definitions", () => {
  const product = (n: number) => range(1, n).reduce((a, b) => a * b, 1);
  const fib = (n: number): number => (n <= 2 ? 1 : fib(n - 1) + fib(n - 2));
  const closed: Record<SequenceKey, (n: number) => number> = {
    factorial: product,
    power: (n) => 2 ** n,
    sum: (n) => (n * (n + 1)) / 2,
    fibonacci: fib,
  };

  it("agrees with the closed forms row by row, and each row's working gives its value", () => {
    for (const s of SEQUENCES) {
      const rows = s.rows(12);
      expect(rows).toHaveLength(12);
      rows.forEach((r, i) => {
        expect(r.n).toBe(s.first + i);
        expect(r.value, `${s.key} ${r.n}`).toBe(closed[s.key](r.n));
        const m = /^(\d+) ([×+]) (\d+)$/.exec(r.from);
        if (m) {
          const [a, b] = [Number(m[1]), Number(m[3])];
          expect(m[2] === "×" ? a * b : a + b).toBe(r.value);
        } else expect(r.from).toMatch(/base/);
      });
    }
  });
});

describe("splitting into primes", () => {
  it("ends in primes whose product is the number, after one split fewer than there are primes", () => {
    for (const n of range(2, 3000)) {
      const s = split(n);
      const ps = leaves(s);
      expect(ps.reduce((a, b) => a * b, 1)).toBe(n);
      expect(ps.every(isPrime)).toBe(true);
      expect(splitCount(s)).toBe(ps.length - 1);
    }
  });

  it("only offers numbers from 2 up", () => {
    expect(SPLIT_NUMBERS.every((n) => n >= 2)).toBe(true);
  });
});

describe("looking for a least member", () => {
  it("finds the least member of each set of whole numbers by brute force", () => {
    for (const set of SEARCH_SETS) {
      const r = search(set);
      if (set.kind !== "whole") {
        expect(r.verdict).toBe(set.kind === "integers" ? "unbounded" : "no-least");
        continue;
      }
      const brute = range(0, 1000).find((n) => set.has!(n));
      if (brute === undefined) expect(r.verdict).toBe("empty");
      else {
        expect(r.verdict).toBe("found");
        if (r.verdict === "found") expect(r.least).toBe(brute);
      }
    }
  });
});

describe("the horse step", () => {
  it("shares every horse but the first and the last, so none at all for a group of two", () => {
    for (const size of range(2, 8)) {
      const { first, second, shared } = horseGroups(size);
      expect(first).toHaveLength(size - 1);
      expect(second).toHaveLength(size - 1);
      expect(shared).toHaveLength(size - 2);
    }
  });
});

describe("the Venn diagram's geometry", () => {
  it("puts each region's point inside that region", () => {
    for (const r of REGIONS) {
      const [x, y] = regionPoint(r);
      expect(regionAt(x, y), `region ${r}`).toBe(r);
    }
  });

  it("puts each line's point on the circle between the two regions, beside both", () => {
    for (const a of REGIONS)
      for (const b of REGIONS) {
        const diff = a ^ b;
        if (a >= b || ![1, 2, 4].includes(diff)) continue;
        const t = separatingTerm(a, b);
        const [x, y] = linePoint(a, b);
        const [cx, cy] = VENN.centres[t];
        expect(Math.abs(Math.hypot(x - cx, y - cy) - VENN.r)).toBeLessThan(0.01);
        // Just inside and just outside the circle are the two regions.
        const k = 1.5 / VENN.r;
        const sides = [
          regionAt(x + (x - cx) * k, y + (y - cy) * k),
          regionAt(x - (x - cx) * k, y - (y - cy) * k),
        ];
        expect(sides.sort()).toEqual([a, b].sort());
      }
  });
});
