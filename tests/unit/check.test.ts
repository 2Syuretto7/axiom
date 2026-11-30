import { describe, expect, it } from "vitest";
import { answerSchema, answerSpecSchema } from "@/lib/assess/answers";
import { AnswerKindMismatch, checkAnswer } from "@/lib/assess/check";

const spec = (s: unknown) => answerSpecSchema.parse(s);

describe("checking answers", () => {
  it("marks choices, including choose-all items", () => {
    const one = spec({ kind: "choice", options: ["a", "b", "c"], correct: [1] });
    expect(checkAnswer(one, { kind: "choice", selected: [1] }).correct).toBe(true);
    expect(checkAnswer(one, { kind: "choice", selected: [0] }).correct).toBe(false);
    expect(checkAnswer(one, { kind: "choice", selected: [] }).message).toMatch(/Choose an answer/);
    const all = spec({ kind: "choice", options: ["a", "b", "c"], correct: [0, 2] });
    expect(checkAnswer(all, { kind: "choice", selected: [2, 0] }).correct).toBe(true);
    expect(checkAnswer(all, { kind: "choice", selected: [0] }).message).toMatch(/every option/);
  });

  it("marks truth tables row by row, with partial credit", () => {
    const s = spec({ kind: "truth-table", formula: "P -> Q" });
    expect(
      checkAnswer(s, { kind: "truth-table", column: [true, false, true, true] }),
    ).toMatchObject({
      correct: true,
      score: 1,
    });
    expect(checkAnswer(s, { kind: "truth-table", column: [true, true, true, true] })).toMatchObject(
      {
        correct: false,
        score: 0.75,
        wrongRows: [1],
        message: "Not yet. One row is wrong.",
      },
    );
    expect(checkAnswer(s, { kind: "truth-table", column: [true] }).message).toMatch(/all 4 rows/);
  });

  it("marks validity, and asks for a row that shows invalidity", () => {
    const valid = spec({ kind: "validity", premises: ["P -> Q", "P"], conclusion: "Q" });
    expect(checkAnswer(valid, { kind: "validity", valid: true }).correct).toBe(true);
    expect(checkAnswer(valid, { kind: "validity", valid: false }).correct).toBe(false);
    const invalid = spec({ kind: "validity", premises: ["P -> Q", "Q"], conclusion: "P" });
    expect(checkAnswer(invalid, { kind: "validity", valid: false }).score).toBe(0.5);
    expect(
      checkAnswer(invalid, {
        kind: "validity",
        valid: false,
        counterexample: { P: false, Q: true },
      }).correct,
    ).toBe(true);
    expect(
      checkAnswer(invalid, { kind: "validity", valid: false, counterexample: { P: true, Q: true } })
        .correct,
    ).toBe(false);
  });

  it("marks proofs and names the first failing line", () => {
    const s = spec({ kind: "fitch", premises: ["P -> Q", "P"], goal: "Q" });
    const good = answerSchema.parse({
      kind: "fitch",
      lines: [
        { depth: 0, formula: "P -> Q", rule: "PR", cites: "" },
        { depth: 0, formula: "P", rule: "PR", cites: "" },
        { depth: 0, formula: "Q", rule: "->E", cites: "1, 2" },
      ],
    });
    expect(checkAnswer(s, good).correct).toBe(true);
    const bad = answerSchema.parse({
      kind: "fitch",
      lines: [
        { depth: 0, formula: "P -> Q", rule: "PR", cites: "" },
        { depth: 0, formula: "Q", rule: "∧E", cites: "1" },
      ],
    });
    const r = checkAnswer(s, bad);
    expect(r.correct).toBe(false);
    expect(r.message).toMatch(/^Line 2: ∧E needs a conjunction/);
  });

  it("marks algebra through the same door", () => {
    const s = spec({ kind: "expression", expected: "\\frac{12}{5}", form: "fraction" });
    expect(checkAnswer(s, { kind: "expression", latex: "\\frac{12}{5}" }).correct).toBe(true);
    expect(checkAnswer(s, { kind: "expression", latex: "2.4" }).message).toMatch(/lowest terms/);
  });

  it("refuses an answer of the wrong kind", () => {
    const s = spec({ kind: "truth-table", formula: "P" });
    expect(() => checkAnswer(s, { kind: "choice", selected: [0] })).toThrow(AnswerKindMismatch);
  });
});
