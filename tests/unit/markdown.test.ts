import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  applyLogicShortcuts,
  applyMathShortcut,
  inMath,
  renderMarkdown,
} from "@/lib/math/markdown";
import { hasMath, plainMath, plainText } from "@/lib/math/plain";

describe("Markdown with formulas", () => {
  it("renders formulas with KaTeX and Markdown around them", () => {
    const html = renderMarkdown(
      "So **therefore** $\\frac{1}{2} \\in \\Q$.\n\n$$\n\\N = \\set{0, 1}\n$$",
    );
    expect(html).toContain("<strong>therefore</strong>");
    expect(html).toContain('class="katex"');
    expect(html).toContain("<math");
    expect(html).toContain("katex-display");
  });

  it("escapes raw HTML rather than passing it through", () => {
    const html = renderMarkdown('<img src=x onerror="alert(1)"> <script>alert(1)</script>');
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<script");
  });

  it("shows a broken formula instead of failing", () => {
    expect(() => renderMarkdown("$\\frac{1}{$")).not.toThrow();
    expect(renderMarkdown("$\\notacommand$")).toContain("var(--error)");
  });

  it("never throws, whatever is typed (property)", () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 80 }), (s) => {
        expect(typeof renderMarkdown(s)).toBe("string");
      }),
      { numRuns: 300 },
    );
  });
});

describe("typing shortcuts", () => {
  it("knows when the caret is inside a formula", () => {
    expect(inMath("a $x", 4)).toBe(true);
    expect(inMath("a $x$ b", 7)).toBe(false);
    expect(inMath("cost \\$5 and $y", 15)).toBe(true);
  });

  it("turns typing into LaTeX only inside formulas", () => {
    expect(applyMathShortcut("$x ->", 5)).toEqual({ text: "$x \\to ", caret: 7 });
    expect(applyMathShortcut("$forall", 7)).toEqual({ text: "$\\forall ", caret: 9 });
    expect(applyMathShortcut("$sqrt", 5)).toEqual({ text: "$\\sqrt{}", caret: 7 });
    expect(applyMathShortcut("there exists", 12)).toBeNull();
    expect(applyMathShortcut("$\\forall", 8)).toBeNull();
  });

  it("turns logic typing into symbols and keeps the caret in place", () => {
    expect(applyLogicShortcuts("P -> Q", 6)).toEqual({ text: "P → Q", caret: 5 });
    expect(applyLogicShortcuts("~P & Q", 6)).toEqual({ text: "¬P ∧ Q", caret: 6 });
    expect(applyLogicShortcuts("P <-> Q", 5)).toEqual({ text: "P ↔ Q", caret: 3 });
    expect(applyLogicShortcuts("P -> Q", 1)).toEqual({ text: "P → Q", caret: 1 });
    expect(applyLogicShortcuts("P ∨ _|_", 7)).toEqual({ text: "P ∨ ⊥", caret: 5 });
  });
});

describe("formulas as plain text, for the name of a choice", () => {
  it("writes numbers, fractions and symbols plainly", () => {
    expect(plainMath("15")).toBe("15");
    expect(plainMath("\\frac{12}{5}")).toBe("12/5");
    expect(plainMath("\\dfrac{1}{x+1}")).toBe("1/(x+1)");
    expect(plainMath("3 \\times 4 \\le 12")).toBe("3 × 4 ≤ 12");
    expect(plainMath("P \\to \\neg Q")).toBe("P → ¬ Q");
    expect(plainMath("x^{2}+1")).toBe("x^2+1");
    expect(plainMath("\\card{A} = 3")).toBe("#A = 3");
    expect(plainMath("\\set{1, 2} \\cup \\{3\\}")).toBe("{1, 2} ∪ {3}");
  });

  it("keeps the words around a formula, without Markdown marks", () => {
    expect(plainText("$x$ is *even*")).toBe("x is even");
    expect(plainText("Slippery slope")).toBe("Slippery slope");
    expect(hasMath("$5$")).toBe(true);
    expect(hasMath("Five coins")).toBe(false);
  });
});
