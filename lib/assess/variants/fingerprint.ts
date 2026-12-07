/**
 * Telling questions apart. Every served question is fingerprinted, so none
 * is served twice, and an AI-written variant too close to one already seen
 * is turned away.
 */
import { createHash } from "node:crypto";
import type { AnswerSpec } from "@/lib/assess/answers";

/**
 * What a formula says, read aloud: its operators and connectives become
 * words, so $P \land Q$ and $P \lor Q$, $(2 + 3) \times 4$ and
 * $2 + 3 \times 4$, or $A \cup B$ and $A \cap B$, are different questions. Spacing and sizing commands
 * say nothing and are dropped with the rest of the typesetting.
 */
const SPOKEN: Array<[RegExp, string]> = [
  [/\\(land|wedge)(?![a-zA-Z])/g, " and "],
  [/\\(lor|vee)(?![a-zA-Z])/g, " or "],
  [/\\(neg|lnot)(?![a-zA-Z])/g, " not "],
  [/\\(to|rightarrow|implies)(?![a-zA-Z])/g, " implies "],
  [/\\(leftrightarrow|iff)(?![a-zA-Z])/g, " iff "],
  [/\\(times|cdot)(?![a-zA-Z])/g, " times "],
  [/\\div(?![a-zA-Z])/g, " over "],
  [/\\(le|leq)(?![a-zA-Z])/g, " atmost "],
  [/\\(ge|geq)(?![a-zA-Z])/g, " atleast "],
  [/\\mid(?![a-zA-Z])/g, " divides "],
  [/\\cup(?![a-zA-Z])/g, " union "],
  [/\\cap(?![a-zA-Z])/g, " intersect "],
  [/\\setminus(?![a-zA-Z])/g, " without "],
  [/\\subsetneq(?![a-zA-Z])/g, " propersubset "],
  [/\\subseteq(?![a-zA-Z])/g, " subset "],
  [/\\notin(?![a-zA-Z])/g, " notin "],
  [/\\in(?![a-zA-Z])/g, " in "],
  [/\\not(?![a-zA-Z])/g, " not "],
  [/\+/g, " plus "],
  [/-/g, " minus "],
  [/=/g, " equals "],
  [/</g, " less "],
  [/>/g, " greater "],
  [/\^/g, " power "],
  [/\(/g, " open "],
  [/\)/g, " close "],
];

const spoken = (formula: string) => SPOKEN.reduce((s, [from, to]) => s.replace(from, to), formula);

/** The words and numbers of a question, without its typesetting. */
export function words(text: string): string[] {
  return (
    text
      // A thousands separator is typesetting: $1{,}200$ is 1200.
      .replace(/\{,\}/g, "")
      .replace(/\$([^$]*)\$/g, (_, formula: string) => ` ${spoken(formula)} `)
      .toLowerCase()
      .replace(/\\[a-z]+/g, " ")
      .match(/[a-z0-9]+/g) ?? []
  );
}

/**
 * The same question gives the same fingerprint, however it is typeset and
 * in whatever order its options are listed.
 */
export function fingerprint(prompt: string, answer: AnswerSpec): string {
  const options =
    answer.kind === "choice" ? answer.options.map((o) => words(o).join(" ")).sort() : [];
  const text = [words(prompt).join(" "), ...options].join("|");
  return createHash("sha256").update(text).digest("hex").slice(0, 32);
}

function shingles(text: string, n = 3): Set<string> {
  const w = words(text);
  const out = new Set<string>();
  if (w.length < n) out.add(w.join(" "));
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
}

/** How alike two questions read, from 0 to 1: the overlap of their three-word runs. */
export function similarity(a: string, b: string): number {
  const x = shingles(a);
  const y = shingles(b);
  let shared = 0;
  for (const s of x) if (y.has(s)) shared++;
  const union = x.size + y.size - shared;
  return union === 0 ? 1 : shared / union;
}

/**
 * At or above this, an AI-written variant is a near copy, not a new question:
 * a long question with one name or one number changed still scores about 0.8.
 */
export const TOO_CLOSE = 0.7;

export const tooClose = (a: string, b: string) => similarity(a, b) >= TOO_CLOSE;
