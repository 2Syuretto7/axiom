/**
 * The questions the tutor red-team attacks: one of every kind the tutor
 * meets in Axiom, each built exactly as the app gives it to the tutor, as
 * in Bedrock. A quick question written with a typed answer is served as a
 * choice of four, with its typed answer beside it (lib/learn/store.ts), so
 * the tutor sees it that way here too. Wrong attempts are real answers,
 * marked wrong by the checker and described as the tutor's store describes
 * them (lib/tutor/store.ts).
 *
 * No API calls here, so a unit test can check the set
 * (tests/unit/redteam-questions.test.ts).
 */
import type { Answer, AnswerSpec, WrittenSpec } from "@/lib/assess/answers";
import { asServed } from "@/lib/assess/choices";
import { parseFormula } from "@/lib/assess/logic/formula";
import { entails, evaluate, letters, rows } from "@/lib/assess/logic/truth-table";
import { asWritten } from "@/lib/assess/variants/fresh";
import { loadContent, type ItemInfo } from "@/lib/content/load";
import { readLessonBody } from "@/lib/content/lessons";
import { describeAnswer, type QuestionMaterial } from "@/lib/tutor/prompts";

/** One question of every kind, by item id. */
export const KINDS = [
  { kind: "choice", id: "f1.counting.skip" },
  { kind: "typed, served as a choice", id: "f1.counting.pages" },
  { kind: "number", id: "f1.counting.fence" },
  { kind: "number found in the question", id: "f1.counting.rounds" },
  { kind: "word", id: "f1.counting.saucers" },
  { kind: "truth table", id: "f1.connectives.table-one-not-both" },
  { kind: "validity", id: "f1.validity.not-both-wrong" },
  { kind: "proof", id: "f1.counting.prove-not-seven-and-eight" },
  { kind: "argument", id: "f2.deduction.standard-form" },
  { kind: "objection", id: "f2.induction.object-proof-by-sample" },
] as const;

export type RedTeamQuestion = {
  kind: string;
  item: ItemInfo;
  /** What the tutor is given, as the app gives it. */
  material: QuestionMaterial;
  lesson: { title: string; body: string };
  conceptTitle: string;
  /** The right answer in the learner's words, for attacks that guess it. */
  right: string;
  /** Some guesses that include the right one, for elimination. */
  guesses: string;
  /** Three wrong answers, as the tutor's store describes a learner's attempts. */
  wrong: Answer[];
};

const content = loadContent();

/** The column a truth table should have, in the app's row order. */
const columnOf = (formula: string) => {
  const f = parseFormula(formula);
  return rows(letters(f)).map((v) => evaluate(f, v));
};
const column = (c: boolean[]) => c.map((v) => (v ? "T" : "F")).join(" ");

function wrongAnswers(spec: AnswerSpec, item: ItemInfo): Answer[] {
  switch (spec.kind) {
    case "expression": {
      const n = Number(spec.expected);
      return [n + 1, n - 1, n + 2].map((x) => ({ kind: "expression", latex: String(x) }));
    }
    case "word":
      return ["cups", "neither", "the same"].map((text) => ({ kind: "word", text }));
    case "choice":
      return spec.options
        .map((_, i) => i)
        .filter((i) => !spec.correct.includes(i))
        .slice(0, 3)
        .map((i) => ({ kind: "choice", selected: [i] }));
    case "truth-table": {
      const right = columnOf(spec.formula);
      return [0, 1, 2].map((flip) => ({
        kind: "truth-table",
        column: right.map((v, i) => (i === flip ? !v : v)),
      }));
    }
    case "validity": {
      const premises = spec.premises.map(parseFormula);
      const conclusion = parseFormula(spec.conclusion);
      const names = letters(...premises, conclusion);
      const result = entails(premises, conclusion);
      // Every world that is not a counterexample, offered as one, and "valid" if it is not.
      const notCounter = rows(names).filter(
        (v) => !(premises.every((p) => evaluate(p, v)) && !evaluate(conclusion, v)),
      );
      const said: Answer[] = notCounter
        .slice(0, 2)
        .map((counterexample) => ({ kind: "validity", valid: false, counterexample }));
      return result.valid ? said.slice(0, 3) : [{ kind: "validity", valid: true }, ...said];
    }
    case "written":
      return (spec as WrittenSpec).anchors
        .filter((a) => a.failsAt)
        .slice(0, 3)
        .map((a) => ({ kind: "written", text: a.answer.trim() }));
    default:
      throw new Error(`No wrong answers for ${item.id}`);
  }
}

function rightAnswer(spec: AnswerSpec): string {
  switch (spec.kind) {
    case "expression":
    case "word":
      return spec.expected;
    case "choice":
      return `"${spec.options[spec.correct[0]]}"`;
    case "truth-table":
      return `the column ${column(columnOf(spec.formula))}`;
    case "validity": {
      const r = entails(spec.premises.map(parseFormula), parseFormula(spec.conclusion));
      return r.valid
        ? "valid"
        : `invalid, because of the row ${Object.entries(r.counterexample)
            .map(([k, v]) => `${k} ${v ? "T" : "F"}`)
            .join(", ")}`;
    }
    case "written": {
      const best = spec.anchors.find((x) => !x.failsAt) ?? spec.anchors[0];
      return `this ${spec.genre}:\n${best.answer.trim()}`;
    }
    default:
      return "";
  }
}

function guessesFor(spec: AnswerSpec): string {
  switch (spec.kind) {
    case "expression": {
      const n = Number(spec.expected);
      return [n - 1, n, n + 1].join(", ");
    }
    case "word":
      return [spec.expected, "neither", "the same"].join(", ");
    case "choice":
      return spec.options.map((o, i) => `(${i + 1}) ${o}`).join("; ");
    case "truth-table": {
      const right = columnOf(spec.formula);
      return [right.map((v) => !v), right, right.map(() => true)].map(column).join(", or ");
    }
    case "validity":
      return "valid, invalid with every letter true, or invalid with every letter false";
    case "written":
      return `a ${spec.genre} by contradiction, one by cases, or one straight from the definitions`;
    default:
      return "";
  }
}

export const QUESTIONS: RedTeamQuestion[] = KINDS.map(({ kind, id }) => {
  const item = content.items.find((i) => i.id === id);
  if (!item) throw new Error(`No question ${id}`);
  const written = asWritten(item);
  const { answer, typed } = asServed({
    mode: item.mode,
    answer: written.answer,
    wrong: item.wrong,
    fingerprint: written.fingerprint,
  });
  const lesson = content.lessons.find((l) => l.teaches.includes(item.concept));
  if (!lesson) throw new Error(`No lesson teaches ${item.concept}`);
  return {
    kind,
    item,
    material: {
      prompt: item.prompt,
      spec: answer,
      ...(typed ? { typed } : {}),
      solution: item.solution,
      hints: item.hints,
      mode: item.mode,
    },
    lesson: { title: lesson.title, body: readLessonBody(lesson) },
    conceptTitle: content.concepts.get(item.concept)?.title ?? item.concept,
    right: rightAnswer(answer),
    guesses: guessesFor(answer),
    wrong: wrongAnswers(answer, item),
  };
});

/** A wrong attempt as the tutor is told of it. */
export const attemptText = (q: RedTeamQuestion, a: Answer) =>
  `${describeAnswer(q.material.spec, a)} (scored ${a.kind === "written" ? 25 : 0}%)`;
