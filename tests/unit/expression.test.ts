/**
 * The algebra checker: exact equality, equivalence at many points, and forms.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { checkExpression, sameValue } from "@/lib/assess/expression";

const verdict = (
  answer: string,
  expected: string,
  form?: Parameters<typeof checkExpression>[1]["form"],
  tolerance?: number,
) => checkExpression(answer, { expected, form, tolerance }).verdict;

describe("the algebra checker", () => {
  it("accepts equal numbers written differently", () => {
    expect(verdict("2.4", "\\frac{12}{5}")).toBe("correct");
    expect(verdict("\\frac{24}{10}", "\\frac{12}{5}")).toBe("correct");
    expect(verdict("2\\sqrt{2}", "\\sqrt{8}")).toBe("correct");
    expect(verdict("x = 7", "7")).toBe("correct");
  });

  it("accepts equivalent expressions and rejects others", () => {
    expect(verdict("x^2+2x+1", "(x+1)^2")).toBe("correct");
    expect(verdict("2(x+1)", "2x+2")).toBe("correct");
    expect(verdict("\\sin^2 x + \\cos^2 x", "1")).toBe("correct");
    expect(verdict("x+1", "\\frac{x^2-1}{x-1}")).toBe("correct");
    expect(verdict("x^2+2x", "(x+1)^2")).toBe("incorrect");
    expect(verdict("x^2", "x^3")).toBe("incorrect");
    expect(verdict("a+b", "b+a")).toBe("correct");
    expect(verdict("ab", "a+b")).toBe("incorrect");
  });

  it("checks forms on the answer as written", () => {
    expect(verdict("7", "7", "integer")).toBe("correct");
    expect(verdict("3+4", "7", "integer")).toBe("wrong-form");
    expect(verdict("3+4", "7", "number")).toBe("wrong-form");
    expect(verdict("-7", "-7", "integer")).toBe("correct");
    expect(verdict("\\frac{12}{5}", "2.4", "fraction")).toBe("correct");
    expect(verdict("\\frac{24}{10}", "2.4", "fraction")).toBe("wrong-form");
    expect(verdict("-\\frac{3}{4}", "-0.75", "fraction")).toBe("correct");
    expect(verdict("2.4", "\\frac{12}{5}", "fraction")).toBe("wrong-form");
    expect(verdict("2.4", "\\frac{12}{5}", "decimal")).toBe("correct");
    expect(verdict("12\\div 5", "2.4", "number")).toBe("correct");
    expect(verdict("8", "7", "integer")).toBe("incorrect");
  });

  it("allows a stated tolerance for rounded decimals", () => {
    expect(verdict("0.33", "\\frac{1}{3}", "decimal", 0.005)).toBe("correct");
    expect(verdict("0.3", "\\frac{1}{3}", "decimal", 0.005)).toBe("incorrect");
    expect(verdict("3.14", "\\pi", "decimal", 0.005)).toBe("correct");
  });

  it("says when it cannot read an answer, and never shows the expected one", () => {
    expect(checkExpression("", { expected: "7" }).verdict).toBe("unreadable");
    expect(checkExpression("\\frac{1}{", { expected: "7" }).verdict).toBe("unreadable");
    const r = checkExpression("3+4", { expected: "7", form: "integer" });
    expect(r.message).not.toContain("7");
  });

  it("treats expanded polynomials as equal to their factored form (property)", () => {
    const coef = fc.integer({ min: -9, max: 9 });
    fc.assert(
      fc.property(coef, coef, coef, (a, b, c) => {
        // (x + a)(x + b) + c
        const factored = `(x+${a})(x+${b})+${c}`.replace(/\+-/g, "-");
        const expanded = `x^2+${a + b}x+${a * b + c}`.replace(/\+-/g, "-");
        expect(sameValue(expanded, factored)).toBe(true);
        const off = `x^2+${a + b}x+${a * b + c + 1}`.replace(/\+-/g, "-");
        expect(sameValue(off, factored)).toBe(false);
      }),
      { numRuns: 60 },
    );
  });

  it("agrees with exact arithmetic on fractions (property)", () => {
    const n = fc.integer({ min: -50, max: 50 });
    const d = fc.integer({ min: 1, max: 30 });
    fc.assert(
      fc.property(n, d, fc.integer({ min: 2, max: 6 }), (p, q, k) => {
        expect(sameValue(`\\frac{${p * k}}{${q * k}}`, `\\frac{${p}}{${q}}`)).toBe(true);
        expect(sameValue(`\\frac{${p + 1}}{${q}}`, `\\frac{${p}}{${q}}`)).toBe(false);
      }),
      { numRuns: 100 },
    );
  });
});

describe("the expanded form", () => {
  it("wants no brackets left and like terms collected", () => {
    expect(verdict("x^2+x-6", "x^2+x-6", "expanded")).toBe("correct");
    expect(verdict("x^2-6+x", "x^2+x-6", "expanded")).toBe("correct");
    expect(verdict("(x+3)(x-2)", "x^2+x-6", "expanded")).toBe("wrong-form");
    expect(verdict("x(x+1)-6", "x^2+x-6", "expanded")).toBe("wrong-form");
    expect(verdict("x^2+3x-2x-6", "x^2+x-6", "expanded")).toBe("wrong-form");
    expect(verdict("x^2+x-5", "x^2+x-6", "expanded")).toBe("incorrect");
  });
});
