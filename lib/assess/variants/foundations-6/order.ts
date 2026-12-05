/**
 * Generators for Foundations 6's mathematics: the largest or smallest
 * integer an inequality allows, rounding to decimal places and to
 * significant figures, scientific notation both ways, the whole numbers a
 * square root lies between, and the square of a decimal. Each works its
 * answer out from the numbers chosen, in the steps the lesson teaches, in
 * whole numbers so that no rounding slip can creep in.
 */
import type { AnswerSpec } from "@/lib/assess/answers";
import type { Generator } from "../types";
import { big, integer } from "../foundations-1/shared";

const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

/** p/q in lowest terms, typeset, with any minus sign in front: a whole number when q divides p. */
function quotient(p: number, q: number): string {
  const g = gcd(p, q);
  const [n, d] = [p / g, q / g];
  if (d === 1) return String(n);
  return n < 0 ? `-\\frac{${-n}}{${d}}` : `\\frac{${n}}{${d}}`;
}

const decimalAnswer = (text: string): AnswerSpec => ({
  kind: "expression",
  expected: text,
  form: "decimal",
});

/** m × 10^-k written out: 34762 and 4 give "3.4762". */
function decimal(m: number | bigint, k: number): string {
  if (k === 0) return m.toString();
  const s = m.toString().padStart(k + 1, "0");
  return `${s.slice(0, s.length - k)}.${s.slice(s.length - k)}`;
}

const PLACES = ["", "one decimal place", "two decimal places"] as const;
const FIGURES = [
  "",
  "one significant figure",
  "two significant figures",
  "three significant figures",
];
const ORDINAL = ["", "first", "second", "third", "fourth"] as const;

export const INEQUALITIES: Record<string, Generator> = {
  "f6.inequalities.largest": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(1, 20);
      const strict = rng.next() < 0.6;
      const r = rng.int(0, a - 1);
      // At least one whole number fits, so the answer is never below 1.
      const q = rng.int(strict && r === 0 ? 2 : 1, 9);
      const c = b + a * q + r;
      const answer = strict && r === 0 ? q - 1 : q;
      const sign = strict ? "<" : "\\le";
      const bound = quotient(c - b, a);
      const where =
        r === 0
          ? strict
            ? `The largest whole number less than $${q}$ is $${answer}$.`
            : `The largest whole number at most $${q}$ is $${q}$ itself.`
          : `$${bound}$ lies between $${q}$ and $${q + 1}$, so the largest whole number is $${answer}$.`;
      return {
        prompt: `What is the largest whole number $x$ with $${a}x + ${b} ${sign} ${c}$?`,
        answer: integer(answer),
        hints: [`Subtract $${b}$ from both sides, then divide both by $${a}$.`],
        solution: `Subtracting $${b}$ gives $${a}x ${sign} ${c - b}$, and dividing by $${a}$ gives $x ${sign} ${bound}$. ${where}`,
        params: { a, b, c, strict: strict ? 1 : 0 },
      };
    },
  },

  "f6.inequalities.smallest": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 6);
      const c = rng.int(1, 15);
      const b = rng.int(c + 1, c + 30);
      const strict = rng.next() < 0.6;
      // c - ax < b gives x > (c - b)/a, and c - ax ≤ b gives x ≥ (c - b)/a.
      const top = c - b;
      const answer = strict ? Math.floor(top / a) + 1 : Math.ceil(top / a);
      const sign = strict ? "<" : "\\le";
      const flipped = strict ? ">" : "\\ge";
      const bound = quotient(top, a);
      const words = strict ? "greater than" : "at least";
      return {
        prompt: `What is the smallest integer $x$ with $${c} - ${a}x ${sign} ${b}$?`,
        answer: integer(answer),
        hints: [`Subtract $${c}$, then divide by $-${a}$, and reverse the sign as you do.`],
        solution: `Subtracting $${c}$ gives $-${a}x ${sign} ${b - c}$. Dividing by $-${a}$ reverses the sign, giving $x ${flipped} ${bound}$. The smallest integer ${words} $${bound}$ is $${answer}$.`,
        params: { a, b, c, strict: strict ? 1 : 0 },
      };
    },
  },
};

export const ROUNDING: Record<string, Generator> = {
  "f6.rounding.places": {
    version: "1",
    make(rng) {
      for (;;) {
        const whole = rng.int(1, 99);
        const part = rng.int(1, 9999);
        if (part % 10 === 0) continue;
        const k = rng.pick([1, 2] as const);
        const n = whole * 10_000 + part;
        const unit = 10 ** (4 - k);
        const r = Math.floor((n + unit / 2) / unit);
        // A result ending in 0 would read the same with the 0 left off; skip those.
        if (r % 10 === 0) continue;
        const x = decimal(n, 4);
        const answer = decimal(r, k);
        const next = Number(x.split(".")[1][k]);
        const way =
          next >= 5
            ? "which is $5$ or more, so the last digit kept rounds up"
            : "which is less than $5$, so the digits kept stay as they are";
        return {
          prompt: `Round $${x}$ to ${PLACES[k]}.`,
          answer: decimalAnswer(answer),
          hints: [
            `Keep ${k === 1 ? "one digit" : "two digits"} after the point, and look at the next to decide which way to go.`,
          ],
          solution: `The ${ORDINAL[k + 1]} digit after the point is $${next}$, ${way}. $${x}$ is $${answer}$ to ${PLACES[k]}.`,
          params: { n, k },
        };
      }
    },
  },

  "f6.rounding.sig": {
    version: "1",
    make(rng) {
      for (;;) {
        const length = rng.int(3, 4);
        const m = rng.int(10 ** (length - 1), 10 ** length - 1);
        if (m % 10 === 0) continue;
        const zeros = rng.int(0, 3);
        const s = rng.int(1, Math.min(3, length - 1));
        const unit = 10 ** (length - s);
        const r = Math.floor((m + unit / 2) / unit);
        // A carry to a new digit, or a 0 as the last figure kept, would make the answer ambiguous to read.
        if (r % 10 === 0 || String(r).length !== s) continue;
        const places = zeros + length;
        const x = decimal(m, places);
        const answer = decimal(r, zeros + s);
        const first = String(m)[0];
        const next = Number(String(m)[s]);
        return {
          prompt: `Round $${x}$ to ${FIGURES[s]}.`,
          answer: decimalAnswer(answer),
          hints: ["The first significant figure is the first digit that is not $0$."],
          solution: `The first significant figure is the $${first}$. Keeping ${s === 1 ? "it" : s === 2 ? "two figures" : "three figures"}, the next digit is $${next}$, so ${next >= 5 ? "the last one kept rounds up" : "they stay as they are"}: $${x}$ is $${answer}$ to ${FIGURES[s]}.`,
          params: { m, zeros, s },
        };
      }
    },
  },
};

/** "5.2" from the digits 52: the number in front, written with its point after the first digit. */
const front = (digits: string) =>
  digits.length === 1 ? digits : `${digits[0]}.${digits.slice(1)}`;

export const MAGNITUDE: Record<string, Generator> = {
  "f6.magnitude.exponent": {
    version: "1",
    make(rng) {
      const length = rng.int(1, 3);
      let m = rng.int(10 ** (length - 1), 10 ** length - 1);
      while (m % 10 === 0) m = rng.int(10 ** (length - 1), 10 ** length - 1);
      const digits = String(m);
      const n = rng.pick([-6, -5, -4, -3, -2, -1, 2, 3, 4, 5, 6, 7, 8]);
      // The ordinary number is the digits with the point moved n places from after the first digit.
      const ordinary =
        n < 0 ? decimal(m, digits.length - 1 - n) : big(m * 10 ** (n - (digits.length - 1)));
      const moves = Math.abs(n);
      return {
        prompt: `Written in scientific notation, $${ordinary}$ is $${front(digits)} \\times 10^{n}$. What is $n$?`,
        answer: integer(n),
        hints: [`How many places must the point move, and which way, to give $${front(digits)}$?`],
        solution: `The point moves $${moves}$ places to the ${n < 0 ? "right" : "left"} to give $${front(digits)}$, so $n$ is $${n}$.`,
        params: { m, n },
      };
    },
  },

  "f6.magnitude.ordinary": {
    version: "1",
    make(rng) {
      const length = rng.int(1, 3);
      let m = rng.int(10 ** (length - 1), 10 ** length - 1);
      while (m % 10 === 0) m = rng.int(10 ** (length - 1), 10 ** length - 1);
      const digits = String(m);
      const n = rng.int(-6, -1);
      const answer = decimal(m, digits.length - 1 - n);
      return {
        prompt: `Write $${front(digits)} \\times 10^{${n}}$ as an ordinary number.`,
        answer: decimalAnswer(answer),
        hints: ["A negative exponent moves the point to the left."],
        solution: `The point moves $${-n}$ ${n === -1 ? "place" : "places"} to the left, so $${front(digits)} \\times 10^{${n}} = ${answer}$.`,
        params: { m, n },
      };
    },
  },
};

export const IRRATIONAL: Record<string, Generator> = {
  "f6.irrational.between": {
    version: "1",
    make(rng) {
      let n = rng.int(2, 400);
      while (Number.isInteger(Math.sqrt(n))) n = rng.int(2, 400);
      let k = 1;
      while ((k + 1) * (k + 1) <= n) k++;
      const larger = rng.next() < 0.4;
      const answer = larger ? k + 1 : k;
      return {
        prompt: `$\\sqrt{${n}}$ lies between two consecutive whole numbers. What is the ${larger ? "larger" : "smaller"} of them?`,
        answer: integer(answer),
        hints: [`Find the perfect squares on either side of $${n}$.`],
        solution: `$${k}^2 = ${k * k}$ is less than $${n}$ and $${k + 1}^2 = ${(k + 1) * (k + 1)}$ is more, so $${k} < \\sqrt{${n}} < ${k + 1}$. The ${larger ? "larger" : "smaller"} is $${answer}$.`,
        params: { n, larger: larger ? 1 : 0 },
      };
    },
  },

  "f6.irrational.square": {
    version: "1",
    make(rng) {
      const k = rng.pick([1, 2] as const);
      let m = rng.int(10 ** k + 1, 4 * 10 ** k - 1);
      while (m % 10 === 0) m = rng.int(10 ** k + 1, 4 * 10 ** k - 1);
      const x = decimal(m, k);
      const square = m * m;
      const answer = decimal(square, 2 * k);
      const places =
        k === 1 ? "one place times one place gives two" : "two places times two places gives four";
      return {
        prompt: `Work out $${x}^2$.`,
        answer: decimalAnswer(answer),
        hints: [`Work out $${m} \\times ${m}$, then place the point.`],
        solution: `$${m} \\times ${m} = ${big(square)}$, and ${places}, so $${x}^2 = ${answer}$.`,
        params: { m, k },
      };
    },
  },
};
