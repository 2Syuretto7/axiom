/**
 * Renders a learner's Markdown with $...$ and $$...$$ formulas to HTML, for
 * live previews and for item prompts. Raw HTML in the source is escaped, never
 * passed through, and KaTeX runs without trust, so the output is safe to set
 * as inner HTML. A formula that does not parse is shown in the error colour
 * instead of breaking the preview.
 */
import { micromark } from "micromark";
import { math, mathHtml } from "micromark-extension-math";
import { KATEX_MACROS } from "@/lib/content/katex-macros";

export function renderMarkdown(source: string): string {
  return micromark(source, {
    extensions: [math()],
    htmlExtensions: [
      mathHtml({
        macros: { ...KATEX_MACROS },
        throwOnError: false,
        errorColor: "var(--error)",
        strict: "ignore",
        trust: false,
        output: "htmlAndMathml",
      }),
    ],
  });
}

/** Inline Markdown: a single paragraph's contents, without the paragraph. */
export function renderInline(source: string): string {
  return renderMarkdown(source).replace(/^<p>([\s\S]*)<\/p>\s*$/, "$1");
}

/**
 * Whether the caret sits inside a $...$ formula: an odd number of unescaped
 * dollar signs before it.
 */
export function inMath(text: string, caret: number): boolean {
  let count = 0;
  for (let i = 0; i < caret; i++) {
    if (text[i] === "\\") {
      i++;
      continue;
    }
    if (text[i] === "$") count++;
  }
  return count % 2 === 1;
}

/**
 * Shortcuts that turn plain typing into LaTeX inside a formula: "forall"
 * becomes \forall, "->" becomes \to, "sqrt" becomes \sqrt{} with the caret
 * inside the braces. They apply only inside $...$, so prose is never changed.
 */
export const MATH_SHORTCUTS: Array<{
  typed: string;
  latex: string;
  caretBack?: number;
  shows: string;
}> = [
  { typed: "<->", latex: "\\leftrightarrow ", shows: "↔" },
  { typed: "<=>", latex: "\\iff ", shows: "⇔" },
  { typed: "->", latex: "\\to ", shows: "→" },
  { typed: "=>", latex: "\\implies ", shows: "⇒" },
  { typed: "<=", latex: "\\le ", shows: "≤" },
  { typed: ">=", latex: "\\ge ", shows: "≥" },
  { typed: "!=", latex: "\\ne ", shows: "≠" },
  { typed: "forall", latex: "\\forall ", shows: "∀" },
  { typed: "exists", latex: "\\exists ", shows: "∃" },
  { typed: "sqrt", latex: "\\sqrt{}", caretBack: 1, shows: "√" },
  { typed: "infty", latex: "\\infty ", shows: "∞" },
];

export function applyMathShortcut(
  text: string,
  caret: number,
): { text: string; caret: number } | null {
  if (!inMath(text, caret)) return null;
  const before = text.slice(0, caret);
  for (const s of MATH_SHORTCUTS) {
    if (!before.endsWith(s.typed)) continue;
    const start = caret - s.typed.length;
    // A word shortcut must not be the tail of a longer word or command (\forall, xforall).
    if (/^[a-z]/.test(s.typed) && /[A-Za-z\\]/.test(text[start - 1] ?? "")) continue;
    // "<=" must not be the start of "<=>".
    const next = text.slice(0, start) + s.latex + text.slice(caret);
    return { text: next, caret: start + s.latex.length - (s.caretBack ?? 0) };
  }
  return null;
}

/** Shortcuts for logic sentences typed in plain text: -> becomes →, & becomes ∧. Longest first. */
const LOGIC_SHORTCUTS: Array<[string, string]> = [
  ["_|_", "⊥"],
  ["<->", "↔"],
  ["<=>", "↔"],
  ["->", "→"],
  ["=>", "→"],
  ["&", "∧"],
  ["|", "∨"],
  ["~", "¬"],
  ["!", "¬"],
];

function replaceLogic(text: string): string {
  let out = "";
  outer: for (let i = 0; i < text.length;) {
    for (const [typed, symbol] of LOGIC_SHORTCUTS) {
      if (text.startsWith(typed, i)) {
        out += symbol;
        i += typed.length;
        continue outer;
      }
    }
    out += text[i++];
  }
  return out;
}

export function applyLogicShortcuts(text: string, caret: number): { text: string; caret: number } {
  return { text: replaceLogic(text), caret: replaceLogic(text.slice(0, caret)).length };
}
