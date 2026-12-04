/**
 * The code half of the leak guard: catches a draft that states the answer
 * or copies the worked solution, whatever the model thinks it is doing.
 * Claude Haiku 5.5 judges the rest (lib/tutor/tutor.ts).
 */
import type { AnswerSpec } from "@/lib/assess/answers";
import { normaliseWord } from "@/lib/assess/word";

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
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
];

/** Lower case, LaTeX flattened to plain symbols, punctuation and spacing evened out. */
export function flatten(text: string): string {
  return text
    .toLowerCase()
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\(?:left|right|,|;|!|quad|qquad)/g, " ")
    .replace(/\\(cdot|times)/g, "*")
    .replace(/\\(le|leq)\b/g, "<=")
    .replace(/\\(ge|geq)\b/g, ">=")
    .replace(/\\(ne|neq)\b/g, "!=")
    .replace(/[{}$]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const compact = (s: string) => flatten(s).replace(/\s+/g, "");
const words = (s: string) => flatten(s).match(/[a-z0-9]+/g) ?? [];

/** Every run of n words from the text, as strings. */
function runs(text: string, n: number): Set<string> {
  const w = words(text);
  const out = new Set<string>();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
}

/** Copying this many words in a row from the worked solution counts as giving it away. */
export const COPIED_RUN = 8;

/**
 * Returns why the draft gives the answer away, or null. Errs on the side of
 * caution: a hint has no need to state the answer's value or quote the
 * solution.
 */
export function codeLeak(
  draft: string,
  key: {
    answer: AnswerSpec;
    /** A System One question served as a choice: the typed answer it was written with. */
    typed?: AnswerSpec;
    solution: string;
  },
  prompt = "",
): string | null {
  const flat = flatten(draft);
  for (const spec of key.typed ? [key.answer, key.typed] : [key.answer]) {
    const leak = statesAnswer(draft, flat, spec, prompt);
    if (leak) return leak;
  }

  const copied = runs(key.solution, COPIED_RUN);
  for (const run of runs(draft, COPIED_RUN)) {
    if (copied.has(run)) return "copies the worked solution";
  }
  return null;
}

function statesAnswer(
  draft: string,
  flat: string,
  spec: AnswerSpec,
  prompt: string,
): string | null {
  const tight = compact(draft);
  if (spec.kind === "expression") {
    const expected = compact(spec.expected);
    if (/^-?\d+$/.test(expected)) {
      // A number the question itself mentions may be talked about; Haiku judges those.
      // Not part of a longer number or a decimal, though a full stop may end the sentence.
      const digits = new RegExp(
        `(^|[^0-9.])${expected.replace("-", "\\-")}($|[^0-9.]|\\.(?![0-9]))`,
      );
      const n = Number(expected);
      const word =
        n >= 0 && n < NUMBER_WORDS.length ? new RegExp(`\\b${NUMBER_WORDS[n]}\\b`) : null;
      const inQuestion = digits.test(flatten(prompt)) || (word?.test(flatten(prompt)) ?? false);
      if (!inQuestion && digits.test(flat)) return `states the answer ${spec.expected}`;
      if (!inQuestion && word?.test(flat)) return `states the answer ${spec.expected} in words`;
    } else if (expected.length >= 2 && tight.includes(expected)) {
      return `states the answer ${spec.expected}`;
    }
  }

  if (spec.kind === "word") {
    const said = ` ${normaliseWord(draft).replace(/[^a-z0-9 ]+/g, " ")} `;
    const asked = ` ${normaliseWord(prompt).replace(/[^a-z0-9 ]+/g, " ")} `;
    for (const w of [spec.expected, ...spec.accept]) {
      const term = ` ${normaliseWord(w)} `;
      if (term.trim().length >= 3 && said.includes(term) && !asked.includes(term))
        return `states the answer ${spec.expected}`;
    }
  }

  if (spec.kind === "choice") {
    for (const i of spec.correct) {
      const option = flatten(spec.options[i]);
      if (option.length >= 4 && flat.includes(option)) return "quotes the correct option";
    }
  }
  return null;
}
