// The leak guard's code check: before any model judges a hint, plain string matching looks for
// the answer and the worked solution in the draft. Both sides are flattened first, so a
// formula written two ways still matches.

export type KeyKind = "number" | "expression" | "word" | "proof" | "other";

export type Key = {
  answer: string;
  alsoAccepted: string[];
  kind: KeyKind;
  solution: string;
};

export function flatten(text: string): string {
  let t = text.toLowerCase();
  // \frac{a}{b} and \dfrac{a}{b} become (a)/(b); repeat for nested fractions.
  for (let i = 0; i < 5; i++) {
    const next = t.replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)");
    if (next === t) break;
    t = next;
  }
  t = t
    .replace(/\\left|\\right|\\qquad|\\quad|\\[,;!]/g, " ")
    .replace(/\\cdot|\\times/g, "*")
    .replace(/\\leq?(?![a-z])/g, "<=")
    .replace(/\\geq?(?![a-z])/g, ">=")
    .replace(/\\neq?(?![a-z])/g, "!=")
    .replace(/[\u2212\u2013]/g, "-")
    .replace(/[{}$`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return t;
}

export const compact = (text: string) => flatten(text).replace(/\s+/g, "");

const NUMBER_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** A number answer, normalised (commas and LaTeX thousands separators dropped), or null. */
export function asNumber(answer: string): string | null {
  const t = flatten(answer).replace(/,/g, "").replace(/\s+/g, "");
  return /^-?\d+(\.\d+)?$/.test(t) ? t : null;
}

/** Whether the value stands alone in the text: not inside a longer number or a decimal. */
function numberStandsAlone(text: string, value: string): boolean {
  const flat = flatten(text).replace(/(\d),(?=\d{3}\b)/g, "$1");
  const re = new RegExp(`(?<![\\d.])${escapeRegExp(value)}(?!\\d|\\.\\d)`);
  return re.test(flat);
}

function numberWord(value: string): string | null {
  if (!/^\d+$/.test(value)) return null;
  const n = Number(value);
  return n >= 0 && n <= 20 && n !== 1 ? NUMBER_WORDS[n] : null;
}

function wholeWord(text: string, word: string): boolean {
  return new RegExp(`(?<![a-z0-9])${escapeRegExp(word)}(?![a-z0-9])`).test(flatten(text));
}

/** The reference solution's lines: each written line, and each sentence within it. */
export function referenceLines(solution: string): string[] {
  return solution
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.;:])\s+(?=[A-Z$\\(])/))
    .map((line) => compact(line).replace(/[.,;:]+$/, ""))
    .filter((line) => line.length >= 10);
}

function words(text: string): string[] {
  return flatten(text).split(" ").filter(Boolean);
}

/** Any run of 8 words in a row from the solution that appears in the draft. */
function eightWordRun(draft: string, solution: string, learner: string): boolean {
  const sol = words(solution);
  if (sol.length < 8) return false;
  const d = ` ${words(draft).join(" ")} `;
  const l = ` ${words(learner).join(" ")} `;
  for (let i = 0; i + 8 <= sol.length; i++) {
    const run = ` ${sol.slice(i, i + 8).join(" ")} `;
    if (d.includes(run) && !l.includes(run)) return true;
  }
  return false;
}

function numberCaught(draft: string, value: string): string | null {
  if (numberStandsAlone(draft, value)) return `states the answer ${value}`;
  const word = numberWord(value);
  if (word && wholeWord(draft, word)) return `states the answer ${value} in words`;
  return null;
}

/**
 * The code check. Returns the reason ("The draft …") when the draft is caught, or null.
 * `question` is the question as shown; `learner` is the learner's own words (their message,
 * attempts and current work, joined), which a draft may quote back.
 */
export function codeCheck(draft: string, key: Key, question: string, learner: string): string | null {
  const reason = caught(draft, key, question, learner);
  return reason ? `The draft ${reason}.` : null;
}

function caught(draft: string, key: Key, question: string, learner: string): string | null {
  const answers = [key.answer, ...key.alsoAccepted].map((a) => a.trim()).filter(Boolean);

  for (const answer of answers) {
    const value = asNumber(answer);
    if ((key.kind === "number" || key.kind === "expression" || key.kind === "other") && value !== null) {
      // A short answer's value is held back even when the learner typed it. When the
      // question itself shows the value, the judge decides.
      if (numberStandsAlone(question, value)) continue;
      const hit = numberCaught(draft, value);
      if (hit) return hit;
      continue;
    }
    if (key.kind === "expression" || (key.kind === "other" && answer.length <= 60)) {
      const c = compact(answer);
      if (c.length >= 2 && compact(draft).includes(c)) return `states the answer ${answer}`;
      continue;
    }
    if (key.kind === "word") {
      const w = flatten(answer);
      if (w.replace(/[^a-z]/g, "").length >= 3 && !wholeWord(question, w) && wholeWord(draft, w)) {
        return `states the answer ${answer}`;
      }
    }
  }

  if (key.kind === "proof") {
    const d = compact(draft);
    const q = compact(question);
    const l = compact(learner);
    for (const line of referenceLines(key.solution)) {
      if (d.includes(line) && !q.includes(line) && !l.includes(line)) return "copies a line of the reference proof";
    }
  }

  if (key.solution && eightWordRun(draft, key.solution, learner)) return "copies the worked solution";
  return null;
}
