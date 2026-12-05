/**
 * The rules behind the Foundations 7 figures: tables built column by
 * column, arguments and pairs of sentences checked row by row, numbers
 * tested against a conditional or a biconditional, and negations pushed in.
 * Each figure shows a fact of logic, so the code under it must obey that
 * fact for every sentence, not just the ones on screen.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  and,
  atom,
  iff,
  implies,
  not,
  or,
  parseFormula,
  printFormula,
  type Formula,
} from "@/lib/assess/logic/formula";
import { entails, equivalent, evaluate, letters, rows } from "@/lib/assess/logic/truth-table";
import {
  CHAIN_STEPS,
  CONDITIONS,
  NEGATIONS,
  NUMBERS,
  argumentTable,
  buildTable,
  compare,
  iffMark,
  negationsOnLetters,
  parts,
  promiseMark,
} from "@/lib/viz/logic";

/** Random sentences over a few letters, a few connectives deep. */
const formulaArb: fc.Arbitrary<Formula> = fc.letrec<{ f: Formula }>((tie) => ({
  f: fc.oneof(
    { depthSize: "small", withCrossShrink: true },
    fc.constantFrom("P", "Q", "R").map(atom),
    tie("f").map(not),
    fc.tuple(tie("f"), tie("f")).map(([a, b]) => and(a, b)),
    fc.tuple(tie("f"), tie("f")).map(([a, b]) => or(a, b)),
    fc.tuple(tie("f"), tie("f")).map(([a, b]) => implies(a, b)),
    fc.tuple(tie("f"), tie("f")).map(([a, b]) => iff(a, b)),
  ),
})).f;

const ascii = (f: Formula) => printFormula(f, "ascii");
const key = (f: Formula) => printFormula(f, "unicode");

/** The immediate parts of a sentence that are not letters. */
const children = (f: Formula): Formula[] =>
  f.kind === "not"
    ? [f.arg]
    : f.kind === "atom" || f.kind === "bottom"
      ? []
      : [f.left, f.right].filter((g) => g.kind !== "atom");

describe("building a table column by column", () => {
  it("has a row for every way of setting the letters, starting with all true", () => {
    fc.assert(
      fc.property(formulaArb, (f) => {
        const t = buildTable(ascii(f));
        expect(t.rows).toHaveLength(2 ** letters(f).length);
        expect(t.base.map((c) => c.label)).toEqual(letters(f));
        expect(t.base.every((c) => c.values[0])).toBe(true);
      }),
    );
  });

  it("ends with the whole sentence, whose column the marker agrees with", () => {
    fc.assert(
      fc.property(
        formulaArb.filter((f) => f.kind !== "atom"),
        (f) => {
          const t = buildTable(ascii(f));
          const last = t.steps.at(-1)!;
          expect(last.label).toBe(key(f));
          expect(last.values).toEqual(rows(letters(f)).map((v) => evaluate(f, v)));
        },
      ),
    );
  });

  it("works out every part after the parts it is made of, and each part once", () => {
    fc.assert(
      fc.property(formulaArb, (f) => {
        const order = parts(f).map(key);
        expect(new Set(order).size).toBe(order.length);
        for (const p of parts(f)) {
          for (const c of children(p)) {
            expect(order.indexOf(key(c))).toBeLessThan(order.indexOf(key(p)));
          }
        }
      }),
    );
  });
});

describe("the table test", () => {
  const premisesArb = fc.array(formulaArb, { minLength: 1, maxLength: 3 });

  it("calls an argument valid exactly when the conclusion follows", () => {
    fc.assert(
      fc.property(premisesArb, formulaArb, (ps, c) => {
        const t = argumentTable(ps.map(ascii), ascii(c));
        expect(t.valid).toBe(entails(ps, c).valid);
      }),
    );
  });

  it("marks as counterexamples exactly the rows with every premise true and the conclusion false", () => {
    fc.assert(
      fc.property(premisesArb, formulaArb, (ps, c) => {
        const t = argumentTable(ps.map(ascii), ascii(c));
        rows(letters(...ps, c)).forEach((v, i) => {
          const premised = ps.every((p) => evaluate(p, v));
          const mark = !premised ? "other" : evaluate(c, v) ? "premises" : "counterexample";
          expect(t.marks[i]).toBe(mark);
        });
      }),
    );
  });

  it("gives the lesson's verdicts on its four arguments", () => {
    expect(argumentTable(["P -> Q", "~Q"], "~P").valid).toBe(true);
    expect(argumentTable(["P -> Q", "Q"], "P").valid).toBe(false);
    expect(argumentTable(["P -> Q", "Q -> R"], "P -> R").valid).toBe(true);
    expect(argumentTable(["P | Q", "P"], "~Q").valid).toBe(false);
  });
});

describe("comparing two sentences", () => {
  it("finds no differing row exactly when they are equivalent", () => {
    fc.assert(
      fc.property(formulaArb, formulaArb, (a, b) => {
        const c = compare(ascii(a), ascii(b));
        expect(c.differ.length === 0).toBe(equivalent(a, b));
        for (const i of c.differ) expect(c.left.values[i]).not.toBe(c.right.values[i]);
      }),
    );
  });

  it("agrees with the lesson's pairs", () => {
    expect(compare("P -> Q", "~P | Q").differ).toEqual([]);
    expect(compare("P -> Q", "Q -> P").differ).toHaveLength(2);
    expect(compare("P | (Q & R)", "(P | Q) & (P | R)").differ).toEqual([]);
    expect(compare("~(P & Q)", "~P & ~Q").differ).toHaveLength(2);
  });
});

describe("testing numbers against a promise", () => {
  const conditions = Object.values(CONDITIONS);
  const anyCondition = fc.constantFrom(...conditions);
  const anyNumber = fc.constantFrom(...NUMBERS);

  it("breaks a conditional exactly where the conditional is false", () => {
    fc.assert(
      fc.property(anyCondition, anyCondition, anyNumber, (a, b, n) => {
        const conditional = !a.holds(n) || b.holds(n);
        expect(promiseMark(a, b, n) === "broken").toBe(!conditional);
        expect(promiseMark(a, b, n) === "untested").toBe(!a.holds(n));
      }),
    );
  });

  it("keeps a biconditional exactly where its sides agree", () => {
    fc.assert(
      fc.property(anyCondition, anyCondition, anyNumber, (a, b, n) => {
        const mark = iffMark(a, b, n);
        expect(mark === "both" || mark === "neither").toBe(a.holds(n) === b.holds(n));
        expect(iffMark(b, a, n)).toBe(mark === "left" ? "right" : mark === "right" ? "left" : mark);
      }),
    );
  });

  const broken = (a: (typeof conditions)[number], b: (typeof conditions)[number]) =>
    NUMBERS.filter((n) => promiseMark(a, b, n) === "broken");

  it("shows the lesson's claims as it describes them", () => {
    const c = CONDITIONS;
    expect(broken(c.multipleOf4, c.even)).toEqual([]);
    expect(broken(c.prime, c.odd)).toEqual([2]);
    expect(broken(c.multipleOf6, c.multipleOf4)).toEqual([6, 18, 30]);
    // Nothing up to 30 is over 30, so the promise is never tested: true, but vacuously.
    expect(NUMBERS.every((n) => promiseMark(c.over30, c.multipleOf7, n) === "untested")).toBe(true);
    const marks = (a: (typeof conditions)[number], b: (typeof conditions)[number]) =>
      new Set(NUMBERS.map((n) => iffMark(a, b, n)));
    expect(marks(c.multipleOf6, c.multipleOf2And3)).toEqual(new Set(["both", "neither"]));
    expect(marks(c.multipleOf3, c.digitsTo3)).toEqual(new Set(["both", "neither"]));
    expect(marks(c.even, c.multipleOf4).has("left")).toBe(true);
    expect(marks(c.even, c.multipleOf4).has("right")).toBe(false);
    expect(marks(c.prime, c.odd).has("left")).toBe(true);
    expect(marks(c.prime, c.odd).has("right")).toBe(true);
  });
});

describe("pushing a negation in", () => {
  const checked = NEGATIONS.filter((n) => n.steps.every((s) => s.formula));

  it("keeps every step equivalent to the one before", () => {
    expect(checked.length).toBe(NEGATIONS.length - 1);
    for (const n of checked) {
      const fs = n.steps.map((s) => parseFormula(s.formula!));
      for (let i = 1; i < fs.length; i++) {
        expect(equivalent(fs[i - 1], fs[i]), `${n.name}, step ${i}`).toBe(true);
      }
    }
  });

  it("starts with a negation outside a bracket and ends with every negation on a letter", () => {
    for (const n of checked) {
      const first = parseFormula(n.steps[0].formula!);
      const last = parseFormula(n.steps.at(-1)!.formula!);
      expect(negationsOnLetters(first), n.name).toBe(false);
      expect(negationsOnLetters(last), n.name).toBe(true);
    }
  });

  it("shows each line as the sentence it checks", () => {
    for (const n of checked) {
      for (const s of n.steps) {
        const shown = parseFormula(s.text);
        expect(equivalent(shown, parseFormula(s.formula!)), s.text).toBe(true);
      }
    }
  });

  it("gives every step but the first a law", () => {
    for (const n of NEGATIONS) {
      expect(n.steps[0].law).toBeUndefined();
      for (const s of n.steps.slice(1)) expect(s.law, s.text).toBeTruthy();
    }
  });

  it("keeps the chain of inequalities the same condition at every step", () => {
    const chain = NEGATIONS.find((n) => n.steps.some((s) => !s.formula))!;
    expect(CHAIN_STEPS).toHaveLength(chain.steps.length);
    for (let x = -5; x <= 30; x++) {
      const values = CHAIN_STEPS.map((step) => step(x));
      expect(new Set(values).size, `x = ${x}`).toBe(1);
    }
  });
});
