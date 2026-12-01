/**
 * Sentences of propositional logic: parsing, printing and comparison.
 *
 * The parser is forgiving about notation, because learners type on phones as
 * well as keyboards: ¬ ~ ! not, ∧ & and, ∨ | or, → -> => ⊃ implies,
 * ↔ <-> <=> ≡ iff, ⊥ for contradiction, and the LaTeX commands for each.
 * Sentence letters are single letters with optional digits: P, Q, R1, p.
 *
 * Precedence, tightest first: ¬, ∧, ∨, →, ↔. The arrows group to the right.
 * Printing always brackets a binary connective inside another, so what the
 * learner sees is never ambiguous.
 */

export type Binary = "and" | "or" | "implies" | "iff";

export type Formula =
  | { kind: "atom"; name: string }
  | { kind: "bottom" }
  | { kind: "not"; arg: Formula }
  | { kind: Binary; left: Formula; right: Formula };

export class FormulaSyntaxError extends Error {
  constructor(
    message: string,
    readonly position: number,
  ) {
    super(message);
    this.name = "FormulaSyntaxError";
  }
}

type Token =
  | { type: "atom"; name: string; at: number }
  | { type: "bottom"; at: number }
  | { type: "not"; at: number }
  | { type: Binary; at: number }
  | { type: "open"; close: string; at: number }
  | { type: "close"; char: string; at: number };

/** Symbols, longest first so that "<->" wins over "<" and "->" over "-". */
const SYMBOLS: Array<[string, Token["type"]]> = [
  ["\\leftrightarrow", "iff"],
  ["\\Leftrightarrow", "iff"],
  ["\\rightarrow", "implies"],
  ["\\Rightarrow", "implies"],
  ["\\implies", "implies"],
  ["\\supset", "implies"],
  ["\\equiv", "iff"],
  ["\\wedge", "and"],
  ["\\lnot", "not"],
  ["\\iff", "iff"],
  ["\\land", "and"],
  ["\\vee", "or"],
  ["\\lor", "or"],
  ["\\neg", "not"],
  ["\\bot", "bottom"],
  ["\\perp", "bottom"],
  ["\\to", "implies"],
  ["<->", "iff"],
  ["<=>", "iff"],
  ["->", "implies"],
  ["=>", "implies"],
  ["&&", "and"],
  ["||", "or"],
  ["_|_", "bottom"],
  ["¬", "not"],
  ["~", "not"],
  ["!", "not"],
  ["∧", "and"],
  ["&", "and"],
  ["∨", "or"],
  ["|", "or"],
  ["→", "implies"],
  ["⇒", "implies"],
  ["⊃", "implies"],
  ["↔", "iff"],
  ["⇔", "iff"],
  ["≡", "iff"],
  ["⊥", "bottom"],
];

const WORDS: Record<string, Token["type"]> = {
  not: "not",
  and: "and",
  or: "or",
  implies: "implies",
  iff: "iff",
};

const OPENERS: Record<string, string> = { "(": ")", "[": "]", "{": "}" };

/** LaTeX that changes only spacing or sizing, and is ignored. */
const IGNORED = ["\\left", "\\right", "\\big", "\\Big", "\\,", "\;", "\\:", "\\!", "\\ ", "\\quad"];

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  outer: while (i < source.length) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    for (const skip of IGNORED) {
      if (source.startsWith(skip, i) && !/[A-Za-z]/.test(source[i + skip.length] ?? "")) {
        i += skip.length;
        continue outer;
      }
    }
    if (source.startsWith("\\{", i) || source.startsWith("\\}", i)) {
      // Escaped braces count as brackets.
      const c = source[i + 1];
      tokens.push(
        c === "{" ? { type: "open", close: "}", at: i } : { type: "close", char: "}", at: i },
      );
      i += 2;
      continue;
    }
    for (const [symbol, type] of SYMBOLS) {
      if (!source.startsWith(symbol, i)) continue;
      // A LaTeX command must not run into more letters (\top is not \to followed by p).
      if (symbol.startsWith("\\") && /[A-Za-z]/.test(source[i + symbol.length] ?? "")) continue;
      tokens.push({ type, at: i } as Token);
      i += symbol.length;
      continue outer;
    }
    if (ch in OPENERS) {
      tokens.push({ type: "open", close: OPENERS[ch], at: i });
      i++;
      continue;
    }
    if (ch === ")" || ch === "]" || ch === "}") {
      tokens.push({ type: "close", char: ch, at: i });
      i++;
      continue;
    }
    if (/[A-Za-z]/.test(ch)) {
      const word = /^[A-Za-z]+/.exec(source.slice(i))![0];
      if (word.toLowerCase() in WORDS) {
        tokens.push({ type: WORDS[word.toLowerCase()], at: i } as Token);
        i += word.length;
        continue;
      }
      if (word.length > 1) {
        throw new FormulaSyntaxError(
          `"${word}" is not a sentence letter. Use single letters, such as P or Q.`,
          i,
        );
      }
      // Optional digits, written plainly or as a LaTeX subscript: P1, P_1, P_{12}.
      const rest = /^(?:_\{(\d+)\}|_?(\d+))?/.exec(source.slice(i + 1))!;
      const digits = rest[1] ?? rest[2] ?? "";
      tokens.push({ type: "atom", name: ch + digits, at: i });
      i += 1 + rest[0].length;
      continue;
    }
    if (ch === "\\") {
      const command = /^\\[A-Za-z]+/.exec(source.slice(i))?.[0] ?? "\\";
      throw new FormulaSyntaxError(`"${command}" is not a logical symbol Axiom knows.`, i);
    }
    throw new FormulaSyntaxError(`"${ch}" is not a logical symbol Axiom knows.`, i);
  }
  return tokens;
}

const LEVELS: Binary[] = ["iff", "implies", "or", "and"];
const RIGHT_ASSOCIATIVE = new Set<Binary>(["iff", "implies"]);

export function parseFormula(source: string): Formula {
  const tokens = tokenize(source);
  if (tokens.length === 0) throw new FormulaSyntaxError("The sentence is empty.", 0);
  let pos = 0;
  const peek = () => tokens[pos];
  const where = () => peek()?.at ?? source.length;

  function binary(level: number): Formula {
    if (level === LEVELS.length) return unary();
    const op = LEVELS[level];
    let left = binary(level + 1);
    if (RIGHT_ASSOCIATIVE.has(op)) {
      if (peek()?.type === op) {
        pos++;
        const right = binary(level);
        return { kind: op, left, right };
      }
      return left;
    }
    while (peek()?.type === op) {
      pos++;
      const right = binary(level + 1);
      left = { kind: op, left, right };
    }
    return left;
  }

  function unary(): Formula {
    const t = peek();
    if (!t) throw new FormulaSyntaxError("The sentence stops too soon.", source.length);
    if (t.type === "not") {
      pos++;
      return { kind: "not", arg: unary() };
    }
    if (t.type === "atom") {
      pos++;
      return { kind: "atom", name: t.name };
    }
    if (t.type === "bottom") {
      pos++;
      return { kind: "bottom" };
    }
    if (t.type === "open") {
      pos++;
      const inner = binary(0);
      const close = peek();
      if (!close || close.type !== "close") {
        throw new FormulaSyntaxError("A bracket is opened but never closed.", t.at);
      }
      if (close.char !== t.close) {
        throw new FormulaSyntaxError(`This bracket should be closed with "${t.close}".`, close.at);
      }
      pos++;
      return inner;
    }
    if (t.type === "close") throw new FormulaSyntaxError("This bracket closes nothing.", t.at);
    throw new FormulaSyntaxError("A connective needs a sentence before it.", t.at);
  }

  const formula = binary(0);
  if (pos < tokens.length) {
    const t = peek()!;
    if (t.type === "close") throw new FormulaSyntaxError("This bracket closes nothing.", t.at);
    throw new FormulaSyntaxError("Two sentences need a connective between them.", where());
  }
  return formula;
}

/** Parses, or returns the error instead of throwing. */
export function tryParseFormula(
  source: string,
): { ok: true; formula: Formula } | { ok: false; error: FormulaSyntaxError } {
  try {
    return { ok: true, formula: parseFormula(source) };
  } catch (e) {
    if (e instanceof FormulaSyntaxError) return { ok: false, error: e };
    throw e;
  }
}

export type Notation = "unicode" | "latex" | "ascii";

const SPELLING: Record<Notation, Record<Binary | "not" | "bottom", string>> = {
  unicode: { not: "¬", and: "∧", or: "∨", implies: "→", iff: "↔", bottom: "⊥" },
  latex: {
    not: "\\neg ",
    and: "\\land",
    or: "\\lor",
    implies: "\\to",
    iff: "\\leftrightarrow",
    bottom: "\\bot",
  },
  ascii: { not: "~", and: "&", or: "|", implies: "->", iff: "<->", bottom: "_|_" },
};

export function printFormula(f: Formula, notation: Notation = "unicode", top = true): string {
  const s = SPELLING[notation];
  switch (f.kind) {
    case "atom":
      return notation === "latex" && f.name.length > 1
        ? `${f.name[0]}_{${f.name.slice(1)}}`
        : f.name;
    case "bottom":
      return s.bottom;
    case "not":
      return `${s.not}${printFormula(f.arg, notation, false)}`;
    default: {
      const inner = `${printFormula(f.left, notation, false)} ${s[f.kind]} ${printFormula(f.right, notation, false)}`;
      return top ? inner : `(${inner})`;
    }
  }
}

export function sameFormula(a: Formula, b: Formula): boolean {
  if (a.kind !== b.kind) return false;
  switch (a.kind) {
    case "atom":
      return a.name === (b as typeof a).name;
    case "bottom":
      return true;
    case "not":
      return sameFormula(a.arg, (b as typeof a).arg);
    default: {
      const o = b as typeof a;
      return sameFormula(a.left, o.left) && sameFormula(a.right, o.right);
    }
  }
}

export const atom = (name: string): Formula => ({ kind: "atom", name });
export const not = (arg: Formula): Formula => ({ kind: "not", arg });
export const and = (left: Formula, right: Formula): Formula => ({ kind: "and", left, right });
export const or = (left: Formula, right: Formula): Formula => ({ kind: "or", left, right });
export const implies = (left: Formula, right: Formula): Formula => ({
  kind: "implies",
  left,
  right,
});
export const iff = (left: Formula, right: Formula): Formula => ({ kind: "iff", left, right });
export const bottom: Formula = { kind: "bottom" };
