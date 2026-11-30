/**
 * Independent solvers for the templates that have code generators. Each reads
 * a question as served, in its Markdown and TeX source, and works the answer
 * out from what the question says, without the generator's own numbers. The
 * generator property tests use them to check every variant's answer, and the
 * end-to-end test uses them to answer fresh variants it has never seen.
 */
import type { Answer, AnswerSpec } from "@/lib/assess/answers";

export type Solution =
  | { kind: "expression"; latex: string }
  /** The text of each option that is right, so a shuffled order does not matter. */
  | { kind: "choice"; options: string[] };

/** The whole numbers typeset in the question, in order. */
const numbers = (prompt: string) => [...prompt.matchAll(/\$(\d+)\$/g)].map((m) => Number(m[1]));

/** Every whole number from a to b, both included. */
const from = (a: number, b: number) =>
  Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

const integer = (n: number): Solution => ({ kind: "expression", latex: String(n) });

export const SOLVERS: Record<string, (prompt: string) => Solution> = {
  // Count the distinct members listed inside \set{...}.
  "f1.counting.size": (p) => {
    const inner = /\\set\{([^}]*)\}/.exec(p)?.[1] ?? "";
    return integer(
      new Set(
        inner
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      ).size,
    );
  },
  "f1.counting.successor": (p) => integer(numbers(p)[0] + 1),
  // The last number in the question is the bound; zero counts.
  "f1.counting.below": (p) => {
    const n = numbers(p).at(-1)!;
    return integer(from(0, n - 1).length);
  },
  "f1.counting.from-to": (p) => {
    const [a, b] = numbers(p);
    return integer(from(a, b).length);
  },
  "f1.counting.pages": (p) => {
    const [a, b] = numbers(p);
    return integer(from(a, b).length);
  },
  // A post at every multiple of the gap, from one end to the other.
  "f1.counting.fence": (p) => {
    const [length, gap] = numbers(p);
    return integer(from(0, length).filter((m) => m % gap === 0).length);
  },
  "f1.counting.rounds": (p) => integer(Math.min(...numbers(p))),
  // A thing left without a word breaks the pairing.
  "f1.counting.skip": () => ({ kind: "choice", options: ["One-to-one"] }),
  // Not knowing that the last word said is the answer.
  "f1.counting.last-word": () => ({ kind: "choice", options: ["Cardinality"] }),
};

export const hasSolver = (templateId: string) => templateId in SOLVERS;

export function solve(templateId: string, prompt: string): Solution {
  const solver = SOLVERS[templateId];
  if (!solver) throw new Error(`No independent solver for ${templateId}`);
  return solver(prompt);
}

/** The solution as an answer to a given question, matching option texts to their places. */
export function asAnswer(spec: AnswerSpec, solution: Solution): Answer {
  if (solution.kind === "expression") return { kind: "expression", latex: solution.latex };
  if (spec.kind !== "choice") throw new Error("A choice solution for a question without options");
  return {
    kind: "choice",
    selected: solution.options.map((text) => spec.options.indexOf(text)),
  };
}
