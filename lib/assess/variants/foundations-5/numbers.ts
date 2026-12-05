/**
 * Generators for the rest of Foundations 5's mathematics: signed fractions
 * and the number halfway between two, decimals and the fractions they name,
 * the digits of a fraction's decimal and the fraction a repeating decimal
 * names, percentages of amounts and percentage changes, and sharing in a
 * ratio. Each works its answer out from the numbers chosen, in the steps the
 * lesson teaches.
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

/** n/d in lowest terms with a positive denominator, as [numerator, denominator]. */
const lowest = (n: number, d: number): [number, number] => {
  const g = gcd(n, d);
  return [n / g, d / g];
};

/** A fraction as the lessons typeset it, with any minus sign in front. */
const tex = (n: number, d: number) =>
  d === 1 ? String(n) : n < 0 ? `-\\frac{${-n}}{${d}}` : `\\frac{${n}}{${d}}`;

/** The answer as a fraction in lowest terms. */
const fraction = (n: number, d: number): AnswerSpec => {
  const [p, q] = lowest(n, d);
  return { kind: "expression", expected: tex(p, q), form: "fraction" };
};

const show = (n: number, d: number) => `$${tex(n, d)}$`;

/** ", which is $\frac{3}{4}$ in lowest terms" when n/d simplifies, and nothing when it does not. */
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

/**
 * The decimal m × 10^p, written out: 347 and −2 give "3.47". m is a whole
 * number that does not end in 0, so nothing needs trimming.
 */
function decimal(m: number, p: number): string {
  if (p >= 0) return String(m) + "0".repeat(p);
  const digits = String(m).padStart(-p + 1, "0");
  return `${digits.slice(0, digits.length + p)}.${digits.slice(digits.length + p)}`;
}

const decimalAnswer = (text: string): AnswerSpec => ({
  kind: "expression",
  expected: text,
  form: "decimal",
});

/** A whole number from lo to hi that does not end in 0. */
function unending(rng: Rng, lo: number, hi: number) {
  let m = rng.int(lo, hi);
  while (m % 10 === 0) m = rng.int(lo, hi);
  return m;
}

/** The digits after the point of a/b, by long division, as many as asked for. */
function digitsOf(a: number, b: number, count: number): number[] {
  const out: number[] = [];
  let r = a % b;
  for (let i = 0; i < count; i++) {
    r *= 10;
    out.push(Math.floor(r / b));
    r %= b;
  }
  return out;
}

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth"] as const;

export const RATIONALS: Record<string, Generator> = {
  "f5.rationals.sum-signed": {
    version: "1",
    make(rng) {
      const [[a, b], [c, d]] = pair(rng, 2, 10);
      const op = rng.pick(["+", "-"] as const);
      const l = lcm(b, d);
      const first = -a * (l / b);
      const second = c * (l / d);
      const top = op === "+" ? first + second : first - second;
      return {
        prompt: `Work out $-\\frac{${a}}{${b}} ${op} \\frac{${c}}{${d}}$.`,
        answer: fraction(top, l),
        hints: [
          "Rewrite both over their least common denominator, then add as you would add integers.",
        ],
        solution: `Over $${l}$, it is $-\\frac{${-first}}{${l}} ${op} \\frac{${second}}{${l}} = ${tex(top, l)}$${simplified(top, l)}.`,
        params: { a, b, c, d, op },
      };
    },
  },

  "f5.rationals.midpoint": {
    version: "1",
    make(rng) {
      const [[a, b], [c, d]] = pair(rng, 2, 10);
      const [sn, sd] = lowest(a * d + c * b, b * d);
      const [mn, md] = lowest(sn, 2 * sd);
      return {
        prompt: `What number is halfway between ${show(a, b)} and ${show(c, d)}?`,
        answer: fraction(mn, md),
        hints: ["The number halfway between two numbers is their sum, halved."],
        solution: `The sum is ${show(sn, sd)}, and half of it is ${show(mn, md)}.`,
        params: { a, b, c, d },
      };
    },
  },
};

/** Denominators whose only prime factors are 2 and 5, so that every fraction over them stops. */
const STOPPING = [4, 5, 8, 16, 20, 25, 40, 50, 80, 125, 200] as const;

export const DECIMALS: Record<string, Generator> = {
  "f5.decimals.to-decimal": {
    version: "1",
    make(rng) {
      const d = rng.pick(STOPPING);
      let n = rng.int(1, d - 1);
      while (gcd(n, d) !== 1) n = rng.int(1, d - 1);
      let k = 1;
      while (10 ** k % d !== 0) k++;
      const scale = 10 ** k / d;
      const text = decimal(n * scale, -k);
      return {
        prompt: `Write ${show(n, d)} as a decimal.`,
        answer: decimalAnswer(text),
        hints: ["Rewrite the fraction over $10$, $100$, $1000$ or $10000$."],
        solution: `Multiplying top and bottom by $${scale}$ gives $\\frac{${n}}{${d}} = \\frac{${n * scale}}{${10 ** k}}$, which is $${text}$.`,
        params: { n, d },
      };
    },
  },

  "f5.decimals.to-fraction": {
    version: "1",
    make(rng) {
      const k = rng.int(1, 3);
      const n = unending(rng, 1, 10 ** k - 1);
      const text = decimal(n, -k);
      return {
        prompt: `Write $${text}$ as a fraction in lowest terms.`,
        answer: fraction(n, 10 ** k),
        hints: ["Its last digit tells you the denominator to start from: $10$, $100$ or $1000$."],
        solution: `$${text} = \\frac{${n}}{${10 ** k}}$${simplified(n, 10 ** k)}.`,
        params: { n, k },
      };
    },
  },

  "f5.decimals.shift": {
    version: "1",
    make(rng) {
      const m = unending(rng, 11, 9999);
      const p = rng.int(-4, -1);
      const times = rng.next() < 0.5;
      // Never more than six places after the point.
      const e = rng.int(1, times ? 3 : Math.min(3, 6 + p));
      const q = times ? p + e : p - e;
      const result = decimal(m, q);
      const factor = 10 ** e;
      const places = e === 1 ? "one place" : e === 2 ? "two places" : "three places";
      return {
        prompt: `Work out $${decimal(m, p)} ${times ? "\\times" : "\\div"} ${factor}$.`,
        answer: decimalAnswer(result),
        hints: [
          `${times ? "Multiplying" : "Dividing"} by $${factor}$ moves every digit ${places} to the ${times ? "left" : "right"}.`,
        ],
        solution: `Every digit moves ${places} to the ${times ? "left" : "right"}, giving $${result}$.`,
        params: { m, p, e, times: times ? 1 : 0 },
      };
    },
  },
};

export const REPEATING: Record<string, Generator> = {
  "f5.repeating.digit": {
    version: "1",
    make(rng) {
      const [a, b] = proper(rng, 3, 13);
      const k = rng.int(1, 6);
      const digits = digitsOf(a, b, k);
      return {
        prompt: `What is the ${ORDINALS[k - 1]} digit after the point in the decimal for ${show(a, b)}?`,
        answer: integer(digits[k - 1]),
        hints: [`Divide $${a}$ by $${b}$ one place at a time, bringing down a $0$ each time.`],
        solution: `Long division gives $\\frac{${a}}{${b}} = 0.${digits.join("")}\\ldots$, so the ${ORDINALS[k - 1]} digit is $${digits[k - 1]}$.`,
        params: { a, b, k },
      };
    },
  },

  "f5.repeating.to-fraction": {
    version: "1",
    make(rng) {
      const length = rng.next() < 0.3 ? 1 : 2;
      const nines = 10 ** length - 1;
      const n = rng.int(1, nines - 1);
      const block = String(n).padStart(length, "0");
      return {
        prompt: `Write $0.\\overline{${block}}$ as a fraction in lowest terms.`,
        answer: fraction(n, nines),
        hints: [
          `The block has ${length === 1 ? "one digit" : "two digits"}, so compare $${nines + 1}x$ with $x$.`,
        ],
        solution: `If $x = 0.\\overline{${block}}$, then $${nines + 1}x - x = ${n}$, so $x = \\frac{${n}}{${nines}}$${simplified(n, nines)}.`,
        params: { n, length },
      };
    },
  },
};

export const PERCENTAGES: Record<string, Generator> = {
  "f5.percentages.of": {
    version: "1",
    make(rng) {
      const p = 5 * rng.int(1, 19);
      const amount = 20 * rng.int(2, 40);
      const result = (p * amount) / 100;
      return {
        prompt: `What is $${p}\\%$ of $${amount}$?`,
        answer: integer(result),
        hints: ["Find $10\\%$ and $5\\%$ first, or multiply by the percentage as a decimal."],
        solution: `$${p}\\%$ of $${amount}$ is $\\frac{${p}}{100} \\times ${amount}$, which is $${result}$.`,
        params: { p, amount },
      };
    },
  },

  "f5.percentages.change": {
    version: "1",
    make(rng) {
      const old = 20 * rng.int(1, 20);
      const p = 5 * rng.int(1, 18);
      const up = rng.next() < 0.5;
      const change = (old * p) / 100;
      const now = up ? old + change : old - change;
      return {
        prompt: `A price ${up ? "rises" : "falls"} from ₹${old} to ₹${now}. By what percentage did it ${up ? "rise" : "fall"}?`,
        answer: integer(p),
        hints: ["Work out the change as a percentage of the old price."],
        solution: `The change is $${change}$ rupees, and $\\frac{${change}}{${old}} = \\frac{${p}}{100}$, so it ${up ? "rose" : "fell"} by $${p}\\%$.`,
        params: { old, p, up: up ? 1 : 0 },
      };
    },
  },
};

/** Two different whole numbers from 1 to 9 with no common factor but 1, as a ratio. */
function ratioParts(rng: Rng): [number, number] {
  let a = rng.int(1, 9);
  let b = rng.int(1, 9);
  while (a === b || gcd(a, b) !== 1) {
    a = rng.int(1, 9);
    b = rng.int(1, 9);
  }
  return [a, b];
}

export const RATIO: Record<string, Generator> = {
  "f5.ratio.share": {
    version: "1",
    make(rng) {
      const [a, b] = ratioParts(rng);
      const unit = rng.int(2, 50);
      const total = (a + b) * unit;
      const larger = rng.next() < 0.5;
      const part = larger ? Math.max(a, b) : Math.min(a, b);
      return {
        prompt: `₹${total} is shared in the ratio $${a} : ${b}$. How many rupees is the ${larger ? "larger" : "smaller"} share?`,
        answer: integer(part * unit),
        hints: ["Count the parts, and find what one part is worth."],
        solution: `There are $${a} + ${b} = ${a + b}$ parts, so one part is $${total} \\div ${a + b} = ${unit}$ rupees, and the ${larger ? "larger" : "smaller"} share is $${part} \\times ${unit} = ${part * unit}$ rupees.`,
        params: { a, b, unit, larger: larger ? 1 : 0 },
      };
    },
  },

  "f5.ratio.missing": {
    version: "1",
    make(rng) {
      const [a, b] = ratioParts(rng);
      const k = rng.int(2, 12);
      return {
        prompt: `If $${a} : ${b} = ${k * a} : x$, what is $x$?`,
        answer: integer(k * b),
        hints: [`What was $${a}$ multiplied by to give $${k * a}$?`],
        solution: `$${k * a} = ${k} \\times ${a}$, so $x = ${k} \\times ${b} = ${k * b}$.`,
        params: { a, b, k },
      };
    },
  },
};
