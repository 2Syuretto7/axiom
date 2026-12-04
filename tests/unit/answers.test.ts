/**
 * Every written question's stated answer, checked independently of the
 * person who wrote it, as Bedrock checks every question against real
 * Python. A computation is worked out by Compute Engine, a formula by the
 * truth-table code, a word by the word marker, and each option of a
 * choice is held to what the question asks: the right ones right, and
 * every wrong one wrong.
 *
 * Run one batch while writing it: ANSWER_BATCH=foundations-2 npx vitest
 * run tests/unit/answers.test.ts
 */
import { ComputeEngine } from "@cortex-js/compute-engine";
import { describe, expect, it } from "vitest";
import type { AnswerSpec } from "@/lib/assess/answers";
import { checkAnswer } from "@/lib/assess/check";
import { parseFormula, tryParseFormula } from "@/lib/assess/logic/formula";
import { entails, equivalent, evaluate, letters, rows } from "@/lib/assess/logic/truth-table";
import { normaliseWord } from "@/lib/assess/word";
import { loadContent, type ItemInfo } from "@/lib/content/load";

const content = loadContent();
const batch = process.env.ANSWER_BATCH?.trim() || undefined;
const items = content.items.filter(
  (i) => !batch || content.concepts.get(i.concept)?.batch === batch,
);

const ce = new ComputeEngine();

/** A formula's value as a number, by Compute Engine, or null if it is not a plain number. */
function valueOf(latex: string): number | null {
  const v = ce.parse(latex.replace(/\{,\}/g, "")).N().valueOf();
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

const close = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

/** Every whole number in a text, read as typeset: $1{,}200$ is 1200. */
const numbersIn = (text: string) =>
  [...text.replace(/\{,\}/g, "").matchAll(/\d+/g)].map((m) => Number(m[0]));

const NUMBER_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];

/** The formula inside a math span, or null when the text is not a single one. */
const formulaOf = (option: string) => /^\$([^$]+)\$$/.exec(option.trim())?.[1] ?? null;

const of = <K extends AnswerSpec["kind"]>(kind: K) =>
  items.filter(
    (i): i is ItemInfo & { answer: Extract<AnswerSpec, { kind: K }> } => i.answer.kind === kind,
  );

it(`finds questions to check${batch ? ` in ${batch}` : ""}`, () => {
  // A file that does not load would leave its questions unchecked.
  expect(content.problems).toEqual([]);
  expect(items.length).toBeGreaterThan(batch ? 20 : 400);
});

describe("typed answers", () => {
  const typed = of("expression");

  it.each(typed.map((i) => [i.id, i] as const))(
    "%s: its stated answer is right by its own marker, in the form it asks for",
    (_id, item) => {
      const spec = item.answer;
      const result = checkAnswer(spec, { kind: "expression", latex: spec.expected });
      expect(result.correct, `${item.id}: ${spec.expected}`).toBe(true);
      for (const w of item.wrong ?? []) {
        expect(checkAnswer(spec, { kind: "expression", latex: w }).correct, w).toBe(false);
      }
    },
  );

  /** A question that is only a computation: "What is $18 - 2 \times 5$?". */
  const COMPUTE =
    /^(?:What is|Work out|Without multiplying out, find|Find) \$([^$]+)\$(?:\?| by | in your head|\.)/;
  const ARITHMETIC = /^[\d\s+\-()^{},.]*(?:(?:\\times|\\div|\\cdot|\\frac)[\d\s+\-()^{},.]*)*$/;
  const computations = typed.filter((i) => {
    const m = COMPUTE.exec(i.prompt.trim());
    return m !== null && ARITHMETIC.test(m[1]);
  });

  it("finds the computations", () => {
    if (!batch) expect(computations.length).toBeGreaterThan(40);
  });

  it.each(computations.map((i) => [i.id, i] as const))(
    "%s: its answer is what Compute Engine works out",
    (_id, item) => {
      const formula = COMPUTE.exec(item.prompt.trim())![1];
      const worked = valueOf(formula);
      const stated = valueOf(item.answer.expected);
      expect(worked, formula).not.toBeNull();
      expect(close(stated!, worked!), `${formula} = ${worked}, not ${stated}`).toBe(true);
    },
  );

  it.each(typed.map((i) => [i.id, i] as const))(
    "%s: its worked solution reaches the stated answer",
    (_id, item) => {
      const expected = item.answer.expected.trim();
      const solution = item.solution.replace(/\{,\}/g, "");
      if (/^-?\d+$/.test(expected)) {
        const n = Number(expected);
        const words = n === 0 ? ["zero", "none", "neither", "no"] : [NUMBER_WORDS[n]];
        const said =
          numbersIn(solution).includes(Math.abs(n)) ||
          words.some((w) => w && new RegExp(`\\b${w}\\b`, "i").test(solution));
        expect(said, `${item.id}: the solution never says ${expected}`).toBe(true);
      } else {
        // A formula: some part of a formula in the solution is marked right, in any form.
        const spans = [...solution.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
        const pieces = spans.flatMap((s) => s.split(/=|\\approx|\\le|\\ge|<|>/));
        const any = { ...item.answer, form: "any" as const };
        const said = pieces.some(
          (p) => p.trim() !== "" && checkAnswer(any, { kind: "expression", latex: p }).correct,
        );
        expect(said, `${item.id}: the solution never shows ${expected}`).toBe(true);
      }
    },
  );
});

describe("word answers", () => {
  it.each(of("word").map((i) => [i.id, i] as const))(
    "%s: the term and every accepted form are marked right, and the solution names one",
    (_id, item) => {
      const spec = item.answer;
      for (const text of [spec.expected, ...spec.accept]) {
        expect(checkAnswer(spec, { kind: "word", text }).correct, text).toBe(true);
      }
      // Every word of the term or of an accepted form, so "the commutative law and the
      // associative law" names "commutative and associative".
      const solution = normaliseWord(item.solution.replace(/[*_]/g, ""));
      const named = [spec.expected, ...spec.accept].some((t) =>
        normaliseWord(t)
          .split(" ")
          .filter((w) => w !== "and" && w !== "or")
          .every((w) =>
            new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(solution),
          ),
      );
      expect(named, `${item.id}: the solution never names ${spec.expected}`).toBe(true);
    },
  );
});

describe("choices", () => {
  const choices = of("choice");

  it.each(choices.map((i) => [i.id, i] as const))(
    "%s: no wrong option says the same as a right one",
    (_id, item) => {
      const { options, correct } = item.answer;
      expect(correct.every((c) => c >= 0 && c < options.length)).toBe(true);
      expect(new Set(options.map(normaliseWord)).size, "options repeat").toBe(options.length);
      const right = correct.map((c) => options[c]);
      const wrong = options.filter((_, i) => !correct.includes(i));
      for (const w of wrong) {
        for (const r of right) {
          const [fw, fr] = [formulaOf(w), formulaOf(r)];
          if (fw && fr) {
            const [lw, lr] = [tryParseFormula(fw), tryParseFormula(fr)];
            if (lw.ok && lr.ok && /[A-Z]/.test(fw + fr)) {
              expect(equivalent(lw.formula, lr.formula), `${w} and ${r} are equivalent`).toBe(
                false,
              );
              continue;
            }
            const [vw, vr] = [valueOf(fw), valueOf(fr)];
            if (vw !== null && vr !== null && !/\\times|\^/.test(fw + fr)) {
              expect(close(vw, vr), `${w} and ${r} are equal`).toBe(false);
            }
          }
        }
      }
    },
  );

  /** Options that are formulas of logic, read with the parser. */
  const logicOptions = (item: (typeof choices)[number]) =>
    item.answer.options.map((o) => {
      const f = formulaOf(o);
      return f ? parseFormula(f) : null;
    });

  const asks = (pattern: RegExp) => choices.filter((i) => pattern.test(i.prompt));

  it.each(
    asks(/^The premises? (?:is|are) .*Which conclusion follows validly\?/).map(
      (i) => [i.id, i] as const,
    ),
  )("%s: exactly the right options follow, by truth table", (_id, item) => {
    const premises = [...item.prompt.split("Which")[0].matchAll(/\$([^$]+)\$/g)].map((m) =>
      parseFormula(m[1]),
    );
    logicOptions(item).forEach((f, i) => {
      expect(f, item.answer.options[i]).not.toBeNull();
      expect(entails(premises, f!).valid, item.answer.options[i]).toBe(
        item.answer.correct.includes(i),
      );
    });
  });

  it.each(asks(/is invalid\. Which world shows it\?/).map((i) => [i.id, i] as const))(
    "%s: exactly the right worlds are counterexamples",
    (_id, item) => {
      const [premisesText, conclusionText] = item.prompt.split(" to ");
      const premises = [...premisesText.matchAll(/\$([^$]+)\$/g)].map((m) => parseFormula(m[1]));
      const conclusion = parseFormula(/\$([^$]+)\$/.exec(conclusionText)![1]);
      item.answer.options.forEach((o, i) => {
        const world = Object.fromEntries(
          [...o.matchAll(/\$([A-Z])\$ (true|false)/g)].map((m) => [m[1], m[2] === "true"]),
        );
        const counter = premises.every((p) => evaluate(p, world)) && !evaluate(conclusion, world);
        expect(counter, o).toBe(item.answer.correct.includes(i));
      });
    },
  );

  it.each(
    asks(
      /^(?:\$[A-Z]\$ (?:is|are)|\$[A-Z]\$ and \$[A-Z]\$ are).*What is the truth value of \$/,
    ).map((i) => [i.id, i] as const),
  )("%s: the right option is the formula's value in the world given", (_id, item) => {
    const both = /\$([A-Z])\$ and \$([A-Z])\$ are both (true|false)/.exec(item.prompt);
    const world: Record<string, boolean> = both
      ? { [both[1]]: both[3] === "true", [both[2]]: both[3] === "true" }
      : Object.fromEntries(
          [...item.prompt.matchAll(/\$([A-Z])\$ is (true|false)/g)].map((m) => [
            m[1],
            m[2] === "true",
          ]),
        );
    const f = parseFormula(/truth value of \$([^$]+)\$/.exec(item.prompt)![1]);
    const right = item.answer.options[item.answer.correct[0]];
    expect(right).toBe(evaluate(f, world) ? "True" : "False");
  });

  it.each(asks(/^Which of these is divisible by \$(\d+)\$\?/).map((i) => [i.id, i] as const))(
    "%s: exactly the right options divide",
    (_id, item) => {
      const d = Number(/divisible by \$(\d+)\$/.exec(item.prompt)![1]);
      item.answer.options.forEach((o, i) => {
        const n = valueOf(formulaOf(o)!)!;
        expect(n % d === 0, o).toBe(item.answer.correct.includes(i));
      });
    },
  );

  it.each(
    asks(/^What is the prime factorisation of \$([\d{},]+)\$\?/).map((i) => [i.id, i] as const),
  )("%s: only the right option is a product of primes equal to the number", (_id, item) => {
    const n = numbersIn(/factorisation of \$([^$]+)\$/.exec(item.prompt)![1])[0];
    const prime = (p: number) =>
      p > 1 && Array.from({ length: p - 2 }, (_, k) => k + 2).every((d) => p % d !== 0);
    item.answer.options.forEach((o, i) => {
      const factors = formulaOf(o)!
        .split("\\times")
        .map((t) => t.trim().split("^").map(Number));
      const isFactorisation =
        factors.every(([p]) => prime(p)) &&
        factors.reduce((v, [p, e]) => v * p ** (e ?? 1), 1) === n;
      expect(isFactorisation, o).toBe(item.answer.correct.includes(i));
    });
  });
});

describe("truth tables and validity", () => {
  it.each(of("truth-table").map((i) => [i.id, i] as const))(
    "%s: the formula reads, and the solution agrees where it speaks of every row",
    (_id, item) => {
      const f = parseFormula(item.answer.formula);
      const column = rows(letters(f)).map((v) => evaluate(f, v));
      if (/true in every row/i.test(item.solution)) expect(column.every(Boolean)).toBe(true);
      if (/false in every row/i.test(item.solution.split(".")[0]))
        expect(column.some(Boolean)).toBe(false);
    },
  );

  it.each(of("validity").map((i) => [i.id, i] as const))(
    "%s: the solution's verdict is the truth table's",
    (_id, item) => {
      const valid = entails(
        item.answer.premises.map(parseFormula),
        parseFormula(item.answer.conclusion),
      ).valid;
      const verdict = /\*\*(in)?valid/i.exec(item.solution);
      expect(verdict, `${item.id}: the solution gives no verdict`).not.toBeNull();
      expect(verdict![1] === undefined, item.id).toBe(valid);
    },
  );
});

describe("Fitch proofs", () => {
  // No question asks for a Fitch proof yet; any that comes is held to this.
  const fitch = of("fitch");
  it("finds every Fitch question (none is written yet)", () => {
    expect(fitch.every((i) => i.answer.kind === "fitch")).toBe(true);
  });
  it.each(fitch.map((i) => [i.id, i] as const))(
    "%s: the goal follows from the premises, by truth table, so a proof exists",
    (_id, item) => {
      const premises = item.answer.premises.map(parseFormula);
      expect(entails(premises, parseFormula(item.answer.goal)).valid, item.id).toBe(true);
    },
  );
});
