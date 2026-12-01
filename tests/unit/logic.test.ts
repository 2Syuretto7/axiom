/**
 * Propositional logic: the parser, truth tables and the Fitch checker, with
 * property tests over random sentences and random proofs.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  and,
  atom,
  bottom,
  iff,
  implies,
  not,
  or,
  parseFormula,
  printFormula,
  sameFormula,
  tryParseFormula,
  type Formula,
} from "@/lib/assess/logic/formula";
import {
  checkProof,
  normaliseRule,
  parseCitations,
  type ProofLine,
  type Rule,
} from "@/lib/assess/logic/fitch";
import {
  column,
  entails,
  equivalent,
  isContradiction,
  isTautology,
  rows,
  wrongRows,
} from "@/lib/assess/logic/truth-table";

const P = atom("P");
const Q = atom("Q");
const R = atom("R");

/** Random sentences over a few letters, a few connectives deep. */
const formulaArb: fc.Arbitrary<Formula> = fc.letrec<{ f: Formula }>((tie) => ({
  f: fc.oneof(
    { depthSize: "small", withCrossShrink: true },
    fc.constantFrom("P", "Q", "R", "S").map(atom),
    fc.constant(bottom),
    tie("f").map(not),
    fc.tuple(tie("f"), tie("f")).map(([a, b]) => and(a, b)),
    fc.tuple(tie("f"), tie("f")).map(([a, b]) => or(a, b)),
    fc.tuple(tie("f"), tie("f")).map(([a, b]) => implies(a, b)),
    fc.tuple(tie("f"), tie("f")).map(([a, b]) => iff(a, b)),
  ),
})).f;

describe("parsing sentences", () => {
  it("reads every common notation the same way", () => {
    const expected = implies(and(P, not(Q)), or(R, P));
    for (const s of [
      "(P ∧ ¬Q) → (R ∨ P)",
      "(P & ~Q) -> (R | P)",
      "P and not Q implies R or P",
      "(P \\land \\neg Q) \\to (R \\lor P)",
      "\\left(P \\wedge \\lnot Q\\right) \\rightarrow (R \\vee P)",
      "[P && !Q] => {R || P}",
    ]) {
      expect(sameFormula(parseFormula(s), expected), s).toBe(true);
    }
  });

  it("binds ¬, then ∧, then ∨, then →, then ↔, with arrows grouping right", () => {
    expect(sameFormula(parseFormula("¬P ∧ Q ∨ R"), or(and(not(P), Q), R))).toBe(true);
    expect(sameFormula(parseFormula("P → Q → R"), implies(P, implies(Q, R)))).toBe(true);
    expect(sameFormula(parseFormula("P ↔ Q → R"), iff(P, implies(Q, R)))).toBe(true);
    expect(sameFormula(parseFormula("P ∧ Q ∧ R"), and(and(P, Q), R))).toBe(true);
  });

  it("reads numbered letters and ⊥", () => {
    expect(
      sameFormula(
        parseFormula("P1 ∨ P_2 ∨ P_{13} ∨ ⊥"),
        or(or(or(atom("P1"), atom("P2")), atom("P13")), bottom),
      ),
    ).toBe(true);
    expect(sameFormula(parseFormula("\\bot"), bottom)).toBe(true);
  });

  it("explains what is wrong, and where", () => {
    const cases: Array<[string, RegExp]> = [
      ["", /empty/],
      ["P ∧", /stops too soon/],
      ["(P ∧ Q", /never closed/],
      ["P ∧ Q)", /closes nothing/],
      ["P Q", /connective between/],
      ["∧ P", /needs a sentence before/],
      ["Pie ∧ Q", /single letters/],
      ["P ∧ \\top", /not a logical symbol/],
      ["P $ Q", /not a logical symbol/],
      ["(P ∧ Q]", /closed with "\)"/],
    ];
    for (const [s, message] of cases) {
      const r = tryParseFormula(s);
      expect(r.ok, s).toBe(false);
      if (!r.ok) expect(r.error.message, s).toMatch(message);
    }
  });

  it("prints what it parses, in every notation (property)", () => {
    fc.assert(
      fc.property(
        formulaArb,
        fc.constantFrom("unicode", "latex", "ascii" as const),
        (f, notation) => {
          expect(sameFormula(parseFormula(printFormula(f, notation)), f)).toBe(true);
        },
      ),
      { numRuns: 500 },
    );
  });
});

describe("truth tables", () => {
  it("lists rows from all true, last letter fastest", () => {
    expect(rows(["P", "Q"])).toEqual([
      { P: true, Q: true },
      { P: true, Q: false },
      { P: false, Q: true },
      { P: false, Q: false },
    ]);
    expect(column(implies(P, Q))).toEqual([true, false, true, true]);
  });

  it("knows the classic laws", () => {
    expect(equivalent(not(and(P, Q)), or(not(P), not(Q)))).toBe(true);
    expect(equivalent(not(or(P, Q)), and(not(P), not(Q)))).toBe(true);
    expect(equivalent(implies(P, Q), implies(not(Q), not(P)))).toBe(true);
    expect(equivalent(implies(P, Q), implies(Q, P))).toBe(false);
    expect(isTautology(or(P, not(P)))).toBe(true);
    expect(isContradiction(and(P, not(P)))).toBe(true);
    expect(entails([implies(P, Q), P], Q)).toEqual({ valid: true });
    expect(entails([implies(P, Q), Q], P)).toEqual({
      valid: false,
      counterexample: { P: false, Q: true },
    });
  });

  it("marks a learner's column row by row", () => {
    expect(wrongRows(implies(P, Q), [true, false, true, true])).toEqual([]);
    expect(wrongRows(implies(P, Q), [true, false, false, false])).toEqual([2, 3]);
  });

  it("agrees with the laws on random sentences (property)", () => {
    fc.assert(
      fc.property(formulaArb, formulaArb, (a, b) => {
        expect(equivalent(a, not(not(a)))).toBe(true);
        expect(equivalent(implies(a, b), or(not(a), b))).toBe(true);
        expect(equivalent(not(and(a, b)), or(not(a), not(b)))).toBe(true);
        expect(equivalent(iff(a, b), and(implies(a, b), implies(b, a)))).toBe(true);
        expect(isTautology(implies(a, or(a, b)))).toBe(true);
        expect(equivalent(a, b)).toBe(equivalent(b, a));
        expect(entails([a, implies(a, b)], b).valid).toBe(true);
      }),
      { numRuns: 300 },
    );
  });
});

describe("rule and citation input", () => {
  it("reads the many ways rules are written", () => {
    const cases: Array<[string, Rule]> = [
      ["->E", "→E"],
      ["→E", "→E"],
      ["MP", "→E"],
      ["&I", "∧I"],
      ["^E", "∧E"],
      ["vI", "∨I"],
      ["|E", "∨E"],
      ["~I", "¬I"],
      ["<->E", "↔E"],
      ["premise", "PR"],
      ["Assumption", "AS"],
      ["reit", "R"],
      ["dem", "DeM"],
      ["X", "X"],
    ];
    for (const [input, rule] of cases) expect(normaliseRule(input), input).toBe(rule);
    expect(normaliseRule("magic")).toBeNull();
  });

  it("reads citations", () => {
    expect(parseCitations("1, 3-5")).toEqual([
      { kind: "line", n: 1 },
      { kind: "range", from: 3, to: 5 },
    ]);
    expect(parseCitations("2–4,6")).toEqual([
      { kind: "range", from: 2, to: 4 },
      { kind: "line", n: 6 },
    ]);
    expect(parseCitations("")).toEqual([]);
    expect(parseCitations("one")).toBeNull();
  });
});

const L = (depth: number, formula: string, rule: string, cites = ""): ProofLine => ({
  depth,
  formula,
  rule,
  cites,
});

describe("the Fitch checker", () => {
  it("accepts modus tollens proved from the basic rules", () => {
    const proof = [
      L(0, "P → Q", "PR"),
      L(0, "¬Q", "PR"),
      L(1, "P", "AS"),
      L(1, "Q", "→E", "1, 3"),
      L(1, "⊥", "¬E", "4, 2"),
      L(0, "¬P", "¬I", "3-5"),
    ];
    const r = checkProof(proof, { premises: [implies(P, Q), not(Q)], goal: not(P) });
    expect(r).toEqual({ complete: true, issues: [] });
  });

  it("accepts ∨E with two subproofs, and reiteration into a subproof", () => {
    const proof = [
      L(0, "P ∨ Q", "PR"),
      L(0, "R", "PR"),
      L(1, "P", "AS"),
      L(1, "R", "R", "2"),
      L(1, "Q", "AS"),
      L(1, "R", "R", "2"),
      L(0, "R", "∨E", "1, 3-4, 5-6"),
    ];
    expect(checkProof(proof, { premises: [or(P, Q), R], goal: R }).complete).toBe(true);
  });

  it("refuses a line from a closed subproof, and says which line", () => {
    const proof = [
      L(0, "P → Q", "PR"),
      L(1, "P", "AS"),
      L(1, "Q", "→E", "1, 2"),
      L(0, "P → Q", "→I", "2-3"),
      L(0, "Q", "R", "3"),
    ];
    const r = checkProof(proof, { premises: [implies(P, Q)], goal: Q });
    expect(r.complete).toBe(false);
    expect(r.issues).toEqual([
      {
        line: 5,
        message: "Line 3 sits inside a subproof that has closed, so it cannot be cited here.",
      },
    ]);
  });

  it("points at the first wrong step without giving the fix", () => {
    const proof = [L(0, "P → Q", "PR"), L(0, "Q", "PR"), L(0, "P", "→E", "1, 2")];
    const r = checkProof(proof, { premises: [implies(P, Q), Q], goal: P });
    expect(r.issues[0].line).toBe(3);
    expect(r.issues[0].message).toMatch(/→E needs a conditional and its antecedent/);
    expect(r.issues[0].message).not.toContain("P");
  });

  it("catches structural mistakes", () => {
    const premises = [P];
    expect(
      checkProof([L(0, "P", "PR"), L(2, "Q", "AS")], { premises, goal: P }).issues[0].message,
    ).toMatch(/one level deeper/);
    expect(checkProof([L(0, "Q", "PR")], { premises, goal: Q }).issues[0].message).toMatch(
      /not one of the premises/,
    );
    expect(
      checkProof([L(0, "P", "PR"), L(1, "Q", "∧I", "1, 1")], { premises, goal: P }).issues[0]
        .message,
    ).toMatch(/Only an assumption/);
    expect(
      checkProof([L(0, "P", "PR"), L(0, "P ∧ P", "∧I", "1")], { premises, goal: and(P, P) })
        .issues[0].message,
    ).toMatch(/cites 2 lines/);
    expect(
      checkProof([L(0, "P", "PR"), L(0, "P", "DS", "1, 1")], {
        premises,
        goal: P,
        rules: ["PR", "R"],
      }).issues[0].message,
    ).toMatch(/not allowed/);
    expect(checkProof([L(0, "P", "PR"), L(1, "Q", "AS")], { premises, goal: P }).issues).toEqual([
      { line: 0, message: "Every line checks, but the proof ends inside a subproof." },
    ]);
    expect(checkProof([L(0, "P", "PR")], { premises, goal: Q }).issues).toEqual([
      { line: 0, message: "Every line checks, but the last line is not yet the conclusion." },
    ]);
  });

  it("checks every rule both ways round", () => {
    const ok = (lines: ProofLine[], premises: Formula[], goal: Formula) =>
      checkProof(lines, { premises, goal }).complete;
    // ∧I, ∧E
    expect(
      ok([L(0, "P", "PR"), L(0, "Q", "PR"), L(0, "Q ∧ P", "∧I", "2, 1")], [P, Q], and(Q, P)),
    ).toBe(true);
    expect(ok([L(0, "P ∧ Q", "PR"), L(0, "Q", "∧E", "1")], [and(P, Q)], Q)).toBe(true);
    // ∨I
    expect(ok([L(0, "P", "PR"), L(0, "Q ∨ P", "∨I", "1")], [P], or(Q, P))).toBe(true);
    // ↔I, ↔E
    expect(
      ok(
        [
          L(0, "P → Q", "PR"),
          L(0, "Q → P", "PR"),
          L(1, "P", "AS"),
          L(1, "Q", "→E", "1, 3"),
          L(1, "Q", "AS"),
          L(1, "P", "→E", "2, 5"),
          L(0, "P ↔ Q", "↔I", "5-6, 3-4"),
        ],
        [implies(P, Q), implies(Q, P)],
        iff(P, Q),
      ),
    ).toBe(true);
    expect(
      ok([L(0, "P ↔ Q", "PR"), L(0, "Q", "PR"), L(0, "P", "↔E", "1, 2")], [iff(P, Q), Q], P),
    ).toBe(true);
    // X, IP
    expect(ok([L(0, "⊥", "PR"), L(0, "Q", "X", "1")], [bottom], Q)).toBe(true);
    expect(
      ok(
        [L(0, "¬¬P", "PR"), L(1, "¬P", "AS"), L(1, "⊥", "¬E", "2, 1"), L(0, "P", "IP", "2-3")],
        [not(not(P))],
        P,
      ),
    ).toBe(true);
    // Derived rules
    expect(
      ok([L(0, "P ∨ Q", "PR"), L(0, "¬P", "PR"), L(0, "Q", "DS", "1, 2")], [or(P, Q), not(P)], Q),
    ).toBe(true);
    expect(
      ok(
        [L(0, "P → Q", "PR"), L(0, "¬Q", "PR"), L(0, "¬P", "MT", "1, 2")],
        [implies(P, Q), not(Q)],
        not(P),
      ),
    ).toBe(true);
    expect(ok([L(0, "¬¬P", "PR"), L(0, "P", "DNE", "1")], [not(not(P))], P)).toBe(true);
    expect(
      ok(
        [L(0, "¬(P ∨ Q)", "PR"), L(0, "¬P ∧ ¬Q", "DeM", "1")],
        [not(or(P, Q))],
        and(not(P), not(Q)),
      ),
    ).toBe(true);
    expect(
      ok(
        [L(0, "¬P ∨ ¬Q", "PR"), L(0, "¬(P ∧ Q)", "DeM", "1")],
        [or(not(P), not(Q))],
        not(and(P, Q)),
      ),
    ).toBe(true);
    expect(
      ok(
        [
          L(0, "P → Q", "PR"),
          L(0, "¬P → Q", "PR"),
          L(1, "P", "AS"),
          L(1, "Q", "→E", "1, 3"),
          L(1, "¬P", "AS"),
          L(1, "Q", "→E", "2, 5"),
          L(0, "Q", "LEM", "3-4, 5-6"),
        ],
        [implies(P, Q), implies(not(P), Q)],
        Q,
      ),
    ).toBe(true);
  });
});

/**
 * Random proofs. Starting from random premises, rules are applied forward at
 * random, opening and closing subproofs, so every generated proof is valid by
 * construction. Then two properties are checked:
 *  - the checker accepts every generated proof (completeness on these proofs);
 *  - after any single mutation, every line the checker still accepts is
 *    entailed by the premises and the assumptions open at that line (soundness).
 */
type Built = { lines: ProofLine[]; premises: Formula[]; goal: Formula };

function buildProof(seed: number[], premises: Formula[]): Built {
  let k = 0;
  const pick = <T>(xs: T[]): T => xs[seed[k++ % seed.length] % xs.length];
  const lines: ProofLine[] = premises.map((p) => L(0, printFormula(p), "PR"));
  type Frame = { depth: number; start: number; assumption: Formula };
  const frames: Frame[] = [];
  const f = (n: number) => parseFormula(lines[n - 1].formula);
  const accessible = (): number[] => {
    // Lines in the main proof or in open subproofs: walk back, skipping closed subproofs.
    const out: number[] = [];
    let depth = frames.length;
    for (let n = lines.length; n >= 1; n--) {
      const d = lines[n - 1].depth;
      if (d <= depth) {
        out.push(n);
        if (lines[n - 1].rule === "AS" && d === depth) depth--;
      }
    }
    return out;
  };
  const extras = [P, Q, R, not(P), and(P, Q)];
  const steps = 6 + (seed[0] % 10);
  for (let s = 0; s < steps; s++) {
    const depth = frames.length;
    const acc = accessible();
    const m = pick(acc);
    const n = pick(acc);
    const A = f(m);
    const B = f(n);
    const choice = pick([0, 1, 2, 3, 4, 5, 6, 7]);
    if (choice === 0 && depth < 3) {
      const a = pick(extras);
      lines.push(L(depth + 1, printFormula(a), "AS"));
      frames.push({ depth: depth + 1, start: lines.length, assumption: a });
    } else if (choice === 1 && depth > 0) {
      const frame = frames.pop()!;
      const last = lines.length;
      const conclusion = implies(frame.assumption, f(last));
      lines.push(L(depth - 1, printFormula(conclusion), "→I", `${frame.start}-${last}`));
    } else if (choice === 2) {
      lines.push(L(depth, printFormula(and(A, B)), "∧I", `${m}, ${n}`));
    } else if (choice === 3 && A.kind === "and") {
      lines.push(L(depth, printFormula(pick([A.left, A.right])), "∧E", `${m}`));
    } else if (choice === 4) {
      lines.push(L(depth, printFormula(or(A, pick(extras))), "∨I", `${m}`));
    } else if (choice === 5 && A.kind === "implies" && sameFormula(A.left, B)) {
      lines.push(L(depth, printFormula(A.right), "→E", `${m}, ${n}`));
    } else if (choice === 6 && B.kind === "not" && sameFormula(B.arg, A)) {
      lines.push(L(depth, "⊥", "¬E", `${m}, ${n}`));
    } else {
      lines.push(L(depth, printFormula(A), "R", `${m}`));
    }
  }
  // Close any open subproofs with →I so the proof ends in the main proof.
  while (frames.length > 0) {
    const frame = frames.pop()!;
    const last = lines.length;
    lines.push(
      L(
        frames.length,
        printFormula(implies(frame.assumption, f(last))),
        "→I",
        `${frame.start}-${last}`,
      ),
    );
  }
  return { lines, premises, goal: f(lines.length) };
}

/**
 * The premises and assumptions open at a line, for the soundness check. Walking
 * back, lines deeper than the current level sit in closed subproofs; an
 * assumption at the current level opens the subproof we are in.
 */
function openAssumptions(lines: ProofLine[], upTo: number): Formula[] {
  const out: Formula[] = [];
  let depth = lines[upTo - 1].depth;
  for (let n = upTo; n >= 1; n--) {
    const line = lines[n - 1];
    if (line.depth > depth) continue;
    if (line.rule === "AS" || line.rule === "PR") out.push(parseFormula(line.formula));
    if (line.rule === "AS") depth = line.depth - 1;
  }
  return out;
}

describe("the Fitch checker on random proofs (property)", () => {
  const premisesArb = fc.array(formulaArb, { minLength: 1, maxLength: 3 });
  const seedArb = fc.array(fc.nat(1000), { minLength: 8, maxLength: 40 });

  it("accepts every proof built by applying the rules correctly", () => {
    fc.assert(
      fc.property(seedArb, premisesArb, (seed, premises) => {
        const built = buildProof(seed, premises);
        const result = checkProof(built.lines, built);
        expect(result.issues, JSON.stringify(built.lines)).toEqual([]);
      }),
      { numRuns: 400 },
    );
  });

  it("never accepts a line that does not follow, after any mutation", () => {
    fc.assert(
      fc.property(
        seedArb,
        premisesArb,
        fc.nat(),
        formulaArb,
        fc.nat(30),
        fc.nat(3),
        (seed, premises, at, other, cite, how) => {
          const built = buildProof(seed, premises);
          const lines = built.lines.map((l) => ({ ...l }));
          const target = lines[at % lines.length];
          if (how === 0) target.formula = printFormula(other);
          else if (how === 1) target.cites = target.cites.replace(/\d+/, String(cite + 1));
          else if (how === 2) target.depth = Math.max(0, target.depth + (cite % 2 === 0 ? 1 : -1));
          else target.rule = ["∧E", "→E", "R", "∨I", "¬E", "X", "IP"][cite % 7];
          const result = checkProof(lines, built);
          // Everything before the first flagged line must be sound, because that
          // is the line the learner is sent to fix.
          const firstIssue = Math.min(
            lines.length + 1,
            ...result.issues.filter((i) => i.line > 0).map((i) => i.line),
          );
          lines.slice(0, firstIssue - 1).forEach((line, i) => {
            const n = i + 1;
            if (line.rule === "PR" || line.rule === "AS") return;
            const context = openAssumptions(lines, n);
            const claim = parseFormula(line.formula);
            expect(entails(context, claim).valid, `line ${n} of ${JSON.stringify(lines)}`).toBe(
              true,
            );
          });
          if (result.complete)
            expect(entails(built.premises, parseFormula(lines.at(-1)!.formula)).valid).toBe(true);
        },
      ),
      { numRuns: 1000 },
    );
  });
});
