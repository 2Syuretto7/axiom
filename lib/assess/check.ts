/**
 * Marks an answer exactly, by code, for every item kind that can be marked
 * that way. Runs on the server only: the browser never sees expected answers.
 */
import "server-only";
import type { Answer, AnswerSpec, CheckResult } from "./answers";
import { checkExpression } from "./expression";
import { checkProof } from "./logic/fitch";
import { parseFormula } from "./logic/formula";
import { entails, evaluate, letters, wrongRows } from "./logic/truth-table";
import { checkWord } from "./word";

export class AnswerKindMismatch extends Error {}
/** Written answers are graded against a rubric (lib/assess/grade.ts), never here. */
export class NeedsGrader extends Error {}

export function checkAnswer(spec: AnswerSpec, answer: Answer): CheckResult {
  if (spec.kind !== answer.kind) throw new AnswerKindMismatch(`Expected a ${spec.kind} answer`);

  switch (spec.kind) {
    case "expression": {
      const a = answer as Extract<Answer, { kind: "expression" }>;
      const r = checkExpression(a.latex, spec);
      return {
        correct: r.verdict === "correct",
        score: r.verdict === "correct" ? 1 : 0,
        message: r.message,
      };
    }

    case "word": {
      const a = answer as Extract<Answer, { kind: "word" }>;
      const r = checkWord(a.text, spec);
      return {
        correct: r.verdict === "correct",
        score: r.verdict === "correct" ? 1 : 0,
        message: r.message,
      };
    }

    case "choice": {
      const a = answer as Extract<Answer, { kind: "choice" }>;
      const chosen = new Set(a.selected);
      const right = new Set(spec.correct);
      if (chosen.size === 0)
        return { correct: false, score: 0, message: "Choose an answer first." };
      const correct = chosen.size === right.size && [...chosen].every((i) => right.has(i));
      if (correct) return { correct, score: 1, message: "Correct." };
      const message =
        right.size > 1
          ? "Not yet. Choose every option that is true, and only those."
          : "Not yet. That is not the answer.";
      return { correct, score: 0, message };
    }

    case "truth-table": {
      const a = answer as Extract<Answer, { kind: "truth-table" }>;
      const f = parseFormula(spec.formula);
      const rowsCount = 2 ** letters(f).length;
      if (a.column.length !== rowsCount) {
        return { correct: false, score: 0, message: `Fill in all ${rowsCount} rows first.` };
      }
      const wrong = wrongRows(f, a.column);
      if (wrong.length === 0)
        return { correct: true, score: 1, message: "Correct.", wrongRows: [] };
      return {
        correct: false,
        score: (rowsCount - wrong.length) / rowsCount,
        message:
          wrong.length === 1
            ? "Not yet. One row is wrong."
            : `Not yet. ${wrong.length} rows are wrong.`,
        wrongRows: wrong,
      };
    }

    case "validity": {
      const a = answer as Extract<Answer, { kind: "validity" }>;
      const premises = spec.premises.map(parseFormula);
      const conclusion = parseFormula(spec.conclusion);
      const truth = entails(premises, conclusion);
      if (a.valid !== truth.valid) {
        return {
          correct: false,
          score: 0,
          message: "Not yet. Look again at whether a counterexample exists.",
        };
      }
      if (truth.valid)
        return {
          correct: true,
          score: 1,
          message: "Correct. No row makes the premises true and the conclusion false.",
        };
      const row = a.counterexample;
      const names = letters(...premises, conclusion);
      if (!row || !names.every((n) => n in row)) {
        return {
          correct: false,
          score: 0.5,
          message: "Right that it is invalid. Now give a row that shows it.",
        };
      }
      const shows = premises.every((p) => evaluate(p, row)) && !evaluate(conclusion, row);
      return shows
        ? { correct: true, score: 1, message: "Correct, and your row shows it." }
        : {
            correct: false,
            score: 0.5,
            message:
              "Right that it is invalid, but in that row the premises are not all true with the conclusion false.",
          };
    }

    case "fitch": {
      const a = answer as Extract<Answer, { kind: "fitch" }>;
      const result = checkProof(a.lines, {
        premises: spec.premises.map(parseFormula),
        goal: parseFormula(spec.goal),
        rules: spec.rules,
      });
      if (result.complete)
        return { correct: true, score: 1, message: "Correct. Every line follows.", lineIssues: [] };
      const first = result.issues[0];
      const message = first.line === 0 ? first.message : `Line ${first.line}: ${first.message}`;
      return { correct: false, score: 0, message, lineIssues: result.issues };
    }

    case "written":
      throw new NeedsGrader("Written answers are graded against their rubric");
  }
}

/** Marks an exact item, in the shape the practice store records. */
export function exactMark(key: { answer: AnswerSpec }, answer: Answer) {
  return { result: checkAnswer(key.answer, answer), grader: "exact" as const };
}
