/**
 * The rules behind the second half of Foundations 7's figures: the four
 * conditionals made from one, the short truth-table method, truth sets,
 * quantified claims over small domains, two quantifiers on a grid, and
 * negations pushed through quantifiers. Each figure shows a fact of logic,
 * so the code under it must obey that fact for every case it can show.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { parseFormula } from "@/lib/assess/logic/formula";
import { evaluate, letters, rows } from "@/lib/assess/logic/truth-table";
import {
  CONDITIONS,
  FORMS,
  NUMBERS,
  SHORT_TABLES,
  argumentTable,
  conditionalForm,
  promiseMark,
} from "@/lib/viz/logic";
import {
  COMPOUNDS,
  DOMAINS,
  GRID_VALUES,
  PREDICATE_PAIRS,
  PREFIXES,
  QUANTIFIED_CLAIMS,
  QUANTIFIER_NEGATIONS,
  RELATIONS,
  checkClaim,
  readGrid,
  truthSet,
  type World,
} from "@/lib/viz/quantifiers";

describe("four conditionals from one", () => {
  const conditions = Object.values(CONDITIONS).filter((c) => c.text.startsWith("n is "));
  const anyCondition = fc.constantFrom(...conditions);
  const brokenBy = (a: (typeof conditions)[number], b: (typeof conditions)[number]) =>
    NUMBERS.filter((n) => promiseMark(a, b, n) === "broken");

  it("builds each form from its definition", () => {
    fc.assert(
      fc.property(anyCondition, anyCondition, fc.constantFrom(...NUMBERS), (a, b, n) => {
        const [ca, cb] = conditionalForm(a, b, "converse");
        expect([ca.holds(n), cb.holds(n)]).toEqual([b.holds(n), a.holds(n)]);
        const [ia, ib] = conditionalForm(a, b, "inverse");
        expect([ia.holds(n), ib.holds(n)]).toEqual([!a.holds(n), !b.holds(n)]);
        const [ka, kb] = conditionalForm(a, b, "contrapositive");
        expect([ka.holds(n), kb.holds(n)]).toEqual([!b.holds(n), !a.holds(n)]);
        expect(ia.text).toMatch(/^n is not /);
      }),
    );
  });

  it("breaks a conditional and its contrapositive at the same numbers, and the converse and inverse too", () => {
    fc.assert(
      fc.property(anyCondition, anyCondition, (a, b) => {
        const broken = Object.fromEntries(
          FORMS.map((f) => [f, brokenBy(...conditionalForm(a, b, f))]),
        );
        expect(broken.contrapositive).toEqual(broken.conditional);
        expect(broken.inverse).toEqual(broken.converse);
      }),
    );
  });

  it("shows the lesson's claims as it describes them", () => {
    const c = CONDITIONS;
    expect(brokenBy(c.multipleOf4, c.even)).toEqual([]);
    expect(brokenBy(...conditionalForm(c.multipleOf4, c.even, "converse"))).toContain(6);
    expect(brokenBy(...conditionalForm(c.multipleOf6, c.multipleOf3, "converse"))).toEqual([
      3, 9, 15, 21, 27,
    ]);
  });
});

describe("the short truth-table method", () => {
  /** The values of a sentence's letters consistent with those fixed so far. */
  const consistent = (source: string, fixed: Map<string, boolean>) => {
    const f = parseFormula(source);
    return rows(letters(f))
      .filter((v) => [...fixed].every(([n, b]) => !(n in v) || v[n] === b))
      .map((v) => ({ v, value: evaluate(f, v) }));
  };

  it("fixes each letter only when the step's sentence forces it", () => {
    for (const arg of SHORT_TABLES) {
      const fixed = new Map<string, boolean>();
      for (const step of arg.steps) {
        const ways = consistent(step.by, fixed).filter((w) => w.value === step.want);
        if (step.set) {
          const [n, b] = step.set;
          expect(fixed.has(n), `${arg.name}: ${n} set twice`).toBe(false);
          expect(ways.length, `${arg.name}: ${step.text}`).toBeGreaterThan(0);
          expect(
            ways.every((w) => w.v[n] === b),
            `${arg.name}: ${step.text}`,
          ).toBe(true);
          fixed.set(n, b);
        } else if (step.clash) {
          expect(ways, `${arg.name}: ${step.text}`).toEqual([]);
        } else {
          // Already true: every way of filling the rest keeps it.
          expect(
            consistent(step.by, fixed).every((w) => w.value === step.want),
            `${arg.name}: ${step.text}`,
          ).toBe(true);
        }
      }
    }
  });

  it("reads only the premises, which must be true, and the conclusion, which must be false", () => {
    for (const arg of SHORT_TABLES) {
      for (const step of arg.steps) {
        if (step.by === arg.conclusion) expect(step.want).toBe(false);
        else {
          expect(arg.premises).toContain(step.by);
          expect(step.want).toBe(true);
        }
      }
    }
  });

  it("ends in a clash exactly when the argument is valid, and otherwise at a counterexample", () => {
    for (const arg of SHORT_TABLES) {
      const t = argumentTable(arg.premises, arg.conclusion);
      const last = arg.steps.at(-1)!;
      expect(last.clash === true, arg.name).toBe(t.valid);
      expect(arg.steps.filter((s) => s.clash)).toHaveLength(last.clash ? 1 : 0);
      if (!t.valid) {
        const fixed = new Map(arg.steps.flatMap((s) => (s.set ? [s.set] : [])));
        expect(fixed.size, arg.name).toBe(t.letters.length);
        const row = rows(t.letters).findIndex((v) => t.letters.every((n) => v[n] === fixed.get(n)));
        expect(t.marks[row], arg.name).toBe("counterexample");
      }
    }
  });

  it("names a clashing letter only when a letter is the one that clashes", () => {
    for (const arg of SHORT_TABLES) {
      for (const step of arg.steps) {
        if (!step.on) continue;
        expect(step.clash).toBe(true);
        const earlier = arg.steps.slice(0, arg.steps.indexOf(step));
        expect(earlier.some((s) => s.set?.[0] === step.on)).toBe(true);
      }
    }
  });
});

describe("truth sets", () => {
  it("applies each connective's table to one value at a time", () => {
    for (const { p, q } of PREDICATE_PAIRS) {
      const P = new Set(NUMBERS.filter(p.holds));
      const Q = new Set(NUMBERS.filter(q.holds));
      expect(truthSet(p, q, "p")).toEqual([...P]);
      expect(truthSet(p, q, "and")).toEqual(NUMBERS.filter((x) => P.has(x) && Q.has(x)));
      expect(truthSet(p, q, "or")).toEqual(NUMBERS.filter((x) => P.has(x) || Q.has(x)));
      expect(truthSet(p, q, "not")).toEqual(NUMBERS.filter((x) => !P.has(x)));
      expect(truthSet(p, q, "implies")).toEqual(NUMBERS.filter((x) => !P.has(x) || Q.has(x)));
    }
  });

  it("makes the arrow true everywhere exactly when one truth set lies inside the other", () => {
    for (const { p, q } of PREDICATE_PAIRS) {
      const inside = NUMBERS.filter(p.holds).every(q.holds);
      expect(truthSet(p, q, "implies").length === NUMBERS.length).toBe(inside);
    }
    expect(COMPOUNDS.map((c) => c.key)).toEqual(["p", "and", "or", "not", "implies"]);
  });
});

describe("the domain decides", () => {
  it("is true over a domain exactly when nothing settles it the other way", () => {
    for (const claim of QUANTIFIED_CLAIMS) {
      for (const domain of DOMAINS) {
        const { truth, settling } = checkClaim(claim, domain);
        if (claim.quantifier === "all") {
          expect(truth).toBe(domain.values.every(claim.holds));
          expect(settling.every((x) => !claim.holds(x))).toBe(true);
        } else {
          expect(truth).toBe(domain.values.some(claim.holds));
          expect(settling.every(claim.holds)).toBe(true);
        }
      }
    }
  });

  it("gives the verdicts the lesson relies on, so each claim changes with its domain", () => {
    const verdicts = QUANTIFIED_CLAIMS.map((c) => DOMAINS.map((d) => checkClaim(c, d).truth));
    expect(verdicts).toEqual([
      [true, true, false],
      [false, false, true],
      [true, false, true],
      [false, true, false],
    ]);
    expect(DOMAINS.map((d) => d.values.length)).toEqual([11, 11, 7]);
  });
});

describe("two quantifiers on a grid", () => {
  const V = GRID_VALUES;
  const direct = (r: (typeof RELATIONS)[number], prefix: string) => {
    switch (prefix) {
      case "AxEy":
        return V.every((x) => V.some((y) => r.holds(x, y)));
      case "EyAx":
        return V.some((y) => V.every((x) => r.holds(x, y)));
      case "AyEx":
        return V.every((y) => V.some((x) => r.holds(x, y)));
      default:
        return V.some((x) => V.every((y) => r.holds(x, y)));
    }
  };

  it("reads each statement's truth off the rows and columns", () => {
    for (const r of RELATIONS) {
      for (const { key } of PREFIXES) {
        const read = readGrid(r, key);
        expect(read.truth, `${key} ${r.label}`).toBe(direct(r, key));
        // A "for every" statement fails at the lines with no mark; a "there is" one holds at full lines.
        if (key[0] === "A") expect(read.truth).toBe(read.failing.length === 0);
        else expect(read.truth).toBe(read.full.length > 0);
      }
    }
  });

  it("never makes the ∃∀ order true and the ∀∃ order false", () => {
    for (const r of RELATIONS) {
      if (readGrid(r, "EyAx").truth) expect(readGrid(r, "AxEy").truth).toBe(true);
      if (readGrid(r, "ExAy").truth) expect(readGrid(r, "AyEx").truth).toBe(true);
    }
  });

  it("shows the lesson's example: every x has a partner, but no y serves all", () => {
    const sum = RELATIONS.find((r) => r.label === "x + y = 6")!;
    expect(readGrid(sum, "AxEy").truth).toBe(true);
    expect(readGrid(sum, "EyAx").truth).toBe(false);
    const less = RELATIONS.find((r) => r.label === "x < y")!;
    expect(readGrid(less, "AxEy").failing).toEqual([5]);
  });
});

describe("pushing a negation through quantifiers", () => {
  const worldArb: fc.Arbitrary<World> = fc
    .tuple(
      fc.uniqueArray(fc.integer({ min: -6, max: 12 }), { minLength: 1, maxLength: 8 }),
      fc.func(fc.boolean()),
      fc.func(fc.boolean()),
      fc.func(fc.boolean()),
    )
    .map(([domain, A, B, H]) => ({ domain, A: (x) => A(x), B: (x) => B(x), H: (x) => H(x) }));

  it("keeps every line equivalent to the one before, in every small world", () => {
    fc.assert(
      fc.property(worldArb, (w) => {
        for (const n of QUANTIFIER_NEGATIONS) {
          const first = n.steps[0].holds(w);
          for (const s of n.steps) expect(s.holds(w), `${n.name}: ${s.text}`).toBe(first);
        }
      }),
      { numRuns: 300 },
    );
  });

  it("starts outside every quantifier and ends on the predicate", () => {
    for (const n of QUANTIFIER_NEGATIONS) {
      expect(n.steps[0].text.startsWith("¬∀") || n.steps[0].text.startsWith("¬∃")).toBe(true);
      expect(n.steps.at(-1)!.text).not.toMatch(/¬[∀∃(¬]/);
      expect(n.steps[0].law).toBeUndefined();
      for (const s of n.steps.slice(1)) expect(s.law, s.text).toBeTruthy();
    }
  });
});
