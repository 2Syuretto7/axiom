/**
 * Generators for the arithmetic of Foundations 2: the laws of arithmetic,
 * the distributive law, the order of operations, powers, squares and
 * cubes, and zero and one. Each makes a fresh question of its template's
 * shape and works the answer out the way the lesson does.
 */
import { numberWord } from "../random";
import type { Generator } from "../types";
import { big, each, integer, split } from "../foundations-1/shared";

/** A two-digit number that is not a multiple of ten. */
const twoDigit = (rng: { int(lo: number, hi: number): number }, lo = 11, hi = 99) => {
  for (;;) {
    const n = rng.int(lo, hi);
    if (n % 10 !== 0) return n;
  }
};

/** "fives", "sixes". */
const plural = (n: number) => {
  const name = numberWord(n);
  return name.endsWith("x") ? `${name}es` : `${name}s`;
};

/** "seven fives", "two threes": how many of a number are multiplied together. */
const copies = (k: number, n: number) => `${numberWord(k)} ${k === 1 ? numberWord(n) : plural(n)}`;

const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const DISTRIBUTIVE: Record<string, Generator> = {
  "f2.distributive.split-ten": {
    version: "1",
    make(rng) {
      const a = rng.int(3, 9);
      const b = twoDigit(rng, 11, 49);
      const [t, o] = split(b);
      const tens = t * 10;
      return {
        prompt: `Work out $${a} \\times ${b}$ by splitting $${b}$ into $${tens} + ${o}$.`,
        answer: integer(a * b),
        hints: [`Work out $${a} \\times ${tens}$ and $${a} \\times ${o}$, then add.`],
        solution: `$${a} \\times (${tens} + ${o})$ is $${a} \\times ${tens} + ${a} \\times ${o}$, which is $${a * tens} + ${a * o} = ${a * b}$.`,
        params: { a, b },
      };
    },
  },

  "f2.distributive.factor-out": {
    version: "1",
    make(rng) {
      const a = rng.int(11, 49);
      const total = rng.pick([10, 20]);
      const b = rng.int(2, total - 2);
      const c = total - b;
      const answer = a * total;
      return {
        prompt: `Work out $${a} \\times ${b} + ${a} \\times ${c}$.`,
        answer: integer(answer),
        hints: [`Both products have a factor of $${a}$. Take it out.`],
        solution: `Factoring out, $${a} \\times ${b} + ${a} \\times ${c}$ is $${a} \\times (${b} + ${c})$, which is $${a} \\times ${total} = ${big(answer)}$.`,
        params: { a, b, c },
      };
    },
  },

  "f2.distributive.subtract": {
    version: "1",
    make(rng) {
      const a = rng.int(3, 9);
      const round = 10 * rng.int(2, 10);
      const d = rng.int(1, 2);
      const b = round - d;
      return {
        prompt: `Work out $${a} \\times ${b}$ by writing $${b}$ as $${round} - ${d}$.`,
        answer: integer(a * b),
        hints: ["Multiplying spreads over subtracting too."],
        solution: `$${a} \\times (${round} - ${d}) = ${a * round} - ${a * d} = ${a * b}$.`,
        params: { a, b },
      };
    },
  },

  "f2.distributive.sum-times-sum": {
    version: "1",
    make(rng) {
      const a = twoDigit(rng, 11, 49);
      const b = twoDigit(rng, 11, 49);
      const [at, ao] = split(a);
      const [bt, bo] = split(b);
      const parts = [at * 10 * bt * 10, at * 10 * bo, ao * bt * 10, ao * bo];
      const answer = a * b;
      return {
        prompt: `Work out $${a} \\times ${b}$ by splitting both numbers into tens and ones.`,
        answer: integer(answer),
        hints: [`$(${at * 10} + ${ao}) \\times (${bt * 10} + ${bo})$ gives four products.`],
        solution: `$(${at * 10} + ${ao}) \\times (${bt * 10} + ${bo})$ gives four products, $${parts.map(big).join(" + ")}$, which is $${big(answer)}$.`,
        params: { a, b },
      };
    },
  },
};

export const LAWS: Record<string, Generator> = {
  "f2.laws.reorder-sum": {
    version: "1",
    make(rng) {
      const a = twoDigit(rng, 11, 89);
      const c = 100 - a;
      const b = twoDigit(rng, 11, 99);
      // The pair that makes a hundred may stand anywhere in the sum.
      const order = rng.pick([
        [a, b, c],
        [b, a, c],
        [a, c, b],
      ]);
      const sum = a + b + c;
      return {
        prompt: `Work out $${order.join(" + ")}$ by adding the pair that makes a round number first.`,
        answer: integer(sum),
        hints: ["Which two of the numbers add up to $100$?"],
        solution: `By the commutative and associative laws, $${order.join(" + ")}$ is $(${a} + ${c}) + ${b}$, which is $100 + ${b} = ${sum}$.`,
        params: { order: order.join(",") },
      };
    },
  },

  "f2.laws.reorder-product": {
    version: "1",
    make(rng) {
      const [x, y] = rng.pick([
        [4, 25],
        [2, 50],
        [5, 20],
        [25, 4],
      ]);
      const n = twoDigit(rng, 11, 99);
      const order = rng.pick([
        [x, n, y],
        [n, x, y],
        [x, y, n],
      ]);
      const product = 100 * n;
      return {
        prompt: `Work out $${order.join(" \\times ")}$ in your head.`,
        answer: integer(product),
        hints: ["Which two of the factors multiply to $100$?"],
        solution: `By the commutative and associative laws, $${order.join(" \\times ")}$ is $(${x} \\times ${y}) \\times ${n}$, which is $100 \\times ${n} = ${big(product)}$.`,
        params: { order: order.join(",") },
      };
    },
  },

  "f2.laws.subtraction-sides": {
    version: "1",
    make(rng) {
      const a = rng.int(12, 50);
      const b = rng.int(3, a - 4);
      const c = rng.int(1, Math.min(b - 1, a - b - 1));
      const left = a - b - c;
      const right = a - (b - c);
      return {
        prompt: `Work out $(${a} - ${b}) - ${c}$.`,
        answer: integer(left),
        hints: ["Do the subtraction in the brackets first."],
        solution: `$(${a} - ${b}) - ${c} = ${a - b} - ${c} = ${left}$. Compare $${a} - (${b} - ${c}) = ${a} - ${b - c} = ${right}$: moving the brackets changed the answer.`,
        params: { a, b, c },
      };
    },
  },
};

export const ORDER: Record<string, Generator> = {
  "f2.order.basic": {
    version: "1",
    make(rng) {
      const b = rng.int(2, 9);
      const c = rng.int(2, 9);
      const minus = rng.next() < 0.4;
      const a = minus ? rng.int(b * c + 1, b * c + 30) : rng.int(2, 30);
      const op = minus ? "-" : "+";
      const answer = minus ? a - b * c : a + b * c;
      return {
        prompt: `What is $${a} ${op} ${b} \\times ${c}$?`,
        answer: integer(answer),
        hints: [`Multiply before you ${minus ? "subtract" : "add"}.`],
        solution: `$${b} \\times ${c} = ${b * c}$ first, then $${a} ${op} ${b * c} = ${answer}$.`,
        params: { a, b, c, op },
      };
    },
  },

  "f2.order.brackets": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 15);
      const b = rng.int(2, 15);
      const c = rng.int(2, 9);
      const inside = a + b;
      const first = rng.next() < 0.5;
      const expr = first ? `(${a} + ${b}) \\times ${c}` : `${c} \\times (${a} + ${b})`;
      const answer = inside * c;
      return {
        prompt: `What is $${expr}$?`,
        answer: integer(answer),
        hints: ["Brackets first."],
        solution: `$${expr} = ${first ? `${inside} \\times ${c}` : `${c} \\times ${inside}`} = ${answer}$.`,
        params: { a, b, c, first: String(first) },
      };
    },
  },

  "f2.order.mixed": {
    version: "1",
    make(rng) {
      const b = rng.int(2, 6);
      const c = rng.int(2, 6);
      const e = rng.int(2, 6);
      const q = rng.int(2, 9);
      const d = e * q;
      const a = rng.int(b * c + 1, b * c + 20);
      const rest = a - b * c;
      const answer = rest + q;
      return {
        prompt: `What is $${a} - ${b} \\times ${c} + ${d} \\div ${e}$?`,
        answer: integer(answer),
        hints: ["Do the multiplication and division first, then go left to right."],
        solution: `$${b} \\times ${c} = ${b * c}$ and $${d} \\div ${e} = ${q}$, leaving $${a} - ${b * c} + ${q}$. Left to right, $${rest} + ${q} = ${answer}$.`,
        params: { a, b, c, d, e },
      };
    },
  },

  "f2.order.left-right-sub": {
    version: "1",
    make(rng) {
      const a = rng.int(15, 60);
      const b = rng.int(2, a - 8);
      const c = rng.int(2, a - b - 1);
      const answer = a - b - c;
      return {
        prompt: `What is $${a} - ${b} - ${c}$?`,
        answer: integer(answer),
        hints: ["Within a rank, go from left to right."],
        solution: `$(${a} - ${b}) - ${c} = ${a - b} - ${c} = ${answer}$.`,
        params: { a, b, c },
      };
    },
  },

  "f2.order.left-right-div": {
    version: "1",
    make(rng) {
      const b = rng.int(2, 6);
      const k = rng.int(2, 9);
      const a = b * k;
      const c = rng.int(2, 9);
      const answer = k * c;
      return {
        prompt: `What is $${a} \\div ${b} \\times ${c}$?`,
        answer: integer(answer),
        hints: ["Division and multiplication share a rank. Go left to right."],
        solution: `$${a} \\div ${b} = ${k}$, then $${k} \\times ${c} = ${answer}$. Not $${a} \\div ${b * c}$.`,
        params: { a, b, c },
      };
    },
  },

  "f2.order.nested": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 9);
      const c = rng.int(1, 9);
      const d = rng.int(1, 9);
      const b = rng.int(c + d + 1, c + d + 9);
      const inner = c + d;
      const middle = b - inner;
      const answer = a * middle;
      return {
        prompt: `What is $${a} \\times (${b} - (${c} + ${d}))$?`,
        answer: integer(answer),
        hints: ["Start with the innermost brackets."],
        solution: `$${c} + ${d} = ${inner}$, then $${b} - ${inner} = ${middle}$, then $${a} \\times ${middle} = ${answer}$.`,
        params: { a, b, c, d },
      };
    },
  },
};

/** Powers small enough to work out in the head, with their values. */
const POWERS: Array<[number, number]> = [];
for (let base = 2; base <= 12; base++) {
  for (let e = 2; base ** e <= 100_000 && e <= 10; e++) POWERS.push([base, e]);
}

export const POWERS_2: Record<string, Generator> = {
  "f2.powers.two-five": {
    version: "1",
    make(rng) {
      const [b, e] = rng.pick(POWERS);
      const steps = Array.from({ length: e }, (_, i) => b ** (i + 1));
      const value = b ** e;
      return {
        prompt: `What is $${b}^{${e}}$?`,
        answer: integer(value),
        hints: [`${upper(copies(e, b))} multiplied together.`],
        solution: `$${b}^{${e}}$ is ${copies(e, b)} multiplied together. Multiplying by $${b}$ each time gives ${each(steps.map(big))}, so $${b}^{${e}} = ${big(value)}$.`,
        params: { b, e },
      };
    },
  },

  "f2.powers.zero-power": {
    version: "1",
    make(rng) {
      const b = rng.int(2, 99);
      return {
        prompt: `What is $${b}^0$?`,
        answer: integer(1),
        hints: [`Step down the ladder from $${b}^1 = ${b}$.`],
        solution: `$${b}^0 = 1$: one step down from $${b}^1 = ${b}$ divides by $${b}$.`,
        params: { b },
      };
    },
  },

  "f2.powers.multiply-same-base": {
    version: "1",
    make(rng) {
      const b = rng.int(2, 9);
      const m = rng.int(2, 9);
      const n = rng.int(2, 9);
      return {
        prompt: `Write $${b}^{${m}} \\times ${b}^{${n}}$ as a single power of $${b}$. What is the exponent?`,
        answer: integer(m + n),
        hints: [`Count the ${plural(b)}.`],
        solution: `${upper(copies(m, b))} times ${copies(n, b)} is ${copies(m + n, b)}, so $${b}^{${m}} \\times ${b}^{${n}} = ${b}^{${m + n}}$.`,
        params: { b, m, n },
      };
    },
  },

  "f2.powers.power-of-power": {
    version: "1",
    make(rng) {
      const b = rng.int(2, 9);
      const m = rng.int(2, 6);
      const n = rng.int(2, 6);
      return {
        prompt: `Write $(${b}^{${m}})^{${n}}$ as a single power of $${b}$. What is the exponent?`,
        answer: integer(m * n),
        hints: [`${upper(numberWord(n))} copies of $${b}^{${m}}$, each ${copies(m, b)}.`],
        solution: `${upper(numberWord(n))} groups of ${copies(m, b)} is ${copies(m * n, b)}, so $(${b}^{${m}})^{${n}} = ${b}^{${m * n}}$.`,
        params: { b, m, n },
      };
    },
  },

  "f2.powers.order": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const e = b <= 4 && rng.next() < 0.3 ? 3 : 2;
      const power = b ** e;
      const answer = a * power;
      return {
        prompt: `What is $${a} \\times ${b}^{${e}}$?`,
        answer: integer(answer),
        hints: ["Powers come before multiplication."],
        solution: `$${b}^{${e}} = ${power}$ first, then $${a} \\times ${power} = ${big(answer)}$. The ${e === 2 ? "square" : "cube"} of $${a * b}$ would be written $(${a} \\times ${b})^{${e}}$.`,
        params: { a, b, e },
      };
    },
  },
};

export const SQUARES: Record<string, Generator> = {
  "f2.squares.square": {
    version: "1",
    make(rng) {
      const n = rng.int(2, 50);
      return {
        prompt: `What is $${n}^2$?`,
        answer: integer(n * n),
        hints: [`${upper(numberWord(n))} rows of ${numberWord(n)}.`],
        solution: `$${n} \\times ${n} = ${big(n * n)}$.`,
        params: { n },
      };
    },
  },

  "f2.squares.gap": {
    version: "1",
    make(rng) {
      const n = rng.int(10, 99);
      const gap = 2 * n + 1;
      return {
        prompt: `Without multiplying out, find $${n + 1}^2 - ${n}^2$.`,
        answer: integer(gap),
        hints: ["The gap after $n^2$ is $2 \\times n + 1$."],
        solution: `With $n = ${n}$, the gap is $2 \\times ${n} + 1 = ${gap}$.`,
        params: { n },
      };
    },
  },

  "f2.squares.odd-sum": {
    version: "1",
    make(rng) {
      const k = rng.int(4, 50);
      const last = 2 * k - 1;
      return {
        prompt: `What is $1 + 3 + 5 + \\cdots + ${last}$?`,
        answer: integer(k * k),
        hints: [`How many odd numbers are there from $1$ to $${last}$?`],
        solution: `These are the first $${k}$ odd numbers, so the sum is $${k}^2 = ${big(k * k)}$.`,
        params: { k },
      };
    },
  },
};

/** A number of up to five digits, as the lessons write it. */
const anyNumber = (rng: { int(lo: number, hi: number): number }) =>
  rng.int(0, 1) ? rng.int(12, 999) : rng.int(1000, 99_999);

export const ZERO_ONE: Record<string, Generator> = {
  "f2.zero-one.times-zero": {
    version: "1",
    make(rng) {
      const n = anyNumber(rng);
      const first = rng.next() < 0.5;
      const expr = first ? `${big(n)} \\times 0` : `0 \\times ${big(n)}`;
      return {
        prompt: `What is $${expr}$?`,
        answer: integer(0),
        hints: ["Times zero is zero, for every number."],
        solution: `$a \\times 0 = 0 \\times a = 0$ for every whole number $a$, so $${expr} = 0$.`,
        params: { n, first: String(first) },
      };
    },
  },

  "f2.zero-one.times-one": {
    version: "1",
    make(rng) {
      const n = anyNumber(rng);
      const first = rng.next() < 0.5;
      const expr = first ? `1 \\times ${big(n)}` : `${big(n)} \\times 1`;
      return {
        prompt: `What is $${expr}$?`,
        answer: integer(n),
        hints: ["One is the identity for multiplication."],
        solution: `Multiplying by $1$ changes nothing, so $${expr} = ${big(n)}$.`,
        params: { n, first: String(first) },
      };
    },
  },

  "f2.zero-one.zero-over": {
    version: "1",
    make(rng) {
      const n = rng.int(2, 999);
      return {
        prompt: `What is $0 \\div ${n}$?`,
        answer: integer(0),
        hints: [`Which number times $${n}$ gives $0$?`],
        solution: `$0 \\div ${n}$ asks for $q$ with $q \\times ${n} = 0$, and $q = 0$ is the only one. So $0 \\div ${n} = 0$.`,
        params: { n },
      };
    },
  },

  "f2.zero-one.over-one": {
    version: "1",
    make(rng) {
      const n = anyNumber(rng);
      return {
        prompt: `What is $${big(n)} \\div 1$?`,
        answer: integer(n),
        hints: [`Which number times $1$ gives $${big(n)}$?`],
        solution: `$${big(n)} \\times 1 = ${big(n)}$, so $${big(n)} \\div 1 = ${big(n)}$.`,
        params: { n },
      };
    },
  },
};
