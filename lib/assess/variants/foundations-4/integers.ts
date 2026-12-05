/**
 * Generators for the integers of Foundations 4: opposites and subtraction
 * below zero, order on the number line, sums and differences, products,
 * quotients and powers, and absolute value. Each works its answer out from
 * the numbers chosen, in the steps the lesson teaches.
 */
import type { Rng } from "../random";
import type { Generator } from "../types";
import { big, integer } from "../foundations-1/shared";

const range = (a: number, b: number) =>
  Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

/** A whole number from lo to hi, either sign, never 0. */
const signed = (rng: Rng, lo: number, hi: number) => rng.int(lo, hi) * (rng.int(0, 1) ? 1 : -1);

/** A number as a factor or a term after an operator: negatives in brackets, as the lessons write them. */
const term = (n: number) => (n < 0 ? `(${n})` : `${n}`);

/** "$-7$" or "$4$". */
const math = (n: number | string) => `$${n}$`;

/** Each as its own formula, so a line can break between them on a narrow screen. */
const each = (xs: number[]) =>
  xs.length === 1 ? math(xs[0]) : `${xs.slice(0, -1).map(math).join(", ")} and ${math(xs.at(-1)!)}`;

export const NEGATIVES: Record<string, Generator> = {
  "f4.negatives.opposite": {
    version: "1",
    make(rng) {
      const n = signed(rng, 2, 60);
      return {
        prompt: `What is the opposite of $${n}$?`,
        answer: integer(-n),
        hints: ["The opposite of $a$ is the number that, added to $a$, gives $0$."],
        solution: `$${n} + ${term(-n)} = 0$, so the opposite of $${n}$ is $${-n}$.`,
        params: { n },
      };
    },
  },

  "f4.negatives.nested": {
    version: "1",
    make(rng) {
      const n = signed(rng, 2, 30);
      const k = rng.int(2, 5);
      // Written as the lessons write it: the first opposite of 6 is -6, of -6 is -(-6).
      let tex = n > 0 ? `-${n}` : `-(${n})`;
      for (let i = 1; i < k; i++) tex = `-(${tex})`;
      const value = k % 2 === 0 ? n : -n;
      return {
        prompt: `What is $${tex}$?`,
        answer: integer(value),
        hints: ["Work from the inside out: each opposite turns the number round."],
        solution: `Taking the opposite ${k} times turns $${n}$ round ${k} times. Each pair of opposites cancels, since $-(-a) = a$, so the result is $${value}$.`,
        params: { n, k },
      };
    },
  },

  "f4.negatives.below-zero": {
    version: "1",
    make(rng) {
      const a = rng.int(0, 15);
      const b = rng.int(a + 1, a + 18);
      const c = a - b;
      return {
        prompt: `What is $${a} - ${b}$?`,
        answer: integer(c),
        hints: [`Which integer, added to $${b}$, gives $${a}$?`],
        solution: `$${a} - ${b}$ is the integer that added to $${b}$ gives $${a}$. Since $${b} + (${c}) = ${a}$, it is $${c}$.`,
        params: { a, b },
      };
    },
  },

  "f4.negatives.falls": {
    version: "1",
    make(rng) {
      const t = rng.int(1, 12);
      const f = rng.int(t + 1, t + 15);
      const end = t - f;
      return {
        prompt: `The temperature is $${t}$ degrees and falls by $${f}$ degrees. What is the temperature now, in degrees?`,
        answer: integer(end),
        hints: [`Falling by $${f}$ is subtracting $${f}$. What is $${t} - ${f}$?`],
        solution: `$${t}$ degrees of the fall bring it to $0$, and the other $${f - t}$ take it below, so it is $${t} - ${f} = ${end}$ degrees.`,
        params: { t, f },
      };
    },
  },
};

export const NUMBER_LINE: Record<string, Generator> = {
  "f4.number-line.left-of": {
    version: "1",
    make(rng) {
      const n = rng.int(-40, 25);
      const left = rng.int(0, 1) === 1;
      const m = left ? n - 1 : n + 1;
      return {
        prompt: `What integer is one step to the ${left ? "left" : "right"} of $${n}$ on the number line?`,
        answer: integer(m),
        hints: ["Left is the direction of the smaller numbers, right of the larger."],
        solution: `One step ${left ? "left" : "right"} of $${n}$ is $${n} ${left ? "-" : "+"} 1 = ${m}$.`,
        params: { n, left: left ? 1 : 0 },
      };
    },
  },

  "f4.number-line.least": {
    version: "1",
    make(rng) {
      for (;;) {
        const xs = [signed(rng, 1, 25), signed(rng, 1, 25), -rng.int(1, 25), rng.int(0, 25)];
        if (new Set(xs).size !== 4) continue;
        const shown = rng.shuffle(xs);
        const least = Math.min(...xs);
        return {
          prompt: `What is the least of ${each(shown)}?`,
          answer: integer(least),
          hints: ["The least number is the one furthest to the left."],
          solution: `In order, ${[...xs]
            .sort((a, b) => a - b)
            .map(math)
            .join(", ")}. The one furthest left is $${least}$.`,
          params: { a: shown[0], b: shown[1], c: shown[2], d: shown[3] },
        };
      }
    },
  },

  "f4.number-line.steps": {
    version: "1",
    make(rng) {
      const a = rng.int(-25, -1);
      const b = rng.int(a + 2, 25);
      const steps = b - a;
      return {
        prompt: `How many steps to the right take you from $${a}$ to $${b}$ on the number line?`,
        answer: integer(steps),
        hints: ["Count the steps to $0$, then the steps from $0$."],
        solution:
          b <= 0
            ? `From $${a}$ to $${b}$ is $${steps}$ steps: $${b}$ lies $${steps}$ steps nearer to $0$.`
            : `$${-a}$ steps take you from $${a}$ to $0$, and $${b}$ more to $${b}$, so $${steps}$ steps.`,
        params: { a, b },
      };
    },
  },

  "f4.number-line.between": {
    version: "1",
    make(rng) {
      const a = rng.int(-20, -1);
      const b = rng.int(a + 3, 15);
      const inside = range(a + 1, b - 1);
      return {
        prompt: `How many integers lie strictly between $${a}$ and $${b}$?`,
        answer: integer(inside.length),
        hints: [`"Strictly between" leaves out $${a}$ and $${b}$ themselves.`],
        solution: `They run from $${a + 1}$ to $${b - 1}$: $${b - a}$ steps from $${a}$ to $${b}$, less one, which makes $${inside.length}$. Counting both ends would give $${inside.length + 2}$.`,
        params: { a, b },
      };
    },
  },
};

export const ADDING: Record<string, Generator> = {
  "f4.adding.sum": {
    version: "1",
    make(rng) {
      const a = -rng.int(2, 25);
      let b = rng.int(2, 30);
      if (a + b === 0) b++;
      const s = a + b;
      return {
        prompt: `What is $${a} + ${b}$?`,
        answer: integer(s),
        hints: [`Start at $${a}$ and take $${b}$ steps to the right.`],
        solution:
          s >= 0
            ? `$${-a}$ of the steps bring you from $${a}$ to $0$, and the other $${s}$ take you to $${s}$. So $${a} + ${b} = ${s}$.`
            : `$${b}$ steps right from $${a}$ stop short of $0$, at $${s}$. So $${a} + ${b} = ${s}$.`,
        params: { a, b },
      };
    },
  },

  "f4.adding.two-negatives": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 30);
      const b = rng.int(2, 30);
      const s = -(a + b);
      return {
        prompt: `What is $(-${a}) + (-${b})$?`,
        answer: integer(s),
        hints: [`Start at $-${a}$ and take $${b}$ steps to the left.`],
        solution: `Two negatives add like two debts: $(-${a}) + (-${b})$ is $-(${a} + ${b})$, which is $${s}$.`,
        params: { a, b },
      };
    },
  },

  "f4.adding.mixed": {
    version: "1",
    make(rng) {
      for (;;) {
        const a = rng.int(1, 25);
        const b = rng.int(1, 30);
        if (a === b) continue;
        const s = a - b;
        const further = b > a ? `$-${b}$` : `$${a}$`;
        return {
          prompt: `What is $${a} + (-${b})$?`,
          answer: integer(s),
          hints: ["The signs differ. Which number is further from $0$?"],
          solution: `The signs differ, so take the smaller size from the larger, $${Math.max(a, b)} - ${Math.min(a, b)} = ${Math.abs(s)}$, and keep the sign of ${further}, the one further from $0$. So the sum is $${s}$.`,
          params: { a, b },
        };
      }
    },
  },

  "f4.adding.subtract-negative": {
    version: "1",
    make(rng) {
      const a = signed(rng, 1, 20);
      const b = rng.int(2, 20);
      const s = a + b;
      return {
        prompt: `What is $${a} - (-${b})$?`,
        answer: integer(s),
        hints: [`Subtracting is adding the opposite. What is the opposite of $-${b}$?`],
        solution: `$${a} - (-${b}) = ${a} + ${b} = ${s}$, since subtracting $-${b}$ is adding its opposite, $${b}$.`,
        params: { a, b },
      };
    },
  },

  "f4.adding.rise": {
    version: "1",
    make(rng) {
      const dawn = -rng.int(1, 18);
      const noon = rng.int(1, 25);
      const rise = noon - dawn;
      return {
        prompt: `The temperature is $${dawn}$ degrees at dawn and $${noon}$ degrees at noon. By how many degrees did it rise?`,
        answer: integer(rise),
        hints: ["The rise is the noon temperature minus the dawn temperature."],
        solution: `The rise is $${noon} - (${dawn}) = ${noon} + ${-dawn} = ${rise}$ degrees.`,
        params: { dawn, noon },
      };
    },
  },
};

const SIGN_OPTIONS = ["Positive", "Negative", "Zero", "It cannot be told without multiplying"];

export const MULTIPLYING: Record<string, Generator> = {
  "f4.multiplying.pos-neg": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 12);
      const b = rng.int(2, 12);
      const flip = rng.int(0, 1) === 1;
      const p = -(a * b);
      const tex = flip ? `(-${b}) \\times ${a}` : `${a} \\times (-${b})`;
      return {
        prompt: `What is $${tex}$?`,
        answer: integer(p),
        hints: [`$${a}$ lots of $-${b}$.`],
        solution: `A positive times a negative is negative, and $${a} \\times ${b} = ${a * b}$, so $${tex} = ${p}$.`,
        params: { a, b, flip: flip ? 1 : 0 },
      };
    },
  },

  "f4.multiplying.neg-neg": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 12);
      const b = rng.int(2, 12);
      return {
        prompt: `What is $(-${a}) \\times (-${b})$?`,
        answer: integer(a * b),
        hints: ["A negative times a negative is $a \\times b$."],
        solution: `$(-${a}) \\times (-${b}) = ${a} \\times ${b} = ${a * b}$, since $(-a) \\times (-b) = a \\times b$.`,
        params: { a, b },
      };
    },
  },

  "f4.multiplying.sign": {
    version: "1",
    make(rng) {
      const count = rng.int(3, 4);
      const factors = Array.from({ length: count }, () =>
        rng.int(0, 9) === 0 ? 0 : signed(rng, 1, 6),
      );
      const negatives = factors.filter((f) => f < 0).length;
      const zero = factors.includes(0);
      const right = zero ? "Zero" : negatives % 2 === 0 ? "Positive" : "Negative";
      const tex = factors.map(term).join(" \\times ");
      return {
        prompt: `Is $${tex}$ positive, negative or zero?`,
        answer: { kind: "choice", options: SIGN_OPTIONS, correct: [SIGN_OPTIONS.indexOf(right)] },
        hints: [zero ? "Is any factor $0$?" : "Count the negative factors."],
        solution: zero
          ? `One factor is $0$, so the product is **zero**, whatever the others are.`
          : `There ${negatives === 1 ? "is one negative factor" : `are ${negatives} negative factors`}, ${negatives % 2 === 0 ? "an even" : "an odd"} number, and no factor is $0$, so the product is **${right.toLowerCase()}**.`,
        params: { tex },
      };
    },
  },

  "f4.multiplying.divide": {
    version: "1",
    make(rng) {
      const q = signed(rng, 2, 12);
      const b = signed(rng, 2, 9);
      const a = q * b;
      return {
        prompt: `What is $${term(a)} \\div ${term(b)}$?`,
        answer: integer(q),
        hints: [`Which integer $q$ has $q \\times ${term(b)} = ${a}$?`],
        solution: `$${term(q)} \\times ${term(b)} = ${a}$, so $${term(a)} \\div ${term(b)} = ${q}$. Division follows the rule of signs.`,
        params: { a, b },
      };
    },
  },

  "f4.multiplying.power": {
    version: "1",
    make(rng) {
      for (;;) {
        // Small bases to small powers, and -1 to any power up to 20.
        const one = rng.int(0, 3) === 0;
        const base = one ? 1 : rng.int(2, 12);
        const e = one ? rng.int(5, 20) : rng.int(2, 5);
        const size = base ** e;
        if (size > 3000) continue;
        const value = e % 2 === 0 ? size : -size;
        const power = e < 10 ? `${e}` : `{${e}}`;
        return {
          prompt: `What is $(-${base})^${power}$?`,
          answer: integer(value),
          hints: [`$${e}$ factors of $-${base}$. Is that an even or an odd number of negatives?`],
          solution: `$${base}^${power} = ${big(size)}$, and $${e}$ negative factors is an ${e % 2 === 0 ? "even" : "odd"} number, so $(-${base})^${power} = ${big(value)}$.`,
          params: { base, e },
        };
      }
    },
  },
};

export const ABSOLUTE_VALUE: Record<string, Generator> = {
  "f4.absolute-value.of": {
    version: "1",
    make(rng) {
      const n = signed(rng, 1, 99);
      const size = Math.abs(n);
      return {
        prompt: `What is $\\abs{${n}}$?`,
        answer: integer(size),
        hints: [`How many steps is $${n}$ from $0$?`],
        solution:
          n < 0
            ? `$${n}$ is less than $0$, so $\\abs{${n}} = -(${n}) = ${size}$. It is $${size}$ steps from $0$.`
            : `$${n}$ is at least $0$, so $\\abs{${n}} = ${size}$. It is $${size}$ steps from $0$.`,
        params: { n },
      };
    },
  },

  "f4.absolute-value.distance": {
    version: "1",
    make(rng) {
      for (;;) {
        const a = rng.int(-25, 20);
        const b = rng.int(-25, 20);
        if (a === b || (a >= 0 && b >= 0)) continue;
        const d = Math.abs(a - b);
        return {
          prompt: `What is the distance between $${a}$ and $${b}$ on the number line?`,
          answer: integer(d),
          hints: ["The distance between $a$ and $b$ is $\\abs{a - b}$."],
          solution: `$\\abs{${a} - ${term(b)}} = \\abs{${a - b}} = ${d}$.`,
          params: { a, b },
        };
      }
    },
  },

  "f4.absolute-value.difference": {
    version: "1",
    make(rng) {
      const a = rng.int(-10, 15);
      const b = rng.int(a + 2, a + 25);
      const d = b - a;
      return {
        prompt: `What is $\\abs{${a} - ${b}}$?`,
        answer: integer(d),
        hints: [`Work out $${a} - ${b}$ first.`],
        solution: `$${a} - ${b} = ${a - b}$, and $\\abs{${a - b}} = ${d}$. It is the distance between $${a}$ and $${b}$.`,
        params: { a, b },
      };
    },
  },

  "f4.absolute-value.product": {
    version: "1",
    make(rng) {
      const a = signed(rng, 2, 12);
      const b = signed(rng, 2, 12);
      const p = a * b;
      return {
        prompt: `What is $\\abs{${term(a)} \\times ${term(b)}}$?`,
        answer: integer(Math.abs(p)),
        hints: ["The absolute value of a product is the product of the absolute values."],
        solution: `$${term(a)} \\times ${term(b)} = ${p}$, and $\\abs{${p}} = ${Math.abs(p)}$, which is $${Math.abs(a)} \\times ${Math.abs(b)}$.`,
        params: { a, b },
      };
    },
  },
};
