/**
 * The rules behind the Foundations 3 visualisations. Each tool shows a
 * theorem in action, so the code under it must obey it for every input, not
 * just the ones on screen.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  CONDITIONALS,
  converseFails,
  correlation,
  DAYS,
  daysCorrelation,
  DILEMMAS,
  fallThrough,
  sortCase,
} from "@/lib/viz/fallacies";
import {
  cutSquares,
  digitSplit,
  euclidSteps,
  factorPairs,
  factors,
  firstCrossedBy,
  FUTURES,
  hcf,
  isPrime,
  lcm,
  place,
  primePowers,
  shape,
  sieve,
  smallestFactor,
  survivors,
  times,
  treeRows,
} from "@/lib/viz/numbers";

const n = fc.integer({ min: 1, max: 2000 });
const plain = (m: number) => Array.from({ length: m }, (_, i) => i + 1).filter((d) => m % d === 0);

describe("factors and their pairs", () => {
  it("lists exactly the numbers that divide n, in order", () => {
    fc.assert(
      fc.property(n, (m) => {
        expect(factors(m)).toEqual(plain(m));
      }),
    );
  });

  it("pairs every factor with its partner, and a square's root with itself", () => {
    fc.assert(
      fc.property(n, (m) => {
        const pairs = factorPairs(m);
        for (const [d, k] of pairs) {
          expect(d * k).toBe(m);
          expect(d).toBeLessThanOrEqual(k);
        }
        const count = pairs.reduce((s, [d, k]) => s + (d === k ? 1 : 2), 0);
        expect(count).toBe(factors(m).length);
        expect(factors(m).length % 2 === 1).toBe(Number.isInteger(Math.sqrt(m)));
      }),
    );
  });

  it("calls the chair numbers what the lesson calls them", () => {
    expect(factorPairs(12)).toEqual([
      [1, 12],
      [2, 6],
      [3, 4],
    ]);
    expect(shape(13)).toBe("prime");
    expect(shape(36)).toBe("square");
    expect(shape(12)).toBe("composite");
    expect(factors(36)).toHaveLength(9);
  });
});

describe("the digit splitter", () => {
  it("splits every three-digit number into a multiple of 9 and its digit sum", () => {
    const digit = fc.integer({ min: 0, max: 9 });
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 9 }), digit, digit, (a, b, c) => {
        const s = digitSplit(a, b, c);
        expect(s.n).toBe(Number(`${a}${b}${c}`));
        expect(s.multiple + s.digitSum).toBe(s.n);
        expect(s.multiple % 9).toBe(0);
        for (const d of [9, 3]) expect(s.n % d === 0).toBe(s.digitSum % d === 0);
      }),
    );
  });

  it("gives the lesson's example", () => {
    expect(digitSplit(7, 5, 6)).toEqual({ n: 756, inner: 82, multiple: 738, digitSum: 18 });
  });
});

describe("the sieve", () => {
  it("leaves exactly the 25 primes up to 100 after crossing out 2, 3, 5 and 7", () => {
    const done = sieve(100, 4);
    const standing = done.flatMap((s, i) => (s === "prime" ? [i + 1] : []));
    expect(standing).toHaveLength(25);
    for (let m = 1; m <= 100; m++) expect(standing.includes(m)).toBe(isPrime(m));
    expect(done[0]).toBe("one");
  });

  it("never crosses out a prime, at any step", () => {
    for (let steps = 0; steps <= 4; steps++)
      sieve(100, steps).forEach((s, i) => {
        if (isPrime(i + 1)) expect(s).not.toBe("crossed");
      });
  });

  it("crosses out first, for each prime, its square", () => {
    for (const p of [2, 3, 5, 7]) expect(firstCrossedBy(p, 100)[0]).toBe(p * p);
  });

  it("finds a prime as the smallest factor above 1", () => {
    fc.assert(
      fc.property(fc.integer({ min: 2, max: 5000 }), (m) => {
        const p = smallestFactor(m);
        expect(m % p).toBe(0);
        expect(isPrime(p)).toBe(true);
        if (!isPrime(m)) expect(p * p).toBeLessThanOrEqual(m);
      }),
    );
  });
});

describe("the factor tree", () => {
  const product = (row: number[]) => row.reduce((s, x) => s * x, 1);
  const sorted = (row: number[]) => [...row].sort((a, b) => a - b);

  it("keeps every row's product, ends in primes, and ends the same both ways", () => {
    fc.assert(
      fc.property(fc.integer({ min: 2, max: 5000 }), (m) => {
        const bySmallest = treeRows(m, "smallest");
        const byMiddle = treeRows(m, "middle");
        for (const rows of [bySmallest, byMiddle]) {
          for (const row of rows) expect(product(row)).toBe(m);
          expect(rows[rows.length - 1].every(isPrime)).toBe(true);
        }
        expect(sorted(bySmallest[bySmallest.length - 1])).toEqual(
          sorted(byMiddle[byMiddle.length - 1]),
        );
        const powers = primePowers(m);
        expect(powers.reduce((s, [p, e]) => s * p ** e, 1)).toBe(m);
      }),
    );
  });

  it("splits the lesson's numbers as the lesson does", () => {
    expect(treeRows(60, "middle")[1]).toEqual([6, 10]);
    expect(treeRows(60, "smallest")).toEqual([[60], [2, 30], [2, 2, 15], [2, 2, 3, 5]]);
    expect(primePowers(360)).toEqual([
      [2, 3],
      [3, 2],
      [5, 1],
    ]);
  });
});

describe("the highest common factor and lowest common multiple", () => {
  it("agree with listing, and multiply to the product", () => {
    fc.assert(
      fc.property(n, n, (a, b) => {
        const common = factors(a).filter((d) => b % d === 0);
        expect(hcf(a, b)).toBe(Math.max(...common));
        for (const d of common) expect(hcf(a, b) % d).toBe(0);
        expect(hcf(a, b) * lcm(a, b)).toBe(a * b);
        expect(lcm(a, b) % a).toBe(0);
        expect(lcm(a, b) % b).toBe(0);
      }),
    );
  });

  it("gives the lesson's answers", () => {
    expect(hcf(24, 36)).toBe(12);
    expect(lcm(6, 8)).toBe(24);
    expect(times(24, 48)).toEqual([24, 48]);
    expect(hcf(1071, 462)).toBe(21);
  });
});

describe("Euclid's algorithm and its squares", () => {
  it("writes each line as a division with remainder, ending at the hcf", () => {
    fc.assert(
      fc.property(n, n, (a, b) => {
        const steps = euclidSteps(Math.max(a, b), Math.min(a, b));
        for (const s of steps) {
          expect(s.a).toBe(s.q * s.b + s.r);
          expect(s.r).toBeLessThan(s.b);
        }
        expect(steps[steps.length - 1].r).toBe(0);
        expect(steps[steps.length - 1].b).toBe(hcf(a, b));
      }),
    );
  });

  it("cuts squares that fill the rectangle, one round per line, the last of side hcf", () => {
    const side = fc.integer({ min: 1, max: 60 });
    fc.assert(
      fc.property(side, side, (x, y) => {
        const [a, b] = [Math.max(x, y), Math.min(x, y)];
        const rounds = cutSquares(a, b);
        const steps = euclidSteps(a, b);
        expect(rounds).toHaveLength(steps.length);
        rounds.forEach((r, k) => {
          expect(r.side).toBe(steps[k].b);
          expect(r.squares).toHaveLength(steps[k].q);
        });
        const area = rounds.reduce((s, r) => s + r.squares.length * r.side ** 2, 0);
        expect(area).toBe(a * b);
        expect(rounds[rounds.length - 1].side).toBe(hcf(a, b));
        for (const r of rounds)
          for (const s of r.squares) {
            expect(s.x + s.w).toBeLessThanOrEqual(a);
            expect(s.y + s.h).toBeLessThanOrEqual(b);
          }
      }),
    );
  });
});

describe("the slope walker", () => {
  it("keeps the lesson's counts at each link", () => {
    expect([0, 1, 2, 3, 4].map((k) => survivors(k, 3))).toEqual([256, 192, 144, 108, 81]);
    expect([0, 1, 2, 3, 4].map((k) => survivors(k, 2))).toEqual([256, 128, 64, 32, 16]);
  });

  it("places every future in its own cell of the 16 by 16 grid", () => {
    const cells = new Set(
      Array.from({ length: FUTURES }, (_, f) => {
        const { col, row } = place(f);
        expect(col).toBeGreaterThanOrEqual(0);
        expect(row).toBeLessThan(16);
        return `${col},${row}`;
      }),
    );
    expect(cells.size).toBe(FUTURES);
  });
});

describe("the converse finder", () => {
  it("finds every conditional true, and its converse failing where the lesson says", () => {
    for (const c of CONDITIONALS)
      for (let m = 1; m <= 30; m++) expect(sortCase(c, m)).not.toBe("p-only");
    const fails = (key: string) =>
      converseFails(
        CONDITIONALS.find((c) => c.key === key)!,
        30,
      );
    expect(fails("six")).toEqual([3, 9, 15, 21, 27]);
    expect(fails("ends")).toEqual([5, 15, 25]);
    expect(fails("ten")).toEqual([]);
  });
});

describe("the dilemma tester", () => {
  it("finds the lesson's third options, and none for even or odd", () => {
    const missed = (key: string) =>
      fallThrough(
        DILEMMAS.find((d) => d.key === key)!,
        30,
      );
    expect(missed("parity")).toEqual([]);
    expect(missed("prime")).toEqual([0, 1]);
    expect(missed("three")).toEqual([2, 5, 8, 11, 14, 17, 20, 23, 26, 29]);
    expect(missed("square")[0]).toBe(3);
  });
});

describe("the hidden cause", () => {
  it("shows a strong pattern overall and none within each kind of weather", () => {
    expect(daysCorrelation(DAYS)).toBeGreaterThan(0.8);
    expect(Math.abs(daysCorrelation(DAYS.filter((d) => d.hot)))).toBeLessThan(0.05);
    expect(Math.abs(daysCorrelation(DAYS.filter((d) => !d.hot)))).toBeLessThan(0.05);
    expect(DAYS.filter((d) => d.hot)).toHaveLength(6);
  });

  it("measures a perfect rise as 1 and a flat line as 0", () => {
    expect(correlation([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
    expect(correlation([1, 2, 3], [5, 5, 5])).toBe(0);
  });
});
