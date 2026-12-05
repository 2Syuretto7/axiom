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

// ---------------------------------------------------------------------------
// The four conditionals made from one

export type Form = "conditional" | "converse" | "inverse" | "contrapositive";

export const FORMS: Form[] = ["conditional", "converse", "inverse", "contrapositive"];

/** "n is not even" from "n is even". */
export function negateCondition(c: Condition): Condition {
  return { text: c.text.replace(/^n is /, "n is not "), holds: (n) => !c.holds(n) };
}

/**
 * The antecedent and consequent of each conditional made from "if A, then
 * B": the converse swaps them, the inverse negates both, and the
 * contrapositive does both.
 */
export function conditionalForm(a: Condition, b: Condition, form: Form): [Condition, Condition] {
  switch (form) {
    case "conditional":
      return [a, b];
    case "converse":
      return [b, a];
    case "inverse":
      return [negateCondition(a), negateCondition(b)];
    case "contrapositive":
      return [negateCondition(b), negateCondition(a)];
  }
}

// ---------------------------------------------------------------------------
// The short truth-table method

export type ShortStep = {
  /** The premise or conclusion this step reads, in ASCII. */
  by: string;
  /** The value it must take: true for a premise, false for the conclusion. */
  want: boolean;
  /** The letter it forces, and the value it forces. */
  set?: [string, boolean];
  /** It cannot take its value: a clash. */
  clash?: true;
  /** The letter that would need both values, if the clash is on one letter. */
  on?: string;
  text: string;
};

export type ShortTableArgument = {
  name: string;
  premises: string[];
  conclusion: string;
  steps: ShortStep[];
};

/**
 * Arguments tested by the short method: suppose every premise true and the
 * conclusion false, and follow what that forces until a clash, which shows
 * the argument valid, or a complete row with no clash, which is a
 * counterexample.
 */
export const SHORT_TABLES: ShortTableArgument[] = [
  {
    name: "A chain of four",
    premises: ["P -> Q", "Q -> R", "R -> S"],
    conclusion: "P -> S",
    steps: [
      {
        by: "P -> S",
        want: false,
        set: ["P", true],
        text: "Make the conclusion P → S false. A conditional is false only when its antecedent is true, so P is true.",
      },
      {
        by: "P -> S",
        want: false,
        set: ["S", false],
        text: "And its consequent must be false, so S is false.",
      },
      {
        by: "P -> Q",
        want: true,
        set: ["Q", true],
        text: "The premise P → Q must be true, and P is true, so Q is true.",
      },
      {
        by: "Q -> R",
        want: true,
        set: ["R", true],
        text: "The premise Q → R must be true, and Q is true, so R is true.",
      },
      {
        by: "R -> S",
        want: true,
        clash: true,
        on: "S",
        text: "The premise R → S must be true, and R is true, so S must be true. But S is already false: a clash.",
      },
    ],
  },
  {
    name: "A broken chain",
    premises: ["P -> Q", "R -> Q"],
    conclusion: "P -> R",
    steps: [
      {
        by: "P -> R",
        want: false,
        set: ["P", true],
        text: "Make the conclusion P → R false. A conditional is false only when its antecedent is true, so P is true.",
      },
      {
        by: "P -> R",
        want: false,
        set: ["R", false],
        text: "And its consequent must be false, so R is false.",
      },
      {
        by: "P -> Q",
        want: true,
        set: ["Q", true],
        text: "The premise P → Q must be true, and P is true, so Q is true.",
      },
      {
        by: "R -> Q",
        want: true,
        text: "The premise R → Q is true already, since R is false.",
      },
    ],
  },
  {
    name: "Or and if",
    premises: ["P | Q", "P -> R", "Q -> S"],
    conclusion: "R | S",
    steps: [
      {
        by: "R | S",
        want: false,
        set: ["R", false],
        text: "Make the conclusion R ∨ S false. An or is false only when both parts are, so R is false.",
      },
      { by: "R | S", want: false, set: ["S", false], text: "And S is false." },
      {
        by: "P -> R",
        want: true,
        set: ["P", false],
        text: "The premise P → R must be true, and R is false, so P is false.",
      },
      {
        by: "Q -> S",
        want: true,
        set: ["Q", false],
        text: "The premise Q → S must be true, and S is false, so Q is false.",
      },
      {
        by: "P | Q",
        want: true,
        clash: true,
        text: "The premise P ∨ Q must be true, but P and Q are both false: a clash.",
      },
    ],
  },
  {
    name: "Not both",
    premises: ["~(P & Q)", "Q | R"],
    conclusion: "~P | ~R",
    steps: [
      {
        by: "~P | ~R",
        want: false,
        set: ["P", true],
        text: "Make the conclusion ¬P ∨ ¬R false. Both parts must be false, so ¬P is false and P is true.",
      },
      {
        by: "~P | ~R",
        want: false,
        set: ["R", true],
        text: "And ¬R is false, so R is true.",
      },
      {
        by: "~(P & Q)",
        want: true,
        set: ["Q", false],
        text: "The premise ¬(P ∧ Q) must be true, so P ∧ Q is false. P is true, so Q is false.",
      },
      {
        by: "Q | R",
        want: true,
        text: "The premise Q ∨ R is true already, since R is true.",
      },
    ],
  },
];
