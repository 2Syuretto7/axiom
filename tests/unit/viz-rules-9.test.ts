/**
 * The rules behind Foundations 9's figures, checked against brute force: a
 * set built by a rule, a subset check, the operations on two sets, Venn
 * shading, the subsets of a small set, pairs in a grid and the outsider
 * list.
 */
import { describe, expect, it } from "vitest";
import {
  BUILD_RULES,
  BUILD_TOPS,
  CLUB,
  OPERATIONS,
  OP_A,
  OP_BS,
  OP_TWINS,
  OP_UNIVERSE,
  PAIR_CONDITIONS,
  SHADINGS,
  START_LISTS,
  SUBSET_PAIRS,
  VENN_REGIONS,
  build,
  checkSubset,
  columns,
  disagreesAt,
  inRegion,
  listOf,
  operate,
  outsiders,
  pairs,
  range,
  roster,
  sameShading,
  shade,
  subsetsOf,
  vennRegionName,
  type Lists,
} from "@/lib/viz/sets";
import { VENN, regionAt, regionPoint } from "@/lib/viz/venn";

describe("a set built by a rule", () => {
  it("keeps exactly the numbers in range that pass, in order", () => {
    for (const rule of BUILD_RULES)
      for (const top of BUILD_TOPS) {
        const members = build(rule, top);
        expect(members).toEqual([...members].sort((a, b) => a - b));
        for (let n = 1; n <= top; n++) expect(members.includes(n)).toBe(rule.test(n));
      }
  });

  it("gives the primes and squares the lesson lists, and the empty set for a rule nothing meets", () => {
    const byKey = (k: string) => BUILD_RULES.find((r) => r.key === k)!;
    expect(build(byKey("prime"), 10)).toEqual([2, 3, 5, 7]);
    expect(build(byKey("square"), 30)).toEqual([1, 4, 9, 16, 25]);
    expect(build(byKey("divides"), 30)).toEqual([1, 2, 3, 4, 6, 8, 12, 24]);
    expect(build(byKey("negative"), 30)).toEqual([]);
    expect(roster([])).toBe("∅");
    expect(roster([2, 3])).toBe("{2, 3}");
  });
});

describe("a subset check", () => {
  it("agrees with every member of the first set being in the second, both ways round", () => {
    for (const p of SUBSET_PAIRS)
      for (const [a, b] of [
        [p.a.members, p.b.members],
        [p.b.members, p.a.members],
      ]) {
        const c = checkSubset(a, b);
        const all = a.every((n) => b.includes(n));
        if (a.length === 0) expect(c.verdict).toBe("empty");
        else expect(c.verdict).toBe(all ? "subset" : "not-subset");
        // The witness is the first member of a that is missing from b.
        expect(c.witness).toBe(a.find((n) => !b.includes(n)) ?? null);
        // Every member checked before the witness was found.
        expect(c.checked.slice(0, -1).every((x) => x.inside)).toBe(true);
      }
  });

  it("finds the lesson's counterexamples: 4 for multiples of 8, 2 for odd numbers", () => {
    const pair = (k: string) => SUBSET_PAIRS.find((p) => p.key === k)!;
    expect(checkSubset(pair("four-eight").a.members, pair("four-eight").b.members).witness).toBe(4);
    expect(checkSubset(pair("primes-odd").a.members, pair("primes-odd").b.members).witness).toBe(2);
    expect(
      checkSubset(pair("twelve-eighteen").a.members, pair("twelve-eighteen").b.members).witness,
    ).toBe(4);
    expect(checkSubset(pair("four-eight").b.members, pair("four-eight").a.members).verdict).toBe(
      "subset",
    );
  });
});

describe("the operations on two sets", () => {
  it("keep exactly the numbers whose memberships fit, for every B", () => {
    for (const B of OP_BS)
      for (const op of OPERATIONS) {
        const result = operate(op, OP_A.members, B.members);
        for (const n of OP_UNIVERSE)
          expect(result.includes(n)).toBe(op.test(OP_A.members.includes(n), B.members.includes(n)));
      }
  });

  it("give the same set for the two sides of De Morgan's law, whatever A and B are", () => {
    // Every pair of subsets of a four-member universe.
    const U = [1, 2, 3, 4];
    const subsets = range(0, 15).map((mask) => U.filter((_, i) => mask & (1 << i)));
    const byKey = (k: string) => OPERATIONS.find((o) => o.key === k)!;
    for (const [key, { twin }] of Object.entries(OP_TWINS))
      for (const a of subsets)
        for (const b of subsets)
          for (const n of U) {
            const inA = a.includes(n);
            const inB = b.includes(n);
            expect(byKey(key).test(inA, inB)).toBe(byKey(twin).test(inA, inB));
          }
  });

  it("match the lesson's example: A ∪ B with multiples of 3", () => {
    const three = OP_BS.find((b) => b.key === "three")!;
    const union = OPERATIONS.find((o) => o.key === "union")!;
    expect(operate(union, OP_A.members, three.members)).toEqual([2, 3, 4, 6, 8, 9, 10, 12]);
  });
});

describe("Venn shading", () => {
  it("names eight different regions, each with a point of the picture inside it", () => {
    expect(new Set(VENN_REGIONS).size).toBe(8);
    for (const r of VENN_REGIONS) {
      const [x, y] = regionPoint(r);
      expect(regionAt(x, y)).toBe(r);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(VENN.width);
    }
    expect(vennRegionName(7)).toBe("in all three");
    expect(vennRegionName(0)).toBe("outside all three");
    expect(vennRegionName(5)).toBe("in A and C only");
  });

  it("shades a region exactly when its pattern of membership satisfies the formula", () => {
    for (const s of SHADINGS)
      for (const r of VENN_REGIONS) {
        const m = { A: inRegion(r, "A"), B: inRegion(r, "B"), C: inRegion(r, "C") };
        expect(shade(s).includes(r)).toBe(s.test(m));
      }
  });

  it("pairs the formulas that name the same set: the distributive law and De Morgan's law", () => {
    const twins = (k: string) =>
      sameShading(SHADINGS.find((s) => s.key === k)!)
        .map((s) => s.key)
        .sort();
    expect(twins("over-union")).toEqual(["union-of"]);
    expect(twins("not-union")).toEqual(["both-not"]);
    expect(twins("union")).toEqual([]);
    expect(shade(SHADINGS.find((s) => s.key === "union-minus")!)).toHaveLength(3);
  });
});

describe("the subsets of a small set", () => {
  it("are 2ⁿ different subsets, half without the newest member and half with it", () => {
    for (let n = 0; n <= 4; n++) {
      const all = subsetsOf(n);
      expect(all).toHaveLength(2 ** n);
      expect(new Set(all.map((s) => s.join())).size).toBe(2 ** n);
      const cols = columns(n);
      if (n === 0) {
        expect(cols.without).toEqual([[]]);
        continue;
      }
      expect(cols.without).toHaveLength(2 ** (n - 1));
      expect(cols.with).toHaveLength(2 ** (n - 1));
      // The second column is the first with the newest member added.
      expect(cols.with.map((s) => s.filter((x) => x !== cols.newest).join()).sort()).toEqual(
        cols.without.map((s) => s.join()).sort(),
      );
      // The first column is the subsets of the set before.
      expect(cols.without.map((s) => s.join()).sort()).toEqual(
        subsetsOf(n - 1)
          .map((s) => s.join())
          .sort(),
      );
    }
  });
});

describe("pairs in a grid", () => {
  it("count m × n pairs in all, and as many meeting a condition as brute force finds", () => {
    for (let m = 1; m <= 6; m++)
      for (let n = 1; n <= 6; n++)
        for (const c of PAIR_CONDITIONS) {
          let count = 0;
          for (let a = 1; a <= m; a++) for (let b = 1; b <= n; b++) if (c.test(a, b)) count++;
          expect(pairs(m, n, c)).toHaveLength(count);
          if (c.key === "all") expect(count).toBe(m * n);
        }
  });

  it("finds the lesson's counts: 15 pairs with a < b among two dice", () => {
    const less = PAIR_CONDITIONS.find((c) => c.key === "less")!;
    expect(pairs(6, 6, less)).toHaveLength(15);
  });
});

describe("the outsider list", () => {
  /** Every one of the 2^16 ways to write four lists. */
  const everyTable = function* (): Generator<Lists> {
    for (let mask = 0; mask < 1 << 16; mask++)
      yield CLUB.map((_, i) => CLUB.map((__, j) => (mask & (1 << (i * 4 + j))) !== 0));
  };

  it("disagrees with each member's list about that member, so it is none of the lists", () => {
    for (const lists of everyTable()) {
      const d = outsiders(lists).join();
      for (const m of CLUB) {
        expect(disagreesAt(lists, m)).toBe(true);
        expect(listOf(lists, m).join()).not.toBe(d);
      }
    }
  });

  it("starts the figure with the outsiders 1 and 3", () => {
    expect(outsiders(START_LISTS)).toEqual([1, 3]);
  });
});
