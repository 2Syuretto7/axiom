/**
 * The rules behind the Foundations 7 figures: tables built column by
 * column, arguments and pairs of sentences checked row by row, numbers
 * tested against a conditional or a biconditional, and negations pushed in
 * a step at a time. Everything is worked out by the same parser and truth
 * tables the questions are marked with (lib/assess/logic), so a figure can
 * never show a column the marker would call wrong.
 */
import { parseFormula, printFormula, type Formula } from "@/lib/assess/logic/formula";
import { evaluate, letters, rows, type Valuation } from "@/lib/assess/logic/truth-table";

export type Column = { label: string; values: boolean[] };

const label = (f: Formula) => printFormula(f, "unicode");

/**
 * Every part of a sentence that is not a letter, each once, in an order
 * where each comes after its own parts, and the whole sentence last.
 */
export function parts(f: Formula): Formula[] {
  const out: Formula[] = [];
  const seen = new Set<string>();
  const walk = (g: Formula): void => {
    if (g.kind === "atom" || g.kind === "bottom") return;
    if (g.kind === "not") walk(g.arg);
    else {
      walk(g.left);
      walk(g.right);
    }
    const key = label(g);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(g);
    }
  };
  walk(f);
  return out;
}

/** How a connective's column follows from its parts, in words. */
export const RULE: Record<Exclude<Formula["kind"], "atom" | "bottom">, string> = {
  not: "true where its part is false",
  and: "true only where both parts are true",
  or: "true where at least one part is true",
  implies: "false only where the first part is true and the second false",
  iff: "true where the two parts agree",
};

export const CONNECTIVE: Record<Exclude<Formula["kind"], "atom" | "bottom">, string> = {
  not: "¬",
  and: "∧",
  or: "∨",
  implies: "→",
  iff: "↔",
};

export type Table = {
  letters: string[];
  rows: Valuation[];
  /** One column for each letter. */
  base: Column[];
  /** One column for each part that is not a letter, the whole sentence last. */
  steps: Array<Column & { rule: string; connective: string }>;
};

/** A sentence's table, built column by column from its smallest parts out. */
export function buildTable(source: string): Table {
  const f = parseFormula(source);
  const names = letters(f);
  const rs = rows(names);
  return {
    letters: names,
    rows: rs,
    base: names.map((n) => ({ label: n, values: rs.map((v) => v[n]) })),
    steps: parts(f).map((p) => {
      const kind = p.kind as keyof typeof RULE;
      return {
        label: label(p),
        values: rs.map((v) => evaluate(p, v)),
        rule: RULE[kind],
        connective: CONNECTIVE[kind],
      };
    }),
  };
}

export type RowMark = "counterexample" | "premises" | "other";

export type ArgumentTable = {
  letters: string[];
  base: Column[];
  premises: Column[];
  conclusion: Column;
  marks: RowMark[];
  valid: boolean;
};

/**
 * An argument's table: a column for each premise and for the conclusion,
 * and each row marked as a counterexample (every premise true, the
 * conclusion false), a row with every premise true, or neither.
 */
export function argumentTable(premises: string[], conclusion: string): ArgumentTable {
  const ps = premises.map(parseFormula);
  const c = parseFormula(conclusion);
  const names = letters(...ps, c);
  const rs = rows(names);
  const pcols = ps.map((p) => ({ label: label(p), values: rs.map((v) => evaluate(p, v)) }));
  const ccol = { label: label(c), values: rs.map((v) => evaluate(c, v)) };
  const marks = rs.map((_, i): RowMark => {
    if (!pcols.every((p) => p.values[i])) return "other";
    return ccol.values[i] ? "premises" : "counterexample";
  });
  return {
    letters: names,
    base: names.map((n) => ({ label: n, values: rs.map((v) => v[n]) })),
    premises: pcols,
    conclusion: ccol,
    marks,
    valid: !marks.includes("counterexample"),
  };
}

export type Comparison = {
  letters: string[];
  base: Column[];
  left: Column;
  right: Column;
  /** The rows, from 0, where the two sentences differ. */
  differ: number[];
};

/** Two sentences side by side over all the letters of both, and the rows where they differ. */
export function compare(a: string, b: string): Comparison {
  const fa = parseFormula(a);
  const fb = parseFormula(b);
  const names = letters(fa, fb);
  const rs = rows(names);
  const left = { label: label(fa), values: rs.map((v) => evaluate(fa, v)) };
  const right = { label: label(fb), values: rs.map((v) => evaluate(fb, v)) };
  return {
    letters: names,
    base: names.map((n) => ({ label: n, values: rs.map((v) => v[n]) })),
    left,
    right,
    differ: left.values.flatMap((x, i) => (x === right.values[i] ? [] : [i])),
  };
}

// ---------------------------------------------------------------------------
// Conditions on whole numbers

export type Condition = { text: string; holds: (n: number) => boolean };

const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

const digitSum = (n: number) =>
  String(n)
    .split("")
    .reduce((s, d) => s + Number(d), 0);

export const CONDITIONS = {
  multipleOf4: { text: "n is a multiple of 4", holds: (n: number) => n % 4 === 0 },
  even: { text: "n is even", holds: (n: number) => n % 2 === 0 },
  prime: { text: "n is prime", holds: isPrime },
  odd: { text: "n is odd", holds: (n: number) => n % 2 === 1 },
  multipleOf6: { text: "n is a multiple of 6", holds: (n: number) => n % 6 === 0 },
  over30: { text: "n is greater than 30", holds: (n: number) => n > 30 },
  multipleOf7: { text: "n is a multiple of 7", holds: (n: number) => n % 7 === 0 },
  multipleOf2And3: {
    text: "n is a multiple of 2 and of 3",
    holds: (n: number) => n % 2 === 0 && n % 3 === 0,
  },
  multipleOf3: { text: "n is a multiple of 3", holds: (n: number) => n % 3 === 0 },
  digitsTo3: {
    text: "the digits of n add up to a multiple of 3",
    holds: (n: number) => digitSum(n) % 3 === 0,
  },
} satisfies Record<string, Condition>;

/** The numbers the grids show. */
export const UP_TO = 30;
export const NUMBERS = Array.from({ length: UP_TO }, (_, i) => i + 1);

export type PromiseMark = "kept" | "broken" | "untested";

/** How each number fares against "if A, then B": it tests the promise only if it makes A true. */
export function promiseMark(a: Condition, b: Condition, n: number): PromiseMark {
  if (!a.holds(n)) return "untested";
  return b.holds(n) ? "kept" : "broken";
}

export type IffMark = "both" | "neither" | "left" | "right";

/** How each number fares against "A if and only if B": agreeing, or breaking one direction. */
export function iffMark(a: Condition, b: Condition, n: number): IffMark {
  const [x, y] = [a.holds(n), b.holds(n)];
  if (x && y) return "both";
  if (!x && !y) return "neither";
  return x ? "left" : "right";
}

// ---------------------------------------------------------------------------
// Pushing a negation in

export type Rewrite = {
  /** The line as shown. */
  text: string;
  /** The rule that gave this line from the one before; none for the first. */
  law?: string;
  /** The line as a sentence of logic, where it is one, so the steps can be checked. */
  formula?: string;
};

export type Negation = { name: string; steps: Rewrite[] };

export const NEGATIONS: Negation[] = [
  {
    name: "A conditional",
    steps: [
      { text: "¬((P ∧ Q) → R)", formula: "~((P & Q) -> R)" },
      {
        text: "(P ∧ Q) ∧ ¬R",
        law: "The negation of a conditional is its antecedent and the negation of its consequent.",
        formula: "(P & Q) & ~R",
      },
    ],
  },
  {
    name: "An or of an and",
    steps: [
      { text: "¬(P ∨ (Q ∧ ¬R))", formula: "~(P | (Q & ~R))" },
      {
        text: "¬P ∧ ¬(Q ∧ ¬R)",
        law: "De Morgan's law: the negation of an or is the and of the negations.",
        formula: "~P & ~(Q & ~R)",
      },
      {
        text: "¬P ∧ (¬Q ∨ ¬¬R)",
        law: "De Morgan's law: the negation of an and is the or of the negations.",
        formula: "~P & (~Q | ~~R)",
      },
      { text: "¬P ∧ (¬Q ∨ R)", law: "Double negation: ¬¬R is R.", formula: "~P & (~Q | R)" },
    ],
  },
  {
    name: "The lesson's example",
    steps: [
      { text: "¬((P ∧ Q) → (R ∨ ¬S))", formula: "~((P & Q) -> (R | ~S))" },
      {
        text: "(P ∧ Q) ∧ ¬(R ∨ ¬S)",
        law: "The negation of a conditional is its antecedent and the negation of its consequent.",
        formula: "(P & Q) & ~(R | ~S)",
      },
      {
        text: "(P ∧ Q) ∧ (¬R ∧ ¬¬S)",
        law: "De Morgan's law: the negation of an or is the and of the negations.",
        formula: "(P & Q) & (~R & ~~S)",
      },
      {
        text: "P ∧ Q ∧ ¬R ∧ S",
        law: "Double negation, and the associative law to drop the brackets.",
        formula: "P & Q & ~R & S",
      },
    ],
  },
  {
    name: "A chain of inequalities",
    steps: [
      { text: "not (2 < x and x ≤ 7)" },
      {
        text: "not (2 < x) or not (x ≤ 7)",
        law: "De Morgan's law: the negation of an and is the or of the negations.",
      },
      {
        text: "x ≤ 2 or x > 7",
        law: "The negation of an inequality: not (2 < x) is x ≤ 2, and not (x ≤ 7) is x > 7.",
      },
    ],
  },
];

/** The conditions on x that the chain of inequalities passes through, for checking each step. */
export const CHAIN_STEPS: Array<(x: number) => boolean> = [
  (x) => !(2 < x && x <= 7),
  (x) => !(2 < x) || !(x <= 7),
  (x) => x <= 2 || x > 7,
];

/** Whether every negation sign in a sentence sits directly on a letter. */
export function negationsOnLetters(f: Formula): boolean {
  switch (f.kind) {
    case "atom":
    case "bottom":
      return true;
    case "not":
      return f.arg.kind === "atom";
    default:
      return negationsOnLetters(f.left) && negationsOnLetters(f.right);
  }
}
