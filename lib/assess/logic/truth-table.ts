/**
 * Truth tables: evaluation, equivalence, tautologies and validity, all by
 * checking every row. Rows run in the textbook order, starting with every
 * letter true and with the last letter alternating fastest.
 */
import type { Formula } from "./formula";

export type Valuation = Record<string, boolean>;

/** The most sentence letters a table may have: 2^12 = 4096 rows. */
export const MAX_LETTERS = 12;

export function letters(...formulas: Formula[]): string[] {
  const found = new Set<string>();
  const walk = (f: Formula): void => {
    if (f.kind === "atom") found.add(f.name);
    else if (f.kind === "not") walk(f.arg);
    else if (f.kind !== "bottom") {
      walk(f.left);
      walk(f.right);
    }
  };
  formulas.forEach(walk);
  return [...found].sort((a, b) => {
    const [la, na] = [a[0], Number(a.slice(1) || -1)];
    const [lb, nb] = [b[0], Number(b.slice(1) || -1)];
    return la === lb ? na - nb : la < lb ? -1 : 1;
  });
}

export function evaluate(f: Formula, v: Valuation): boolean {
  switch (f.kind) {
    case "atom":
      if (!(f.name in v)) throw new Error(`No truth value given for ${f.name}`);
      return v[f.name];
    case "bottom":
      return false;
    case "not":
      return !evaluate(f.arg, v);
    case "and":
      return evaluate(f.left, v) && evaluate(f.right, v);
    case "or":
      return evaluate(f.left, v) || evaluate(f.right, v);
    case "implies":
      return !evaluate(f.left, v) || evaluate(f.right, v);
    case "iff":
      return evaluate(f.left, v) === evaluate(f.right, v);
  }
}

export function rows(names: string[]): Valuation[] {
  if (names.length > MAX_LETTERS) {
    throw new Error(`A truth table with ${names.length} letters is too large to check.`);
  }
  const out: Valuation[] = [];
  const n = names.length;
  for (let i = 0; i < 2 ** n; i++) {
    const v: Valuation = {};
    names.forEach((name, j) => {
      // Bit set means false, so the first row is all true.
      v[name] = ((i >> (n - 1 - j)) & 1) === 0;
    });
    out.push(v);
  }
  return out;
}

/** The formula's column: its truth value in each row, in table order. */
export function column(f: Formula, names = letters(f)): boolean[] {
  return rows(names).map((v) => evaluate(f, v));
}

export function isTautology(f: Formula): boolean {
  return column(f).every(Boolean);
}

export function isContradiction(f: Formula): boolean {
  return column(f).every((x) => !x);
}

export function equivalent(a: Formula, b: Formula): boolean {
  const names = letters(a, b);
  return rows(names).every((v) => evaluate(a, v) === evaluate(b, v));
}

/**
 * Whether the premises entail the conclusion: no row makes every premise true
 * and the conclusion false. If one does, it is returned as a counterexample.
 */
export function entails(
  premises: Formula[],
  conclusion: Formula,
): { valid: true } | { valid: false; counterexample: Valuation } {
  const names = letters(...premises, conclusion);
  for (const v of rows(names)) {
    if (premises.every((p) => evaluate(p, v)) && !evaluate(conclusion, v)) {
      return { valid: false, counterexample: v };
    }
  }
  return { valid: true };
}

/** Marks a learner's column for a formula: the rows (from 0) that are wrong. */
export function wrongRows(f: Formula, answer: boolean[], names = letters(f)): number[] {
  const truth = column(f, names);
  if (answer.length !== truth.length) {
    throw new Error(`Expected ${truth.length} rows, got ${answer.length}`);
  }
  return truth.flatMap((t, i) => (t === answer[i] ? [] : [i]));
}
