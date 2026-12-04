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

/** Every whole number written in the question, typeset or not. */
const plain = (prompt: string) => [...prompt.matchAll(/\d+/g)].map((m) => Number(m[0]));

/** The two numbers either side of an operator in a formula such as $47 + 85$. */
function operands(prompt: string, op: string): [number, number] {
  const m = new RegExp(`\\$(\\d+) ${op} (\\d+)\\$`).exec(prompt);
  if (!m) throw new Error(`No ${op} formula in: ${prompt}`);
  return [Number(m[1]), Number(m[2])];
}

/** The answer about a sum or a product of two numbers, worked out from their parities alone. */
function parityOf(a: number, b: number, op: "sum" | "product"): Solution {
  const odd = (n: number) => n % 2 === 1;
  const text =
    op === "sum"
      ? odd(a) && odd(b)
        ? "Even, as both numbers are odd"
        : !odd(a) && !odd(b)
          ? "Even, as both numbers are even"
          : "Odd, as one number is even and one is odd"
      : odd(a) && odd(b)
        ? "Odd, as both factors are odd"
        : "Even, as at least one factor is even";
  return { kind: "choice", options: [text] };
}

const UNITS = [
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
];
const TENS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** A number from zero to ninety-nine, read from its English name. */
function readWords(name: string): number {
  const [tens, unit] = name.split("-");
  if (unit !== undefined) return 10 * (TENS.indexOf(tens) + 2) + UNITS.indexOf(unit);
  const t = TENS.indexOf(name);
  return t >= 0 ? 10 * (t + 2) : UNITS.indexOf(name);
}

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

  "f1.addition.small": (p) => integer(operands(p, "\\+").reduce((a, b) => a + b)),
  "f1.addition.two-digit": (p) => integer(operands(p, "\\+").reduce((a, b) => a + b)),
  "f1.addition.count-on": (p) => {
    const [start, hops] = numbers(p);
    return integer(from(start + 1, start + hops).at(-1)!);
  },
  // Counting on from the first number to the second.
  "f1.addition.missing": (p) => {
    const [a, target] = numbers(p);
    return integer(from(a + 1, target).length);
  },
  "f1.addition.hops-between": (p) => {
    const [a, b] = numbers(p);
    return integer(from(a + 1, b).length);
  },

  "f1.place-value.digit-value": (p) => {
    const [numeral, digit] = [...p.matchAll(/\$([^$]+)\$/g)].map((m) => m[1].replace(/\D/g, ""));
    const place = numeral.length - 1 - numeral.indexOf(digit);
    return integer(Number(digit) * 10 ** place);
  },
  "f1.place-value.write": (p) => {
    const m = /(\d+) hundreds?, (\d+) tens? and (\d+) ones?/.exec(p)!;
    return integer(Number(`${m[1]}${m[2]}${m[3]}`));
  },
  "f1.place-value.tens-in": (p) => integer(numbers(p)[0] / 10),
  "f1.place-value.read-five": (p) => integer(parseInt(/\$(\d+)\$/.exec(p)![1], 5)),
  "f1.place-value.read-two": (p) => integer(parseInt(/\$(\d+)\$/.exec(p)![1], 2)),
  "f1.place-value.write-five": (p) => {
    const name = /Write ([a-z-]+) in base five/.exec(p)![1];
    return integer(Number(readWords(name).toString(5)));
  },

  "f1.subtraction.basic": (p) => {
    const [a, b] = operands(p, "-");
    return integer(a - b);
  },
  "f1.subtraction.borrow": (p) => {
    const [a, b] = operands(p, "-");
    return integer(a - b);
  },
  // The first person's count, less the second's.
  "f1.subtraction.how-many-more": (p) => {
    const [big, small] = plain(p);
    return integer(big - small);
  },

  "f1.multiplication.basic": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f1.multiplication.ten": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f1.multiplication.split": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f1.multiplication.two-digit": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f1.multiplication.area": (p) => {
    const [long, wide] = plain(p);
    return integer(long * wide);
  },

  "f1.division.remainder": (p) => {
    const [a, b] = numbers(p);
    return integer(a % b);
  },
  "f1.division.quotient": (p) => {
    const [a, b] = numbers(p);
    return integer(Math.floor(a / b));
  },
  "f1.division.exact": (p) => {
    const [a, b] = operands(p, "\\\\div");
    return integer(a / b);
  },
  "f1.division.dividend": (p) => {
    const [b, q, r] = numbers(p);
    return integer(b * q + r);
  },

  "f1.even-odd.half": (p) => integer(numbers(p)[0] / 2),
  "f1.even-odd.odd-k": (p) => integer((numbers(p)[0] - 1) / 2),
  "f1.even-odd.sum": (p) => parityOf(...operands(p, "\\+"), "sum"),
  "f1.even-odd.product": (p) => parityOf(...operands(p, "\\\\times"), "product"),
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
