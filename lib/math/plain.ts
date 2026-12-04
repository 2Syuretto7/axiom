/**
 * A formula as plain text, for a control's accessible name. A choice whose
 * option is only a formula needs a name in words or symbols: a label that
 * holds only typeset maths has none that every assistive tool can read.
 */
const SYMBOLS: Record<string, string> = {
  times: "×",
  cdot: "·",
  div: "÷",
  pm: "±",
  le: "≤",
  leq: "≤",
  ge: "≥",
  geq: "≥",
  ne: "≠",
  neq: "≠",
  approx: "≈",
  neg: "¬",
  lnot: "¬",
  land: "∧",
  wedge: "∧",
  lor: "∨",
  vee: "∨",
  to: "→",
  rightarrow: "→",
  implies: "⇒",
  leftrightarrow: "↔",
  iff: "⇔",
  in: "∈",
  notin: "∉",
  subseteq: "⊆",
  subset: "⊂",
  cup: "∪",
  cap: "∩",
  emptyset: "∅",
  varnothing: "∅",
  infty: "∞",
  mid: "|",
  N: "ℕ",
  Z: "ℤ",
  Q: "ℚ",
  R: "ℝ",
};

/** Braces that are shown, kept apart from TeX's grouping braces until those are gone. */
const OPEN = "\u0001";
const CLOSE = "\u0002";

/** A part of a fraction, bracketed when it is more than a number or a letter. */
const grouped = (part: string) => (/^[A-Za-z0-9.]+$/.test(part.trim()) ? part.trim() : `(${part})`);

/** One formula's TeX as plain text: fractions as a/b, symbols as themselves, no braces. */
export function plainMath(tex: string): string {
  let out = tex;
  // Innermost fractions first, so nested ones unwrap in turn.
  for (let i = 0; i < 5 && /\\d?frac\{/.test(out); i++) {
    out = out.replace(
      /\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g,
      (_, a: string, b: string) => `${grouped(a)}/${grouped(b)}`,
    );
  }
  return (
    out
      // The course's own macros (lib/content/katex-macros.ts).
      .replace(/\\set\{([^{}]*)\}/g, `${OPEN}$1${CLOSE}`)
      .replace(/\\abs\{([^{}]*)\}/g, "|$1|")
      .replace(/\\card\{([^{}]*)\}/g, "#$1")
      .replace(/\\defeq\b/g, ":=")
      .replace(/\\(?:left|right|displaystyle|textstyle)\b/g, "")
      .replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, "$1")
      .replace(/\\(?:,|;|:|!|quad|qquad)/g, " ")
      .replace(/\\([A-Za-z]+)/g, (m, name: string) => SYMBOLS[name] ?? name)
      .replace(/\\([%$&#_])/g, "$1")
      .replace(/\\\{/g, OPEN)
      .replace(/\\\}/g, CLOSE)
      .replace(/[{}]/g, "")
      .replaceAll(OPEN, "{")
      .replaceAll(CLOSE, "}")
      .replace(/\s+/g, " ")
      .trim()
  );
}

/** Markdown with $…$ formulas as plain text: formulas made plain, emphasis and code marks gone. */
export function plainText(source: string): string {
  return source
    .replace(/\$\$?([^$]+)\$\$?/g, (_, tex: string) => plainMath(tex))
    .replace(/[*_`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Whether Markdown holds a $…$ formula. */
export const hasMath = (source: string) => /\$[^$]+\$/.test(source);
