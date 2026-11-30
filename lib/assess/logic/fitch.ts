/**
 * A checker for Fitch-style natural deduction proofs in propositional logic.
 *
 * A proof is a list of numbered lines. Each line has a depth (0 for the main
 * proof, one more for each subproof it sits inside), a sentence, a rule and the
 * lines or subproofs it cites. The checker reports, for every line that fails,
 * exactly why, so the feedback can point at that line. It never says what the
 * line should have been.
 *
 * Basic rules: PR, AS, R, ∧I, ∧E, ∨I, ∨E, →I, →E, ↔I, ↔E, ¬I, ¬E, X, IP.
 * Derived rules, which an item may switch off: DS, MT, DNE, LEM, DeM.
 */
import { sameFormula, tryParseFormula, type Formula } from "./formula";

export const BASIC_RULES = [
  "PR",
  "AS",
  "R",
  "∧I",
  "∧E",
  "∨I",
  "∨E",
  "→I",
  "→E",
  "↔I",
  "↔E",
  "¬I",
  "¬E",
  "X",
  "IP",
] as const;
export const DERIVED_RULES = ["DS", "MT", "DNE", "LEM", "DeM"] as const;
export const RULES = [...BASIC_RULES, ...DERIVED_RULES] as const;
export type Rule = (typeof RULES)[number];

export const RULE_NAMES: Record<Rule, string> = {
  PR: "Premise",
  AS: "Assumption",
  R: "Reiteration",
  "∧I": "Conjunction introduction",
  "∧E": "Conjunction elimination",
  "∨I": "Disjunction introduction",
  "∨E": "Disjunction elimination",
  "→I": "Conditional introduction",
  "→E": "Conditional elimination",
  "↔I": "Biconditional introduction",
  "↔E": "Biconditional elimination",
  "¬I": "Negation introduction",
  "¬E": "Negation elimination",
  X: "Explosion",
  IP: "Indirect proof",
  DS: "Disjunctive syllogism",
  MT: "Modus tollens",
  DNE: "Double negation elimination",
  LEM: "Excluded middle",
  DeM: "De Morgan",
};

type Shape = Array<"line" | "range">;

const SHAPES: Record<Rule, Shape> = {
  PR: [],
  AS: [],
  R: ["line"],
  "∧I": ["line", "line"],
  "∧E": ["line"],
  "∨I": ["line"],
  "∨E": ["line", "range", "range"],
  "→I": ["range"],
  "→E": ["line", "line"],
  "↔I": ["range", "range"],
  "↔E": ["line", "line"],
  "¬I": ["range"],
  "¬E": ["line", "line"],
  X: ["line"],
  IP: ["range"],
  DS: ["line", "line"],
  MT: ["line", "line"],
  DNE: ["line"],
  LEM: ["range", "range"],
  DeM: ["line"],
};

const CONNECTIVE_ALIASES: Array<[RegExp, string]> = [
  [/^(<->|<=>|IFF|BICONDITIONAL|BICOND|≡|⇔)/, "↔"],
  [/^(->|=>|>|IMP|IF|CONDITIONAL|COND|⊃|⇒)/, "→"],
  [/^(&|\^|AND|CONJ|CONJUNCTION|\.)/, "∧"],
  [/^(\||V|OR|DISJ|DISJUNCTION)/, "∨"],
  [/^(~|!|-|NOT|NEG|NEGATION)/, "¬"],
];

/** Reads what a learner typed in the rule box: "->E", "&I", "MP", "premise". */
export function normaliseRule(input: string): Rule | null {
  const s = input.trim().replace(/\s+/g, "").toUpperCase();
  const whole: Record<string, Rule> = {
    PR: "PR",
    P: "PR",
    PREM: "PR",
    PREMISE: "PR",
    AS: "AS",
    A: "AS",
    ASS: "AS",
    ASSUME: "AS",
    ASSUMPTION: "AS",
    HYP: "AS",
    R: "R",
    REIT: "R",
    REITERATION: "R",
    X: "X",
    EXPLOSION: "X",
    "⊥E": "X",
    IP: "IP",
    DS: "DS",
    MT: "MT",
    DNE: "DNE",
    LEM: "LEM",
    DEM: "DeM",
    DEMORGAN: "DeM",
    MP: "→E",
    CP: "→I",
  };
  if (s in whole) return whole[s];
  for (const [pattern, symbol] of CONNECTIVE_ALIASES) {
    const m = pattern.exec(s);
    const rest = m ? s.slice(m[0].length) : null;
    if (m && (rest === "I" || rest === "E")) return `${symbol}${rest}` as Rule;
  }
  if (/^[∧∨→↔¬][IE]$/.test(s)) return s as Rule;
  return null;
}

export type Citation = { kind: "line"; n: number } | { kind: "range"; from: number; to: number };

/** Reads "1, 3-5" (hyphens or dashes) into citations; null if it cannot. */
export function parseCitations(input: string): Citation[] | null {
  const trimmed = input.trim();
  if (trimmed === "") return [];
  const out: Citation[] = [];
  for (const part of trimmed.split(/[,;]\s*|\s+(?=\d)/)) {
    const p = part.trim();
    if (p === "") continue;
    const range = /^(\d+)\s*[-–—]\s*(\d+)$/.exec(p);
    if (range) {
      out.push({ kind: "range", from: Number(range[1]), to: Number(range[2]) });
      continue;
    }
    if (/^\d+$/.test(p)) {
      out.push({ kind: "line", n: Number(p) });
      continue;
    }
    return null;
  }
  return out;
}

export type ProofLine = {
  /** 0 for the main proof; one more for each subproof the line sits in. */
  depth: number;
  formula: string;
  rule: string;
  cites: string;
};

export type LineIssue = { line: number; message: string };

export type ProofCheck = {
  /** Every line follows and the proof ends with the goal in the main proof. */
  complete: boolean;
  /** Problems by line number, from 1. Line 0 means the proof as a whole. */
  issues: LineIssue[];
};

export type ProofTask = {
  premises: Formula[];
  goal: Formula;
  /** Rules this item allows. Defaults to every rule. */
  rules?: readonly Rule[];
};

type Subproof = { id: number; parent: number; start: number; end: number; depth: number };

export function checkProof(lines: ProofLine[], task: ProofTask): ProofCheck {
  const issues: LineIssue[] = [];
  const allowed = new Set<Rule>(task.rules ?? RULES);
  const formulas: Array<Formula | null> = [null]; // 1-based
  // For each line: the subproof it sits directly in, and the chain of open subproofs.
  const home: number[] = [-1];
  const chains: number[][] = [[]];
  const subproofs = new Map<number, Subproof>();
  const ruleOf: Array<Rule | null> = [null];

  let stack: Subproof[] = [{ id: 0, parent: -1, start: 0, end: 0, depth: 0 }];
  subproofs.set(0, stack[0]);
  let seenNonPremise = false;

  lines.forEach((line, index) => {
    const n = index + 1;
    const fail = (message: string) => issues.push({ line: n, message });

    // The sentence
    const parsed = tryParseFormula(line.formula);
    const formula = parsed.ok ? parsed.formula : null;
    formulas.push(formula);
    if (!parsed.ok) fail(`The sentence cannot be read: ${parsed.error.message}`);

    // The rule
    const rule = normaliseRule(line.rule);
    ruleOf.push(rule);

    // Structure: where the line sits.
    const depth = Math.max(0, Math.floor(line.depth));
    if (rule === "AS") {
      if (depth < 1) {
        fail("An assumption opens a subproof, so it must be indented one level.");
      }
      while (stack.length > 1 && stack[stack.length - 1].depth >= depth) stack.pop();
      if (stack[stack.length - 1].depth !== depth - 1) {
        fail("An assumption can only open a subproof one level deeper than the line before it.");
      }
      const sub: Subproof = {
        id: n,
        parent: stack[stack.length - 1].id,
        start: n,
        end: n,
        depth: stack[stack.length - 1].depth + 1,
      };
      subproofs.set(n, sub);
      stack = [...stack, sub];
    } else {
      while (stack.length > 1 && stack[stack.length - 1].depth > depth) stack.pop();
      if (stack[stack.length - 1].depth !== depth) {
        fail("Only an assumption can start a new, deeper subproof.");
      }
    }
    for (const s of stack) s.end = n;
    const current = stack[stack.length - 1];
    home.push(current.id);
    chains.push(stack.map((s) => s.id));

    if (rule === null) {
      fail(
        line.rule.trim() === ""
          ? "Give the rule this line uses."
          : `"${line.rule}" is not a rule Axiom knows.`,
      );
      return;
    }
    if (!allowed.has(rule)) {
      fail(`${rule} (${RULE_NAMES[rule]}) is not allowed in this proof.`);
      return;
    }

    if (rule === "PR") {
      if (seenNonPremise || depth !== 0) fail("Premises come first, in the main proof.");
      if (formula && !task.premises.some((p) => sameFormula(p, formula))) {
        fail("This is not one of the premises you were given.");
      }
    } else {
      seenNonPremise = true;
    }

    // Citations
    const cites = parseCitations(line.cites);
    if (cites === null) {
      fail('Cite lines as numbers and subproofs as ranges, such as "2, 4-6".');
      return;
    }
    const shape = SHAPES[rule];
    const kinds = cites.map((c) => c.kind);
    const sameShape =
      kinds.length === shape.length && [...kinds].sort().join() === [...shape].sort().join();
    if (!sameShape) {
      const want = describeShape(shape);
      fail(`${rule} cites ${want}.`);
      return;
    }

    let citesOk = true;
    const lineFormulas: Formula[] = [];
    const ranges: Array<{ assumption: Formula; last: Formula }> = [];
    for (const c of cites) {
      if (c.kind === "line") {
        if (c.n < 1 || c.n >= n) {
          fail(`Line ${c.n} is not an earlier line.`);
          citesOk = false;
          continue;
        }
        if (!isPrefix(chains[c.n], chains[n]) || !chains[n].includes(home[c.n])) {
          fail(`Line ${c.n} sits inside a subproof that has closed, so it cannot be cited here.`);
          citesOk = false;
          continue;
        }
        const f = formulas[c.n];
        if (!f) {
          fail(`Line ${c.n} cannot be read, so it cannot be cited.`);
          citesOk = false;
          continue;
        }
        lineFormulas.push(f);
      } else {
        const sub = subproofs.get(c.from);
        if (!sub || c.from === 0) {
          fail(`Line ${c.from} does not open a subproof, so ${c.from}-${c.to} is not a subproof.`);
          citesOk = false;
          continue;
        }
        if (c.to !== sub.end || home[c.to] !== sub.id) {
          fail(
            `A subproof is cited from its assumption to its last line; ${c.from}-${c.to} is not.`,
          );
          citesOk = false;
          continue;
        }
        if (chains[n].includes(sub.id)) {
          fail(`The subproof ${c.from}-${c.to} has not closed yet.`);
          citesOk = false;
          continue;
        }
        if (!chains[n].includes(sub.parent)) {
          fail(`The subproof ${c.from}-${c.to} sits inside a subproof that has closed.`);
          citesOk = false;
          continue;
        }
        const a = formulas[c.from];
        const z = formulas[c.to];
        if (!a || !z) {
          fail(`The subproof ${c.from}-${c.to} has a line that cannot be read.`);
          citesOk = false;
          continue;
        }
        ranges.push({ assumption: a, last: z });
      }
    }
    if (!citesOk || !formula) return;

    const problem = applyRule(rule, formula, lineFormulas, ranges);
    if (problem) fail(problem);
  });

  const last = lines.length;
  if (issues.length === 0) {
    if (last === 0) {
      issues.push({ line: 0, message: "The proof has no lines yet." });
    } else if (home[last] !== 0) {
      issues.push({ line: 0, message: "Every line checks, but the proof ends inside a subproof." });
    } else if (!sameFormula(formulas[last]!, task.goal)) {
      issues.push({
        line: 0,
        message: "Every line checks, but the last line is not yet the conclusion.",
      });
    }
  }
  return { complete: issues.length === 0, issues };
}

function describeShape(shape: Shape): string {
  if (shape.length === 0) return "nothing";
  const lines = shape.filter((s) => s === "line").length;
  const ranges = shape.filter((s) => s === "range").length;
  const parts: string[] = [];
  if (lines) parts.push(lines === 1 ? "one line" : `${lines} lines`);
  if (ranges) parts.push(ranges === 1 ? "one subproof" : `${ranges} subproofs`);
  return parts.join(" and ");
}

function isPrefix(a: number[], b: number[]): boolean {
  return a.length <= b.length && a.every((x, i) => b[i] === x);
}

const same = sameFormula;

/** Returns null when the rule gives the line from what it cites, or a reason why not. */
function applyRule(
  rule: Rule,
  c: Formula,
  ls: Formula[],
  rs: Array<{ assumption: Formula; last: Formula }>,
): string | null {
  const either = (test: (x: Formula, y: Formula) => boolean) =>
    test(ls[0], ls[1]) || test(ls[1], ls[0]);
  switch (rule) {
    case "PR":
    case "AS":
      return null;
    case "R":
      return same(ls[0], c)
        ? null
        : "Reiteration repeats a line exactly; this line differs from the cited one.";
    case "∧I":
      return c.kind === "and" && either((x, y) => same(c.left, x) && same(c.right, y))
        ? null
        : "∧I joins the two cited lines with ∧; this line is not that conjunction.";
    case "∧E":
      return ls[0].kind === "and" && (same(ls[0].left, c) || same(ls[0].right, c))
        ? null
        : ls[0].kind !== "and"
          ? "∧E needs a conjunction, and the cited line is not one."
          : "∧E gives one side of the cited conjunction; this line is neither side.";
    case "∨I":
      return c.kind === "or" && (same(c.left, ls[0]) || same(c.right, ls[0]))
        ? null
        : "∨I makes a disjunction with the cited line as one side; this line is not such a disjunction.";
    case "∨E": {
      const d = ls[0];
      if (d.kind !== "or") return "∨E needs a disjunction, and the cited line is not one.";
      const [r1, r2] = rs;
      const fits = (a: typeof r1, b: typeof r1) =>
        same(a.assumption, d.left) && same(b.assumption, d.right);
      if (!fits(r1, r2) && !fits(r2, r1)) {
        return "For ∨E, each subproof must assume one side of the disjunction.";
      }
      if (!same(r1.last, c) || !same(r2.last, c)) {
        return "For ∨E, both subproofs must end with this line's sentence.";
      }
      return null;
    }
    case "→I": {
      const [r] = rs;
      return c.kind === "implies" && same(c.left, r.assumption) && same(c.right, r.last)
        ? null
        : "→I gives a conditional from the subproof's assumption to its last line; this line is not that conditional.";
    }
    case "→E":
      return either((x, y) => x.kind === "implies" && same(x.left, y) && same(x.right, c))
        ? null
        : "→E needs a conditional and its antecedent, and gives the consequent; the cited lines and this line do not fit.";
    case "↔I": {
      if (c.kind !== "iff") return "↔I gives a biconditional, and this line is not one.";
      const [r1, r2] = rs;
      const fits = (a: typeof r1, b: typeof r1) =>
        same(a.assumption, c.left) &&
        same(a.last, c.right) &&
        same(b.assumption, c.right) &&
        same(b.last, c.left);
      return fits(r1, r2) || fits(r2, r1)
        ? null
        : "↔I needs one subproof from each side to the other; the cited subproofs do not fit this line.";
    }
    case "↔E":
      return either(
        (x, y) =>
          x.kind === "iff" &&
          ((same(x.left, y) && same(x.right, c)) || (same(x.right, y) && same(x.left, c))),
      )
        ? null
        : "↔E needs a biconditional and one of its sides, and gives the other side; the cited lines and this line do not fit.";
    case "¬I": {
      const [r] = rs;
      if (r.last.kind !== "bottom") return "For ¬I, the subproof must end with ⊥.";
      return c.kind === "not" && same(c.arg, r.assumption)
        ? null
        : "¬I gives the negation of the subproof's assumption; this line is not that negation.";
    }
    case "¬E":
      if (c.kind !== "bottom") return "¬E gives ⊥, and this line is not ⊥.";
      return either((x, y) => y.kind === "not" && same(y.arg, x))
        ? null
        : "¬E needs a sentence and its negation; the cited lines are not such a pair.";
    case "X":
      return ls[0].kind === "bottom" ? null : "Explosion needs a cited line that is ⊥.";
    case "IP": {
      const [r] = rs;
      if (r.last.kind !== "bottom") return "For IP, the subproof must end with ⊥.";
      return r.assumption.kind === "not" && same(r.assumption.arg, c)
        ? null
        : "IP assumes the negation of this line's sentence; the subproof's assumption is not that negation.";
    }
    case "DS":
      return either(
        (x, y) =>
          x.kind === "or" &&
          y.kind === "not" &&
          ((same(y.arg, x.left) && same(x.right, c)) || (same(y.arg, x.right) && same(x.left, c))),
      )
        ? null
        : "DS needs a disjunction and the negation of one side, and gives the other side; these do not fit.";
    case "MT":
      return either(
        (x, y) =>
          x.kind === "implies" &&
          y.kind === "not" &&
          same(y.arg, x.right) &&
          c.kind === "not" &&
          same(c.arg, x.left),
      )
        ? null
        : "MT needs a conditional and the negation of its consequent, and gives the negation of its antecedent; these do not fit.";
    case "DNE":
      return ls[0].kind === "not" && ls[0].arg.kind === "not" && same(ls[0].arg.arg, c)
        ? null
        : "DNE removes two negations from the front of the cited line; this line is not that.";
    case "LEM": {
      const [r1, r2] = rs;
      const fits = (a: typeof r1, b: typeof r1) =>
        b.assumption.kind === "not" && same(b.assumption.arg, a.assumption);
      if (!fits(r1, r2) && !fits(r2, r1)) {
        return "For LEM, one subproof assumes a sentence and the other assumes its negation.";
      }
      return same(r1.last, c) && same(r2.last, c)
        ? null
        : "For LEM, both subproofs must end with this line's sentence.";
    }
    case "DeM":
      return deMorgan(ls[0], c) || deMorgan(c, ls[0])
        ? null
        : "De Morgan swaps ¬(A ∨ B) with ¬A ∧ ¬B, or ¬(A ∧ B) with ¬A ∨ ¬B; these do not match.";
  }
}

function deMorgan(from: Formula, to: Formula): boolean {
  if (from.kind !== "not") return false;
  const inner = from.arg;
  if (inner.kind === "or" && to.kind === "and") {
    return (
      to.left.kind === "not" &&
      to.right.kind === "not" &&
      same(to.left.arg, inner.left) &&
      same(to.right.arg, inner.right)
    );
  }
  if (inner.kind === "and" && to.kind === "or") {
    return (
      to.left.kind === "not" &&
      to.right.kind === "not" &&
      same(to.left.arg, inner.left) &&
      same(to.right.arg, inner.right)
    );
  }
  return false;
}
