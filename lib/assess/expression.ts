/**
 * Checks a mathematical answer written in LaTeX against the expected one.
 *
 * Equality is decided exactly where the Compute Engine can (numbers, and
 * expressions whose difference simplifies to 0), and otherwise by evaluating
 * both at many points. A form, such as "a fraction in lowest terms", is
 * checked on the answer as written, before any simplification, so 3 + 4 is
 * not accepted where a worked-out number is asked for.
 *
 * Feedback says whether the answer is right and, when it is equal but in the
 * wrong form, which form is wanted. It never shows the expected answer.
 */
import { ComputeEngine } from "@cortex-js/compute-engine";
import type { Form } from "./expression-forms";

export { FORMS, type Form } from "./expression-forms";

export type ExpressionSpec = {
  /** The expected answer, in LaTeX. */
  expected: string;
  /** How the answer must be written. Default "any": any equal expression. */
  form?: Form;
  /** For decimal answers: how far from the exact value still counts, such as 0.005. */
  tolerance?: number;
};

export type Verdict = "correct" | "incorrect" | "wrong-form" | "unreadable";

export type ExpressionResult = { verdict: Verdict; message: string };

const FORM_WORDS: Record<Exclude<Form, "any">, string> = {
  number: "a single number, worked out",
  integer: "a single whole number",
  fraction: "a fraction in lowest terms, or a whole number",
  decimal: "a decimal",
  expanded: "a sum of terms, with no brackets left and like terms collected",
};

let engine: ComputeEngine | undefined;
function ce(): ComputeEngine {
  engine ??= new ComputeEngine();
  return engine;
}

type Json = unknown;

const ZERO = BigInt(0);
const ONE = BigInt(1);

const isNumberLiteral = (j: Json): j is number | { num: string } =>
  typeof j === "number" || (typeof j === "object" && j !== null && !Array.isArray(j) && "num" in j);

const integerValue = (j: Json): bigint | null => {
  if (typeof j === "number") return Number.isInteger(j) ? BigInt(j) : null;
  if (isNumberLiteral(j) && typeof j !== "number")
    return /^-?\d+$/.test(j.num) ? BigInt(j.num) : null;
  if (Array.isArray(j) && j[0] === "Negate" && j.length === 2) {
    const v = integerValue(j[1]);
    return v === null ? null : -v;
  }
  return null;
};

const gcd = (a: bigint, b: bigint): bigint => {
  a = a < ZERO ? -a : a;
  b = b < ZERO ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
};

function isFraction(j: Json): boolean {
  if (integerValue(j) !== null) return true;
  if (Array.isArray(j) && j[0] === "Negate" && j.length === 2)
    return isFraction(j[1]) && !isNegative(j[1]);
  if (Array.isArray(j) && (j[0] === "Divide" || j[0] === "Rational") && j.length === 3) {
    const p = integerValue(j[1]);
    const q = integerValue(j[2]);
    return p !== null && q !== null && q > ONE && gcd(p, q) === ONE;
  }
  return false;
}

const isNegative = (j: Json): boolean => Array.isArray(j) && j[0] === "Negate";

const SUMS = new Set(["Add", "Subtract"]);
const PRODUCTS = new Set(["Multiply", "InvisibleOperator", "Power", "Divide", "Negate"]);

/** Strips the brackets the parser keeps as Delimiter nodes. */
const unwrap = (j: Json): Json =>
  Array.isArray(j) && j[0] === "Delimiter" && j.length === 2 ? unwrap(j[1]) : j;

/** No sum sits inside a product, power or quotient: nothing is left to multiply out. */
function noBracketedSums(j: Json, insideProduct = false): boolean {
  const node = unwrap(j);
  if (!Array.isArray(node)) return true;
  const [head, ...args] = node as [string, ...Json[]];
  if (SUMS.has(head) && insideProduct) return false;
  const product = PRODUCTS.has(head);
  return args.every((a) => noBracketedSums(a, insideProduct || product));
}

/** The number of terms in a sum as written; the parser nests sums, so they are flattened. */
const termCount = (j: Json, top = true): number => {
  const node = top ? unwrap(j) : j;
  if (!Array.isArray(node) || !SUMS.has(node[0] as string)) return 1;
  return (node.slice(1) as Json[]).reduce<number>((n, a) => n + termCount(a, false), 0);
};

function hasForm(j: Json, form: Form, expected?: Json): boolean {
  switch (form) {
    case "expanded":
      return noBracketedSums(j) && (expected === undefined || termCount(j) <= termCount(expected));
    case "any":
      return true;
    case "integer":
      return integerValue(j) !== null;
    case "decimal":
      return isNumberLiteral(j) || (Array.isArray(j) && j[0] === "Negate" && isNumberLiteral(j[1]));
    case "fraction":
      return isFraction(j);
    case "number":
      return (
        hasForm(j, "decimal") ||
        (Array.isArray(j) &&
          (j[0] === "Divide" || j[0] === "Rational") &&
          j.length === 3 &&
          integerValue(j[1]) !== null &&
          integerValue(j[2]) !== null) ||
        (Array.isArray(j) && j[0] === "Negate" && j.length === 2 && hasForm(j[1], "number"))
      );
  }
}

/** A small deterministic generator, so a check gives the same verdict every time. */
function points(count: number, names: string[]): Array<Record<string, number>> {
  let state = 0x9e3779b9;
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 100000) / 100000;
  };
  return Array.from({ length: count }, () =>
    Object.fromEntries(names.map((n) => [n, Math.round((next() * 6 - 3) * 1000) / 1000 + 0.0137])),
  );
}

const close = (a: number, b: number, tolerance?: number) =>
  tolerance !== undefined
    ? Math.abs(a - b) <= tolerance
    : Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** Whether two expressions are equal: exactly where possible, else at many points. */
export function sameValue(answerLatex: string, expectedLatex: string, tolerance?: number): boolean {
  const engine = ce();
  const a = engine.parse(answerLatex);
  const b = engine.parse(expectedLatex);
  if (a.isSame(b)) return true;

  const names = [...new Set([...a.unknowns, ...b.unknowns])];
  if (names.length === 0) {
    const va = a.N().re;
    const vb = b.N().re;
    if (Number.isFinite(va) && Number.isFinite(vb)) return close(va, vb, tolerance);
    return a.isEqual(b) === true;
  }
  if (tolerance === undefined) {
    const exact = a.isEqual(b);
    if (exact !== undefined) return exact;
    if (engine.box(["Subtract", a, b]).simplify().is(0)) return true;
  }
  let compared = 0;
  for (const values of points(16, names)) {
    const va = a.subs(values).N().re;
    const vb = b.subs(values).N().re;
    const fa = Number.isFinite(va);
    const fb = Number.isFinite(vb);
    if (!fa && !fb) continue;
    if (fa !== fb) return false;
    if (!close(va, vb, tolerance)) return false;
    compared++;
  }
  return compared >= 6;
}

export function checkExpression(answer: string, spec: ExpressionSpec): ExpressionResult {
  const form = spec.form ?? "any";
  if (answer.trim() === "") return { verdict: "unreadable", message: "Write an answer first." };
  const engine = ce();
  let written = engine.parse(answer, { form: "raw" });
  if (!written.isValid) {
    return {
      verdict: "unreadable",
      message: "Axiom cannot read this answer. Check the brackets and symbols.",
    };
  }
  // "x = 3" answers with what follows the equals sign.
  let latex = answer;
  const json = written.json;
  if (
    Array.isArray(json) &&
    json[0] === "Equal" &&
    json.length === 3 &&
    typeof json[1] === "string"
  ) {
    written = engine.box(json[2] as never, { form: "raw" });
    latex = written.latex;
  }
  const equal = sameValue(latex, spec.expected, spec.tolerance);
  if (!equal) return { verdict: "incorrect", message: "Not yet. That is not equal to the answer." };
  const expectedRaw = engine.parse(spec.expected, { form: "raw" }).json;
  if (!hasForm(written.json, form, expectedRaw)) {
    return {
      verdict: "wrong-form",
      message: `That is equal to the answer, but write it as ${FORM_WORDS[form as Exclude<Form, "any">]}.`,
    };
  }
  return { verdict: "correct", message: "Correct." };
}
