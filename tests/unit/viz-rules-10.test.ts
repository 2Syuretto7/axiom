/**
 * The rules behind Foundations 10's figures, checked against brute force: a
 * set of pairs as a function, ranges, shared outputs, the targets an
 * assignment hits, shuffles of the remainders, composing in both orders,
 * turning arrows round, and images and preimages.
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
