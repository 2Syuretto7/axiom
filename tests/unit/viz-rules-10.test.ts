/**
 * The rules behind Foundations 10's figures, checked against brute force: a
 * set of pairs as a function, ranges, shared outputs, the targets an
 * assignment hits, shuffles of the remainders, composing in both orders,
 * turning arrows round, and images and preimages; then the divisor grid,
 * the diagonal listings of pairs and fractions, the diagonal sequence of a
 * list of sequences, and the diagonal decimal.
 */
import { describe, expect, it } from "vitest";
import {
  ARROW_SETS,
  COLLISION_DOMAINS,
  COLLISION_RULES,
  COMPOSE_INPUTS,
  IMAGE_CODOMAIN,
  IMAGE_DOMAIN,
  PAIR_INPUTS,
  PAIR_OUTPUTS,
  PAIR_PRESETS,
  RANGE_DOMAINS,
  RANGE_RULES,
  RANGE_STRIP,
  STEPS,
  TARGETS,
  agreements,
  checkPairs,
  checkShuffle,
  collisions,
  gcd,
  hits,
  imageOf,
  listed,
  missed,
  preimageOf,
  preimagesOf,
  rangeOf,
  refit,
  reversible,
  roster,
  shuffle,
  square,
  turnedRound,
} from "@/lib/viz/functions";
import {
  DECIMAL_LISTS,
  DIGITS,
  GRID,
  LISTABLE,
  MAX_THREES,
  MAX_TWOS,
  PLACES,
  SEQUENCE_LISTS,
  cellOf,
  diagonalDecimal,
  diagonalFractions,
  diagonalOf,
  diagonalPairs,
  digitsOf,
  divisorGrid,
  divisorsByTrial,
  gcd as gcdOf,
  isPrime,
  pairPosition,
  range,
  withDiagonalFirst,
  yDigit,
  type SequenceList,
} from "@/lib/viz/size";

/** Every subset of a list, as lists in the list's order. */
const subsets = <T>(xs: readonly T[]): T[][] =>
  Array.from({ length: 2 ** xs.length }, (_, mask) => xs.filter((_, i) => mask & (1 << i)));

/** Every way of sending m inputs to n targets, as lists of target numbers. */
const assignments = (m: number, n: number): number[][] =>
  m === 0
    ? [[]]
    : assignments(m - 1, n).flatMap((a) => Array.from({ length: n }, (_, t) => [...a, t]));

const sorted = (xs: Iterable<number>) => [...xs].sort((a, b) => a - b);

describe("checking a set of pairs", () => {
  const cells = PAIR_INPUTS.length * PAIR_OUTPUTS.length;
  const grids = Array.from({ length: 2 ** cells }, (_, mask) =>
    PAIR_INPUTS.map((_, i) =>
      PAIR_OUTPUTS.map((_, j) => Boolean(mask & (1 << (i * PAIR_OUTPUTS.length + j)))),
    ),
  );

  it("calls a grid a function exactly when every row has exactly one mark", () => {
    for (const grid of grids) {
      const oneEach = grid.every((row) => row.filter(Boolean).length === 1);
      expect(checkPairs(grid).verdict === "function").toBe(oneEach);
    }
  });

  it("names every input with no output, and every input with two or more", () => {
    for (const grid of grids) {
      const { missing, many, verdict } = checkPairs(grid);
      const counts = grid.map((row) => row.filter(Boolean).length);
      expect(missing).toEqual(PAIR_INPUTS.filter((_, i) => counts[i] === 0));
      expect(many).toEqual(PAIR_INPUTS.filter((_, i) => counts[i] >= 2));
      if (missing.length > 0) expect(verdict).toBe("missing");
      else if (many.length > 0) expect(verdict).toBe("many");
    }
  });

  it("finds that exactly 3^4 = 81 of the 4,096 grids are functions", () => {
    expect(grids.filter((g) => checkPairs(g).verdict === "function")).toHaveLength(81);
  });

  it("starts each preset as its name says", () => {
    const verdicts = Object.fromEntries(
      PAIR_PRESETS.map((p) => [p.key, checkPairs(p.grid).verdict]),
    );
    expect(verdicts).toEqual({
      function: "function",
      gap: "missing",
      two: "many",
      constant: "function",
    });
  });
});

describe("the range of a rule", () => {
  it("is every output, each once, in order, and nothing else", () => {
    for (const rule of RANGE_RULES) {
      for (const domain of RANGE_DOMAINS) {
        const range = rangeOf(rule, domain.members);
        expect(range).toEqual(sorted(new Set(domain.members.map(rule.f))));
        for (const y of range) expect(domain.members.some((x) => rule.f(x) === y)).toBe(true);
      }
    }
  });

  it("has at most as many members as the domain, and fits the strip drawn", () => {
    for (const rule of RANGE_RULES) {
      for (const domain of RANGE_DOMAINS) {
        const range = rangeOf(rule, domain.members);
        expect(range.length).toBeLessThanOrEqual(domain.members.length);
        for (const y of range) expect(RANGE_STRIP).toContain(y);
      }
    }
  });

  it("is smaller than the domain exactly when two inputs share an output", () => {
    for (const rule of RANGE_RULES) {
      for (const domain of RANGE_DOMAINS) {
        const xs = domain.members;
        const shared = xs.some((a, i) => xs.some((b, j) => i < j && rule.f(a) === rule.f(b)));
        expect(rangeOf(rule, xs).length < xs.length).toBe(shared);
      }
    }
  });
});

describe("inputs that share an output", () => {
  it("are grouped by output, each input in exactly one group", () => {
    for (const rule of COLLISION_RULES) {
      for (const domain of COLLISION_DOMAINS) {
        const groups = preimagesOf(rule, domain.members);
        expect(groups.flatMap((g) => g.inputs).sort((a, b) => a - b)).toEqual(domain.members);
        for (const g of groups) for (const x of g.inputs) expect(rule.f(x)).toBe(g.output);
      }
    }
  });

  it("show a rule injective on a domain exactly when no two inputs collide", () => {
    for (const rule of COLLISION_RULES) {
      for (const domain of COLLISION_DOMAINS) {
        const xs = domain.members;
        const injective = xs.every((a) => xs.every((b) => a === b || rule.f(a) !== rule.f(b)));
        expect(collisions(rule, xs).length === 0).toBe(injective);
      }
    }
  });

  it("show that x² is not injective on −3 to 3 but is on 0 to 3, and x³ is on both", () => {
    const rule = (key: string) => COLLISION_RULES.find((r) => r.key === key)!;
    const [all, positive] = COLLISION_DOMAINS.map((d) => d.members);
    expect(collisions(rule("square"), all).length).toBeGreaterThan(0);
    expect(collisions(rule("square"), positive)).toEqual([]);
    expect(collisions(rule("cube"), all)).toEqual([]);
  });
});

describe("the targets an assignment hits", () => {
  it("count the inputs sent to each target, and miss exactly the targets with none", () => {
    for (let m = 1; m <= 5; m++) {
      for (let n = 1; n <= 5; n++) {
        for (const a of assignments(m, n)) {
          const h = hits(a, n);
          expect(h.reduce((s, k) => s + k, 0)).toBe(m);
          expect(missed(a, n)).toEqual(TARGETS.slice(0, n).filter((_, t) => !a.includes(t)));
        }
      }
    }
  });

  it("are all hit for some assignment exactly when there are at least as many inputs as targets", () => {
    for (let m = 1; m <= 5; m++) {
      for (let n = 1; n <= 5; n++) {
        const onto = assignments(m, n).some((a) => missed(a, n).length === 0);
        expect(onto, `${m} into ${n}`).toBe(m >= n);
      }
    }
  });

  it("number the surjections as inclusion and exclusion says", () => {
    const choose = (n: number, k: number): number =>
      k === 0 ? 1 : (choose(n, k - 1) * (n - k + 1)) / k;
    for (let m = 1; m <= 5; m++) {
      for (let n = 1; n <= 5; n++) {
        const count = assignments(m, n).filter((a) => missed(a, n).length === 0).length;
        let formula = 0;
        for (let k = 0; k <= n; k++) formula += (-1) ** k * choose(n, k) * (n - k) ** m;
        expect(count).toBe(formula);
      }
    }
  });

  it("are kept where they still fit when the inputs or targets change", () => {
    for (let m = 1; m <= 5; m++) {
      for (let n = 1; n <= 5; n++) {
        for (const a of assignments(3, 3)) {
          const b = refit(a, m, n);
          expect(b).toHaveLength(m);
          b.forEach((t, i) => {
            expect(t).toBeGreaterThanOrEqual(0);
            expect(t).toBeLessThan(n);
            if (i < a.length && a[i] < n) expect(t).toBe(a[i]);
          });
        }
      }
    }
  });
});

describe("shuffling the remainders", () => {
  const cases = Array.from({ length: 11 }, (_, i) => i + 2).flatMap((n) =>
    Array.from({ length: n * n }, (_, k) => ({ n, a: Math.floor(k / n), b: k % n })),
  );

  it("sends x to the remainder of ax + b on division by n", () => {
    for (const { n, a, b } of cases) {
      shuffle(n, a, b).forEach((y, x) => {
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThan(n);
        expect(Math.abs((a * x + b - y) % n)).toBe(0);
      });
    }
  });

  it("is a bijection exactly when a and n have no common factor but 1", () => {
    for (const { n, a, b } of cases) {
      expect(checkShuffle(shuffle(n, a, b)).bijective, `${n} ${a} ${b}`).toBe(gcd(a, n) === 1);
    }
  });

  it("is never one of injective and surjective without the other, as the lesson says", () => {
    for (const { n, a, b } of cases) {
      const out = shuffle(n, a, b);
      const injective = new Set(out).size === n;
      const surjective = Array.from({ length: n }, (_, v) => v).every((v) => out.includes(v));
      expect(injective).toBe(surjective);
      const v = checkShuffle(out);
      expect(v.unreached.length === 0).toBe(surjective);
      expect(v.shared === null).toBe(injective);
    }
  });

  it("names the first two inputs that share an output, and the remainders never reached", () => {
    for (const { n, a, b } of cases) {
      const out = shuffle(n, a, b);
      const v = checkShuffle(out);
      if (v.shared) {
        const [i, j] = v.shared;
        expect(i).toBeLessThan(j);
        expect(out[i]).toBe(out[j]);
        for (let k = 0; k < j; k++) expect(out.indexOf(out[k])).toBe(k);
      }
      expect(v.unreached).toEqual(
        Array.from({ length: n }, (_, r) => r).filter((r) => !out.includes(r)),
      );
      expect(v.unreached.length).toBe(n - new Set(out).size);
    }
  });
});

describe("composing in both orders", () => {
  it("finds exactly the inputs where g ∘ f and f ∘ g agree", () => {
    for (const f of STEPS) {
      for (const g of STEPS) {
        const agree = agreements(f, g);
        for (const x of COMPOSE_INPUTS) expect(agree.includes(x)).toBe(g.f(f.f(x)) === f.f(g.f(x)));
      }
    }
  });

  it("agrees everywhere when a rule meets itself, and not everywhere for adding 1 and squaring", () => {
    for (const f of STEPS) expect(agreements(f, f)).toEqual(COMPOSE_INPUTS);
    const step = (key: string) => STEPS.find((s) => s.key === key)!;
    expect(agreements(step("add"), step("square"))).not.toEqual(COMPOSE_INPUTS);
    expect(agreements(step("add"), step("less"))).toEqual(COMPOSE_INPUTS);
  });
});

describe("turning arrows round", () => {
  it("sends each output back to exactly the inputs whose arrows reach it", () => {
    for (const s of ARROW_SETS) {
      for (const { output, back } of turnedRound(s)) {
        expect(back).toEqual(s.inputs.filter((_, i) => s.sends[i] === output));
      }
    }
  });

  it("gives a function back exactly when the function is a bijection", () => {
    for (const s of ARROW_SETS) {
      const injective = new Set(s.sends).size === s.sends.length;
      const surjective = s.outputs.every((o) => s.sends.includes(o));
      expect(reversible(s), s.key).toBe(injective && surjective);
    }
  });

  it("undoes a bijection: going there and back gives every input again", () => {
    for (const s of ARROW_SETS.filter(reversible)) {
      const back = new Map(turnedRound(s).map((r) => [r.output, r.back[0]]));
      s.inputs.forEach((x, i) => expect(back.get(s.sends[i])).toBe(x));
    }
  });

  it("has one set of each kind: a bijection, one that is not injective and one that is not surjective", () => {
    expect(ARROW_SETS.map((s) => reversible(s))).toEqual([true, false, false]);
  });
});

describe("images and preimages of x ↦ x²", () => {
  const domainSets = subsets(IMAGE_DOMAIN);
  const codomainSets = subsets(IMAGE_CODOMAIN);

  it("give exactly the outputs of the inputs chosen, and exactly the inputs whose outputs are chosen", () => {
    for (const S of domainSets) {
      expect(imageOf(S)).toEqual(sorted(new Set(S.map((x) => x * x))));
    }
    for (const T of codomainSets) {
      expect(preimageOf(T)).toEqual(IMAGE_DOMAIN.filter((x) => T.includes(x * x)));
    }
  });

  it("keep f(f⁻¹(T)) inside T, and S inside f⁻¹(f(S))", () => {
    for (const T of codomainSets) {
      for (const y of imageOf(preimageOf(T))) expect(T).toContain(y);
    }
    for (const S of domainSets) {
      const back = preimageOf(imageOf(S));
      for (const x of S) expect(back).toContain(x);
    }
  });

  it("respect union and intersection for preimages, and union for images", () => {
    const some = codomainSets.filter((_, i) => i % 37 === 0);
    for (const T of some) {
      for (const U of some) {
        const union = [...new Set([...T, ...U])];
        const both = T.filter((y) => U.includes(y));
        expect(preimageOf(union)).toEqual(sorted(new Set([...preimageOf(T), ...preimageOf(U)])));
        expect(preimageOf(both)).toEqual(preimageOf(T).filter((x) => preimageOf(U).includes(x)));
      }
    }
    for (const S of domainSets.filter((_, i) => i % 5 === 0)) {
      for (const R of domainSets.filter((_, i) => i % 7 === 0)) {
        expect(imageOf([...S, ...R])).toEqual(sorted(new Set([...imageOf(S), ...imageOf(R)])));
      }
    }
  });

  it("can lose an intersection under an image, as the lesson shows with {−1} and {1}", () => {
    expect(imageOf([-1].filter((x) => [1].includes(x)))).toEqual([]);
    expect(imageOf([-1]).filter((y) => imageOf([1]).includes(y))).toEqual([1]);
  });

  it("square every input into the codomain drawn", () => {
    for (const x of IMAGE_DOMAIN) expect(IMAGE_CODOMAIN).toContain(square(x));
  });
});

describe("printing sets and lists", () => {
  it("uses a true minus sign, the empty set sign and 'and' before the last", () => {
    expect(roster([-2, 0, 4])).toBe("{−2, 0, 4}");
    expect(roster([])).toBe("∅");
    expect(listed([])).toBe("none");
    expect(listed([3])).toBe("3");
    expect(listed([-1, 2, 5])).toBe("−1, 2 and 5");
  });
});

describe("the divisor grid", () => {
  it("holds every divisor of 2^a × 3^b exactly once, as trial division finds them", () => {
    for (let a = 0; a <= MAX_TWOS; a++) {
      for (let b = 0; b <= MAX_THREES; b++) {
        const n = 2 ** a * 3 ** b;
        const cells = divisorGrid(a, b).flat();
        expect(new Set(cells).size).toBe(cells.length);
        expect(sorted(cells)).toEqual(divisorsByTrial(n));
        expect(cells).toHaveLength((a + 1) * (b + 1));
      }
    }
  });

  it("puts each divisor in the row of its 2s and the column of its 3s", () => {
    divisorGrid(MAX_TWOS, MAX_THREES).forEach((row, i) =>
      row.forEach((d, j) => expect(cellOf(d)).toEqual([i, j])),
    );
  });

  it("finds by trial exactly the numbers that divide", () => {
    for (let n = 1; n <= 200; n++) {
      const found = divisorsByTrial(n);
      for (let d = 1; d <= n; d++) expect(found.includes(d)).toBe(n % d === 0);
    }
  });
});

describe("listing by diagonals", () => {
  it("lists every pair with a + b below 20 once, at the place the formula gives", () => {
    const list = diagonalPairs(210);
    const seen = new Set(list.map((l) => `${l.row},${l.col}`));
    expect(seen.size).toBe(210);
    for (const { row, col, position } of list) {
      expect(row + col).toBeLessThan(20);
      expect(pairPosition(row, col)).toBe(position);
    }
    list.forEach((l, i) => expect(l.position).toBe(i + 1));
  });

  it("goes diagonal by diagonal, each in order of a", () => {
    const list = diagonalPairs(100);
    for (let i = 1; i < list.length; i++) {
      const [p, q] = [list[i - 1], list[i]];
      const [s, t] = [p.row + p.col, q.row + q.col];
      expect(t === s ? q.row === p.row + 1 : t === s + 1 && q.row === 0).toBe(true);
    }
  });

  it("lists each positive rational once, in lowest terms, skipping the rest", () => {
    const list = diagonalFractions(500);
    const values = list.map((f) => f.row / f.col);
    expect(new Set(values).size).toBe(list.length);
    for (const f of list) expect(gcdOf(f.row, f.col)).toBe(1);
    for (let p = 1; p <= 12; p++) {
      for (let q = 1; q <= 12; q++) {
        const at = list.filter((f) => f.row * q === f.col * p);
        expect(at, `${p}/${q}`).toHaveLength(1);
      }
    }
  });

  it("starts the fractions as the lesson does, with 3/2 eighth and 2/5 thirteenth", () => {
    const list = diagonalFractions(13).map((f) => `${f.row}/${f.col}`);
    expect(list.slice(0, 9)).toEqual([
      "1/1",
      "1/2",
      "2/1",
      "1/3",
      "3/1",
      "1/4",
      "2/3",
      "3/2",
      "4/1",
    ]);
    expect(list[12]).toBe("2/5");
  });

  it("fits whole diagonals in the grid drawn", () => {
    expect(LISTABLE.pairs).toBe(21);
    expect(LISTABLE.fractions).toBe(17);
    for (const f of diagonalFractions(LISTABLE.fractions)) {
      expect(f.row).toBeLessThanOrEqual(GRID);
      expect(f.col).toBeLessThanOrEqual(GRID);
    }
    for (const pair of diagonalPairs(LISTABLE.pairs)) {
      expect(pair.row).toBeLessThan(GRID);
      expect(pair.col).toBeLessThan(GRID);
    }
  });
});

describe("the diagonal sequence", () => {
  const lists: SequenceList[] = [
    ...SEQUENCE_LISTS.map((l) => l.list),
    // Every list of eight sequences of eight digits, read from a number's bits, for a sample.
    ...Array.from(
      { length: 64 },
      (_, seed): SequenceList =>
        (n, k) =>
          ((seed * 2654435761 + n * 97 + k * 31) >>> (n + k)) & 1,
    ),
  ];

  it("differs from every sequence of the list at its own place", () => {
    for (const list of lists) {
      const d = diagonalOf(list);
      for (let n = 1; n <= 40; n++) {
        expect(d(n)).toBe(1 - list(n, n));
        expect(d(n)).not.toBe(list(n, n));
      }
    }
  });

  it("is new every time it is put at the top of the list", () => {
    for (const start of lists) {
      let list = start;
      for (let added = 1; added <= 6; added++) {
        const d = diagonalOf(list);
        const next = withDiagonalFirst(list);
        expect(digitsOf(next, 1)).toEqual(range(1, PLACES).map(d));
        for (let n = 1; n <= PLACES; n++) {
          expect(digitsOf(next, n + 1)).toEqual(digitsOf(list, n));
        }
        const fresh = diagonalOf(next);
        for (let n = 1; n <= PLACES + added; n++) expect(fresh(n)).not.toBe(next(n, n));
        list = next;
      }
    }
  });

  it("uses the rules the figure names", () => {
    const rule = (key: string) => SEQUENCE_LISTS.find((l) => l.key === key)!.list;
    expect(digitsOf(rule("divides"), 2)).toEqual([0, 1, 0, 1, 0, 1, 0, 1]);
    expect(digitsOf(rule("prime"), 1)).toEqual([1, 1, 0, 1, 0, 1, 0, 0]);
    expect(digitsOf(rule("odd"), 1)).toEqual([0, 1, 0, 1, 0, 1, 0, 1]);
    expect(range(1, 30).filter(isPrime)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  });
});

describe("the diagonal decimal", () => {
  it("takes 4 where the diagonal digit is 5 and 5 everywhere else", () => {
    for (let digit = 0; digit <= 9; digit++) expect(yDigit(digit)).toBe(digit === 5 ? 4 : 5);
  });

  it("differs from every listed decimal at its own place, and has no 0 or 9", () => {
    for (const list of DECIMAL_LISTS) {
      const y = diagonalDecimal(list.digits);
      expect(y).toHaveLength(DIGITS);
      y.forEach((digit, n) => {
        expect(digit).not.toBe(list.digits[n][n]);
        expect([4, 5]).toContain(digit);
      });
    }
    for (let seed = 0; seed < 1000; seed++) {
      const rows = range(0, DIGITS - 1).map((n) =>
        range(0, DIGITS - 1).map((k) => (seed * 7 + n * 13 + k * 3) % 10),
      );
      diagonalDecimal(rows).forEach((digit, n) => expect(digit).not.toBe(rows[n][n]));
    }
  });

  it("starts each listed number with its true digits", () => {
    const value = (name: string) => {
      const root = /^√(\d+) − (\d+)$/.exec(name);
      if (root) return Math.sqrt(Number(root[1])) - Number(root[2]);
      const [p, q] = name.split("/").map(Number);
      return p / q;
    };
    for (const list of DECIMAL_LISTS) {
      list.names.forEach((name, n) => {
        const digits = Math.floor(value(name) * 10 ** DIGITS + 1e-9)
          .toString()
          .padStart(DIGITS, "0");
        expect(list.digits[n].join(""), name).toBe(digits);
      });
    }
  });

  it("gives the numbers the figure shows for its first two lists", () => {
    expect(diagonalDecimal(DECIMAL_LISTS[0].digits).join("")).toBe("545455");
    expect(diagonalDecimal(DECIMAL_LISTS[1].digits).join("")).toBe("555545");
    expect(diagonalDecimal(DECIMAL_LISTS[2].digits).join("")).toBe("444444");
  });
});
