/**
 * Generators for the fractions of Foundations 5: sharing as division, mixed
 * numbers, a fraction of an amount, equivalent fractions and lowest terms,
 * comparing over a common denominator, and adding, subtracting, multiplying
 * and dividing. Each works its answer out from the numbers chosen, in the
 * steps the lesson teaches, and gives it in lowest terms.
 */
import type { AnswerSpec } from "@/lib/assess/answers";
import type { Rng } from "../random";
import type { Generator } from "../types";
import { integer } from "../foundations-1/shared";

const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

/** n/d in lowest terms, as [numerator, denominator]. */
const lowest = (n: number, d: number): [number, number] => {
  const g = gcd(n, d);
  return [n / g, d / g];
};

/** A fraction as the lessons typeset it: a whole number when the denominator is 1. */
const tex = (n: number, d: number) => (d === 1 ? String(n) : `\\frac{${n}}{${d}}`);

/** The answer as a fraction in lowest terms. */
const fraction = (n: number, d: number): AnswerSpec => {
  const [p, q] = lowest(n, d);
  return { kind: "expression", expected: tex(p, q), form: "fraction" };
};

/** "$\frac{3}{4}$", for prose. */
const show = (n: number, d: number) => `$${tex(n, d)}$`;

/** ", which is $\frac{3}{4}$" when n/d simplifies, and nothing when it is already in lowest terms. */
const simplified = (n: number, d: number) => {
  const [p, q] = lowest(n, d);
  return q === d ? "" : `, which is $${tex(p, q)}$ in lowest terms`;
};

/** A proper fraction in lowest terms, with denominator from lo to hi. */
function proper(rng: Rng, lo: number, hi: number): [number, number] {
  const d = rng.int(lo, hi);
  let n = rng.int(1, d - 1);
  while (gcd(n, d) !== 1) n = rng.int(1, d - 1);
  return [n, d];
}

/** Two proper fractions in lowest terms with different denominators. */
function pair(rng: Rng, lo: number, hi: number): [[number, number], [number, number]] {
  const first = proper(rng, lo, hi);
  let second = proper(rng, lo, hi);
  while (second[1] === first[1]) second = proper(rng, lo, hi);
  return [first, second];
}

const SHARES = [
  { things: "pizzas", thing: "pizza", people: "friends", person: "friend" },
  { things: "chapatis", thing: "chapati", people: "people", person: "person" },
  { things: "cakes", thing: "cake", people: "children", person: "child" },
  { things: "melons", thing: "melon", people: "guests", person: "guest" },
] as const;

const MATERIALS = ["ribbon", "rope", "wire", "cloth"] as const;

export const FRACTIONS: Record<string, Generator> = {
  "f5.fractions.sharing": {
    version: "1",
    make(rng) {
      const s = rng.pick(SHARES);
      const a = rng.int(2, 11);
      let b = rng.int(2, 12);
      while (b === a) b = rng.int(2, 12);
      return {
        prompt: `$${a}$ ${s.things} are shared equally among $${b}$ ${s.people}. What fraction of a ${s.thing} does each ${s.person} get?`,
        answer: fraction(a, b),
        hints: ["Sharing $a$ wholes among $b$ people gives each $\\frac{a}{b}$."],
        solution: `Sharing is dividing, and $${a} \\div ${b} = \\frac{${a}}{${b}}$${simplified(a, b)}. Cut every ${s.thing} into ${b} equal parts and give each ${s.person} one part of each.`,
        params: { a, b, s: s.thing },
      };
    },
  },

  "f5.fractions.improper": {
    version: "1",
    make(rng) {
      const w = rng.int(1, 9);
      const [a, b] = proper(rng, 2, 12);
      const n = w * b + a;
      return {
        prompt: `Write $${w}\\frac{${a}}{${b}}$ as an improper fraction.`,
        answer: fraction(n, b),
        hints: [
          `Each whole is ${show(b, b)}. How many parts of size ${show(1, b)} are in $${w}$ wholes?`,
        ],
        solution: `$${w}$ wholes are $${w * b}$ parts of size ${show(1, b)}, and $${a}$ more make $${n}$. So $${w}\\frac{${a}}{${b}} = \\frac{${n}}{${b}}$.`,
        params: { w, a, b },
      };
    },
  },

  "f5.fractions.of-amount": {
    version: "1",
    make(rng) {
      const b = rng.int(2, 12);
      const a = rng.int(1, b - 1);
      const m = rng.int(2, 15);
      const total = b * m;
      return {
        prompt: `What is ${show(a, b)} of $${total}$?`,
        answer: integer(a * m),
        hints: ["Divide by the denominator, then multiply by the numerator."],
        solution: `One part is $${total} \\div ${b} = ${m}$, so ${show(a, b)} of $${total}$ is $${a} \\times ${m} = ${a * m}$.`,
        params: { a, b, m },
      };
    },
  },
};

export const EQUIVALENT: Record<string, Generator> = {
  "f5.equivalent.missing": {
    version: "1",
    make(rng) {
      const b = rng.int(3, 12);
      const a = rng.int(1, b - 1);
      const k = rng.int(2, 9);
      return {
        prompt: `If $\\frac{${a}}{${b}} = \\frac{x}{${k * b}}$, what is $x$?`,
        answer: integer(k * a),
        hints: ["What was the denominator multiplied by? Multiply the numerator by the same."],
        solution: `$${k * b} = ${k} \\times ${b}$, so the numerator is multiplied by $${k}$ too, and $x = ${k} \\times ${a} = ${k * a}$.`,
        params: { a, b, k },
      };
    },
  },

  "f5.equivalent.lowest": {
    version: "1",
    make(rng) {
      const [p, q] = proper(rng, 2, 12);
      const k = rng.int(2, 12);
      return {
        prompt: `Write $\\frac{${p * k}}{${q * k}}$ in lowest terms.`,
        answer: fraction(p, q),
        hints: ["Divide top and bottom by their highest common factor."],
        solution: `The highest common factor of $${p * k}$ and $${q * k}$ is $${k}$, and dividing both by it gives ${show(p, q)}.`,
        params: { p, q, k },
      };
    },
  },
};

export const COMPARING: Record<string, Generator> = {
  "f5.comparing.larger": {
    version: "1",
    make(rng) {
      const [[a, b], [c, d]] = pair(rng, 2, 12);
      const l = lcm(b, d);
      const first = a * (l / b);
      const second = c * (l / d);
      const [n, m] = first > second ? [a, b] : [c, d];
      return {
        prompt: `Which is larger, ${show(a, b)} or ${show(c, d)}?`,
        answer: fraction(n, m),
        hints: [`Rewrite both over their least common denominator, $${l}$.`],
        solution: `Over $${l}$, ${show(a, b)} is ${show(first, l)} and ${show(c, d)} is ${show(second, l)}. So ${show(n, m)} is larger.`,
        params: { a, b, c, d },
      };
    },
  },

  "f5.comparing.lcd": {
    version: "1",
    make(rng) {
      const [[a, b], [c, d]] = pair(rng, 2, 15);
      const l = lcm(b, d);
      return {
        prompt: `What is the least common denominator of ${show(a, b)} and ${show(c, d)}?`,
        answer: integer(l),
        hints: [`It is the lowest common multiple of $${b}$ and $${d}$.`],
        solution: `It is the lowest common multiple of $${b}$ and $${d}$, the smallest number both divide, which is $${l}$.`,
        params: { a, b, c, d },
      };
    },
  },
};

export const ADDING_FRACTIONS: Record<string, Generator> = {
  "f5.adding-fractions.sum": {
    version: "1",
    make(rng) {
      const [[a, b], [c, d]] = pair(rng, 2, 12);
      const l = lcm(b, d);
      const top = a * (l / b) + c * (l / d);
      return {
        prompt: `Work out $\\frac{${a}}{${b}} + \\frac{${c}}{${d}}$.`,
        answer: fraction(top, l),
        hints: [`Rewrite both over their least common denominator, $${l}$.`],
        solution: `Over $${l}$, the sum is $\\frac{${a * (l / b)}}{${l}} + \\frac{${c * (l / d)}}{${l}} = \\frac{${top}}{${l}}$${simplified(top, l)}.`,
        params: { a, b, c, d },
      };
    },
  },

  "f5.adding-fractions.difference": {
    version: "1",
    make(rng) {
      let [[a, b], [c, d]] = pair(rng, 2, 12);
      if (a * d < c * b)
        [[a, b], [c, d]] = [
          [c, d],
          [a, b],
        ];
      const l = lcm(b, d);
      const top = a * (l / b) - c * (l / d);
      return {
        prompt: `Work out $\\frac{${a}}{${b}} - \\frac{${c}}{${d}}$.`,
        answer: fraction(top, l),
        hints: [`Rewrite both over their least common denominator, $${l}$.`],
        solution: `Over $${l}$, the difference is $\\frac{${a * (l / b)}}{${l}} - \\frac{${c * (l / d)}}{${l}} = \\frac{${top}}{${l}}$${simplified(top, l)}.`,
        params: { a, b, c, d },
      };
    },
  },
};

export const MULTIPLYING_FRACTIONS: Record<string, Generator> = {
  "f5.multiplying-fractions.product": {
    version: "1",
    make(rng) {
      const [a, b] = proper(rng, 2, 12);
      const [c, d] = proper(rng, 2, 12);
      return {
        prompt: `Work out $\\frac{${a}}{${b}} \\times \\frac{${c}}{${d}}$.`,
        answer: fraction(a * c, b * d),
        hints: ["Multiply the tops and multiply the bottoms, then simplify, or cancel first."],
        solution: `$\\frac{${a} \\times ${c}}{${b} \\times ${d}} = \\frac{${a * c}}{${b * d}}$${simplified(a * c, b * d)}.`,
        params: { a, b, c, d },
      };
    },
  },

  "f5.multiplying-fractions.quotient": {
    version: "1",
    make(rng) {
      const [a, b] = proper(rng, 2, 12);
      const [c, d] = proper(rng, 2, 12);
      return {
        prompt: `Work out $\\frac{${a}}{${b}} \\div \\frac{${c}}{${d}}$.`,
        answer: fraction(a * d, b * c),
        hints: [`Dividing by ${show(c, d)} is multiplying by its reciprocal.`],
        solution: `Dividing by ${show(c, d)} is multiplying by ${show(d, c)}, so the quotient is $\\frac{${a}}{${b}} \\times \\frac{${d}}{${c}} = \\frac{${a * d}}{${b * c}}$${simplified(a * d, b * c)}.`,
        params: { a, b, c, d },
      };
    },
  },

  "f5.multiplying-fractions.pieces": {
    version: "1",
    make(rng) {
      const [a, b] = proper(rng, 2, 10);
      const m = rng.int(2, 12);
      const length = a * m;
      const material = rng.pick(MATERIALS);
      return {
        prompt: `How many pieces ${show(a, b)} of a metre long can be cut from $${length}$ metres of ${material}?`,
        answer: integer(m * b),
        hints: [`The number of pieces is $${length} \\div \\frac{${a}}{${b}}$.`],
        solution: `$${length} \\div \\frac{${a}}{${b}} = ${length} \\times \\frac{${b}}{${a}} = ${m * b}$ pieces.`,
        params: { a, b, m, material },
      };
    },
  },
};
