/**
 * The rules behind Foundations 9's figures, checked against brute force: a
 * set built by a rule, a subset check, the operations on two sets, Venn
 * shading, the subsets of a small set, pairs in a grid and the outsider
 * list; then relations, their properties, classes, partitions, residues
 * and Hasse diagrams.
 */
import { describe, expect, it } from "vitest";
import {
  CANDIDATES,
  CLASS_RELATIONS,
  CLASS_SET,
  GRID_PRESETS,
  ORDERS,
  PART_SET,
  PROPERTY_RELATIONS,
  PROPERTY_SET,
  RESIDUE_RANGE,
  checkPartition,
  classOf,
  classesOf,
  converse,
  covers,
  gridOf,
  incomparable,
  maximal,
  minimal,
  overlapping,
  pairsOf,
  properties,
  remainder,
  residueRows,
  sameBlockPairs,
} from "@/lib/viz/relations";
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

  // Checks all 65,536 tables, which takes seconds on a slow runner.
  it("disagrees with each member's list about that member, so it is none of the lists", () => {
    for (const lists of everyTable()) {
      const d = outsiders(lists).join();
      for (const m of CLUB) {
        expect(disagreesAt(lists, m)).toBe(true);
        expect(listOf(lists, m).join()).not.toBe(d);
      }
    }
  }, 30_000);

  it("starts the figure with the outsiders 1 and 3", () => {
    expect(outsiders(START_LISTS)).toEqual([1, 3]);
  });
});

/** Every relation on 1 to n, as a test of pairs, from a bit pattern. */
function everyRelation(n: number) {
  return Array.from({ length: 2 ** (n * n) }, (_, mask) => {
    const holds = (a: number, b: number) => (mask & (1 << ((a - 1) * n + (b - 1)))) !== 0;
    return holds;
  });
}

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe("relations as grids", () => {
  it("fills each rule's pairs, and turns them round with the converse", () => {
    const counts = GRID_PRESETS.map((p) => pairsOf(gridOf(4, p.holds)).length);
    expect(counts).toEqual([8, 6, 4, 0]);
    for (const p of GRID_PRESETS) {
      const g = gridOf(4, p.holds);
      expect(converse(converse(g))).toEqual(g);
      const turned = pairsOf(converse(g)).map(([a, b]) => `${a},${b}`);
      expect(new Set(turned)).toEqual(new Set(pairsOf(g).map(([a, b]) => `${b},${a}`)));
    }
  });
});

describe("the three properties", () => {
  it("agree with the definitions over every relation on three members", () => {
    const set = upTo(3);
    for (const holds of everyRelation(3)) {
      const v = properties(set, holds);
      const grid = gridOf(3, holds);
      expect(v.reflexive.holds).toBe(set.every((a) => holds(a, a)));
      expect(v.symmetric.holds).toBe(JSON.stringify(converse(grid)) === JSON.stringify(grid));
      // Transitive: the pairs reached in two steps are already pairs.
      const twoSteps = set.flatMap((a) =>
        set.flatMap((c) => (set.some((b) => holds(a, b) && holds(b, c)) ? [[a, c]] : [])),
      );
      expect(v.transitive.holds).toBe(twoSteps.every(([a, c]) => holds(a, c)));
      if (!v.reflexive.holds) expect(holds(v.reflexive.witness!, v.reflexive.witness!)).toBe(false);
      if (!v.symmetric.holds) {
        const [a, b] = v.symmetric.witness!;
        expect(holds(a, b) && !holds(b, a)).toBe(true);
      }
      if (!v.transitive.holds) {
        const [a, b, c] = v.transitive.witness!;
        expect(holds(a, b) && holds(b, c) && !holds(a, c)).toBe(true);
      }
    }
  });

  it("gives each listed relation the profile the lesson describes", () => {
    const profile = (key: string) => {
      const v = properties(PROPERTY_SET, PROPERTY_RELATIONS.find((r) => r.key === key)!.holds);
      return [v.reflexive.holds, v.symmetric.holds, v.transitive.holds];
    };
    expect(profile("equal")).toEqual([true, true, true]);
    expect(profile("at-most")).toEqual([true, false, true]);
    expect(profile("less")).toEqual([false, false, true]);
    expect(profile("divides")).toEqual([true, false, true]);
    expect(profile("parity")).toEqual([true, true, true]);
    expect(profile("near")).toEqual([true, true, false]);
    expect(profile("unequal")).toEqual([false, true, false]);
  });

  it("finds all eight profiles among the relations on three members", () => {
    const seen = new Set(
      everyRelation(3).map((holds) => {
        const v = properties(upTo(3), holds);
        return `${v.reflexive.holds}${v.symmetric.holds}${v.transitive.holds}`;
      }),
    );
    expect(seen.size).toBe(8);
  });
});

describe("equivalence classes and partitions", () => {
  it("sorts 1 to 12 into classes that partition it, for each equivalence", () => {
    const sizes: Record<string, number> = { parity: 2, three: 3, digits: 2, letters: 4 };
    for (const r of CLASS_RELATIONS.filter((x) => x.key !== "near")) {
      const cs = classesOf(CLASS_SET, r.holds);
      expect(cs, r.key).toHaveLength(sizes[r.key]);
      expect(checkPartition(CLASS_SET, cs)).toBe("partition");
      expect(overlapping(CLASS_SET, r.holds)).toBeNull();
      for (const a of CLASS_SET) expect(classOf(CLASS_SET, r.holds, a)).toContain(a);
    }
  });

  it("gives overlapping sets for differ by at most 1, which is not transitive", () => {
    const near = CLASS_RELATIONS.find((r) => r.key === "near")!;
    expect(properties(CLASS_SET, near.holds).transitive.holds).toBe(false);
    const [x, y] = overlapping(CLASS_SET, near.holds)!;
    expect(x).not.toEqual(y);
    expect(x.some((m) => y.includes(m))).toBe(true);
  });

  it("matches equivalence relations with partitions: 1, 2, 5 and 15 of each", () => {
    for (const [n, bell] of [
      [1, 1],
      [2, 2],
      [3, 5],
      [4, 15],
    ] as const) {
      const set = upTo(n);
      const partitions = new Set<string>();
      let equivalences = 0;
      for (const holds of everyRelation(n)) {
        const v = properties(set, holds);
        const eq = v.reflexive.holds && v.symmetric.holds && v.transitive.holds;
        const cs = classesOf(set, holds);
        // The sets [a] partition the set exactly when the relation is an equivalence.
        if (eq) {
          equivalences++;
          expect(checkPartition(set, cs)).toBe("partition");
          partitions.add(JSON.stringify(cs));
        }
      }
      expect(equivalences).toBe(bell);
      expect(partitions.size).toBe(bell);
    }
  });

  it("checks each candidate family of blocks as the lesson says", () => {
    const verdicts = Object.fromEntries(
      CANDIDATES.map((c) => [c.key, checkPartition(PART_SET, c.blocks)]),
    );
    expect(verdicts).toEqual({
      three: "partition",
      parity: "partition",
      "small-large": "overlap",
      "primes-squares": "missing",
      "with-empty": "empty-block",
      singletons: "partition",
    });
    for (const c of CANDIDATES.filter((x) => checkPartition(PART_SET, x.blocks) === "partition")) {
      const same = PART_SET.flatMap((a) =>
        PART_SET.filter((b) => c.blocks.some((k) => k.includes(a) && k.includes(b))),
      );
      expect(sameBlockPairs(c.blocks)).toBe(same.length);
    }
  });
});

describe("residue classes", () => {
  it("puts every integer from -10 to 20 in exactly one row, by its remainder", () => {
    for (let n = 2; n <= 9; n++) {
      const rows = residueRows(n);
      expect(rows).toHaveLength(n);
      expect(rows.flat().sort((a, b) => a - b)).toEqual(RESIDUE_RANGE);
      rows.forEach((row, r) => {
        for (const a of row) {
          expect(Number.isInteger((a - r) / n)).toBe(true);
          expect(remainder(a, n)).toBe(r);
        }
      });
    }
    expect(remainder(-7, 3)).toBe(2);
    expect(remainder(-20, 9)).toBe(7);
  });
});

describe("Hasse diagrams", () => {
  it("draws only steps with nothing between, and they rebuild the whole order", () => {
    const lines = Object.fromEntries(ORDERS.map((o) => [o.key, covers(o).length]));
    expect(lines).toEqual({ "divides-12": 7, "divides-30": 12, subsets: 12, "at-most-12": 5 });
    for (const o of ORDERS) {
      const ms = o.members;
      // A partial order: reflexive, antisymmetric and transitive.
      for (const x of ms) {
        expect(o.before(x, x)).toBe(true);
        for (const y of ms) {
          if (x !== y) expect(o.before(x, y) && o.before(y, x)).toBe(false);
          for (const z of ms)
            if (o.before(x, y) && o.before(y, z)) expect(o.before(x, z)).toBe(true);
        }
      }
      // Climbing the lines reaches exactly the members that come after.
      const up = new Map(
        ms.map((m) => [
          m,
          covers(o)
            .filter(([a]) => a === m)
            .map(([, b]) => b),
        ]),
      );
      for (const x of ms) {
        const reached = new Set([x]);
        const stack = [x];
        while (stack.length > 0) {
          for (const y of up.get(stack.pop()!)!) {
            if (reached.has(y)) continue;
            reached.add(y);
            stack.push(y);
          }
        }
        expect([...reached].sort()).toEqual(ms.filter((y) => o.before(x, y)).sort());
      }
      // Each line climbs one level.
      for (const [a, b] of covers(o)) expect(o.rank(b)).toBeGreaterThan(o.rank(a));
    }
  });

  it("counts the incomparable pairs, and finds the ends of each order", () => {
    expect(ORDERS.map((o) => incomparable(o).length)).toEqual([3, 9, 9, 0]);
    expect(minimal(ORDERS[0])).toEqual(["1"]);
    expect(maximal(ORDERS[0])).toEqual(["12"]);
    expect(minimal(ORDERS[2])).toEqual(["∅"]);
    expect(maximal(ORDERS[2])).toEqual(["{a, b, c}"]);
  });
});
