/**
 * Generators for Foundations 10's unit on size: counting divisors and the
 * numbers in a list, places in the listings of pairs and of the integers,
 * the diagonal sequence of a list of sequences, and the diagonal decimal and
 * the numbers with two decimals. Each works its answer out from what it
 * chose, by the method the lesson teaches; the independent solvers check
 * every variant by listing, searching or dividing from the question as
 * written.
 */
import type { Generator } from "../types";
import { each, integer, range } from "../foundations-1/shared";
import { draw } from "../foundations-7/sentences";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** A prime power as the lessons write it: 5, 2^3. */
const powerTex = (p: number, k: number) => (k === 1 ? `${p}` : `${p}^${k}`);

/** Whether a fraction's decimal stops: its denominator, in lowest terms, has no prime but 2 and 5. */
function terminates(p: number, q: number) {
  let r = q / gcd(p, q);
  while (r % 2 === 0) r /= 2;
  while (r % 5 === 0) r /= 5;
  return r === 1;
}

const ORDINALS = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
];

/** "$(0, 5)$", "$(0, 5)$ and $(1, 4)$", "$(0, 5)$, $(1, 4)$ and $(2, 3)$". */
const listed = (xs: string[]) =>
  xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`;

// ---------------------------------------------------------------------------
// Finite sets and counting

export const FINITE: Record<string, Generator> = {
  "f10.finite.divisors": {
    version: "1",
    make(rng) {
      const { factors } = draw(
        () => {
          const primes = rng.shuffle([2, 3, 5, 7, 11]).slice(0, rng.int(2, 3));
          primes.sort((a, b) => a - b);
          return { factors: primes.map((p) => ({ p, k: rng.int(1, p <= 3 ? 5 : 3) })) };
        },
        (x) =>
          x.factors.map(({ p, k }) => `${p}^${k}`).join("*") !== "2^3*3^2*5^1" &&
          x.factors.reduce((n, { p, k }) => n * p ** k, 1) <= 200_000,
      );
      const tex = factors.map(({ p, k }) => powerTex(p, k)).join(" \\times ");
      const counts = factors.map(({ k }) => k + 1);
      const total = counts.reduce((a, b) => a * b, 1);
      const ranges = factors.map(({ k }, i) => `$${"ijk"[i]}$ from $0$ to $${k}$`);
      const shape = factors.map(({ p }, i) => `${p}^${"ijk"[i]}`).join(" \\times ");
      return {
        prompt: `How many positive divisors has $${tex}$?`,
        answer: integer(total),
        hints: [
          `Each divisor is $${shape}$ for exactly one choice of the powers. How many choices has each?`,
        ],
        solution: `Each divisor is $${shape}$ with ${listed(ranges)}, one divisor for each choice. So there are $${counts.join(" \\times ")} = ${total}$.`,
        params: { factors: factors.map(({ p, k }) => `${p}^${k}`).join(",") },
      };
    },
  },

  "f10.finite.list-count": {
    version: "1",
    make(rng) {
      const { a, d, k } = draw(
        () => ({ a: rng.int(1, 30), d: rng.int(2, 9), k: rng.int(8, 60) }),
        (x) => !(x.a === 5 && x.d === 7 && x.k === 21),
      );
      const b = a + k * d;
      return {
        prompt: `How many numbers are in the list $${a}, ${a + d}, ${a + 2 * d}, \\ldots, ${b}$?`,
        answer: integer(k + 1),
        hints: [
          `Send each number $t$ to $\\frac{t - ${a}}{${d}}$. Which numbers does the list pair with?`,
        ],
        solution: `Sending $t$ to $\\frac{t - ${a}}{${d}}$ pairs the list with $0, 1, \\ldots, ${k}$, since $\\frac{${b} - ${a}}{${d}} = ${k}$. That is $${k} + 1 = ${k + 1}$ numbers.`,
        params: { a, d, b },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Countable sets

export const COUNTABLE: Record<string, Generator> = {
  "f10.countable.pair-place": {
    version: "1",
    make(rng) {
      const { a, b } = draw(
        () => ({ a: rng.int(0, 9), b: rng.int(0, 9) }),
        (x) => !(x.a === 2 && x.b === 3) && x.a + x.b >= 3,
      );
      const s = a + b;
      const before = (s * (s + 1)) / 2;
      const place = before + a + 1;
      const earlier = range(0, a - 1).map((i) => `$(${i}, ${s - i})$`);
      const within =
        a === 0
          ? `$(0, ${s})$ comes first in its own diagonal`
          : `$(${a}, ${b})$ comes after ${earlier.length <= 3 ? listed(earlier) : `the ${a} pairs from $(0, ${s})$ to $(${a - 1}, ${s - a + 1})$`} in its own diagonal, so it is ${ORDINALS[a]}`;
      return {
        prompt: `The pairs of natural numbers are listed by diagonals, $(0, 0)$, then $(0, 1), (1, 0)$, then $(0, 2), (1, 1), (2, 0)$, and so on. At which place is $(${a}, ${b})$, counting $(0, 0)$ as place $1$?`,
        answer: integer(place),
        hints: [
          `The diagonals before the one with $a + b = ${s}$ hold $1 + 2 + \\cdots + ${s}$ pairs. Where in its own diagonal is $(${a}, ${b})$?`,
        ],
        solution: `The diagonals with $a + b$ from $0$ to $${s - 1}$ hold $1 + 2 + \\cdots + ${s} = ${before}$ pairs. ${within.charAt(0).toUpperCase()}${within.slice(1)}. That is place $${before} + ${a + 1} = ${place}$.`,
        params: { a, b },
      };
    },
  },

  "f10.countable.integer-place": {
    version: "1",
    make(rng) {
      const k = draw(
        () => rng.int(-40, 40),
        (x) => x !== 0 && x !== -7,
      );
      const n = Math.abs(k);
      const place = k > 0 ? 2 * n : 2 * n + 1;
      return {
        prompt: `The integers are listed $0, 1, -1, 2, -2, 3, -3, \\ldots$. At which place is $${k}$?`,
        answer: integer(place),
        hints: ["A positive integer $n$ is at place $2n$, and $-n$ comes straight after it."],
        solution:
          k > 0
            ? `$0$ is at place $1$, and each $n \\ge 1$ is at place $2n$ with $-n$ just after. So $${k}$ is at place $2 \\times ${n} = ${place}$.`
            : `$0$ is at place $1$, and each $n \\ge 1$ is at place $2n$ with $-n$ just after, at place $2n + 1$. So $${k}$ is at place $2 \\times ${n} + 1 = ${place}$.`,
        params: { k },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Cantor's diagonal argument

/** A term a·n + b·k as the lessons write it: n + k, 2n + 3k. */
const term = (a: number, b: number) => `${a === 1 ? "" : a}n + ${b === 1 ? "" : b}k`;

export const DIAGONAL: Record<string, Generator> = {
  "f10.diagonal.flip": {
    version: "1",
    make(rng) {
      const rows = draw(
        () => range(1, 5).map(() => range(1, 5).map(() => rng.int(0, 1))),
        (r) => r.map((row) => row.join("")).join(",") !== "01101,11010,00111,10100,01011",
      );
      const diagonal = rows.map((row, n) => row[n]);
      const d = diagonal.map((x) => 1 - x);
      const ones = d.filter((x) => x === 1).length;
      const shown = rows.map((row, n) => `$s_${n + 1} = ${row.join("")}\\ldots$`);
      return {
        prompt: `A list of sequences of $0$s and $1$s begins ${listed(shown)}. The sequence $d$ has at each place $n$ the opposite of the digit of $s_n$ at place $n$. How many of the first five digits of $d$ are $1$?`,
        answer: integer(ones),
        hints: [
          "Read the diagonal, the digit of $s_1$ at place $1$, of $s_2$ at place $2$, and so on, then flip each.",
        ],
        solution: `The diagonal digits are ${each(diagonal)}. Flipped, they give $d = ${d.join("")}\\ldots$, which has $${ones}$ ${ones === 1 ? "one" : "ones"} among its first five digits.`,
        params: { rows: rows.map((row) => row.join("")).join(",") },
      };
    },
  },

  "f10.diagonal.rule": {
    version: "1",
    make(rng) {
      const { a, b, m, N } = draw(
        () => ({ a: rng.int(1, 3), b: rng.int(1, 3), m: rng.int(2, 9), N: rng.int(10, 40) }),
        (x) => !(x.a === 1 && x.b === 1 && x.m === 3 && x.N === 20) && (x.a + x.b) % x.m !== 0,
      );
      const c = a + b;
      const g = gcd(c, m);
      const step = m / g;
      const ones = range(1, N).filter((n) => (c * n) % m === 0).length;
      const answer = N - ones;
      const diag = `${c}n`;
      const when =
        g === 1
          ? `$${m}$ divides $${diag}$ exactly when $${m}$ divides $n$, as $${c}$ and $${m}$ share no factor`
          : `$${m}$ divides $${diag}$ exactly when $${step}$ divides $n$`;
      return {
        prompt: `For each $n \\ge 1$, the sequence $s_n$ has digit $1$ at place $k$ when $${term(a, b)}$ is divisible by $${m}$, and $0$ otherwise. The sequence $d$ has at each place $n$ the opposite of the digit of $s_n$ at place $n$. How many of the first $${N}$ digits of $d$ are $1$?`,
        answer: integer(answer),
        hints: [
          `On the diagonal $k = n$, so the digit of $s_n$ at place $n$ is $1$ exactly when $${diag}$ is divisible by $${m}$.`,
        ],
        solution: `On the diagonal, $k = n$, so $s_n$ has a $1$ at place $n$ exactly when $${m}$ divides $${diag}$. Here ${when}, which happens $${ones}$ ${ones === 1 ? "time" : "times"} from $1$ to $${N}$. $d$ flips those to $0$s and the other $${answer}$ digits to $1$s. So $${answer}$ of the first $${N}$ digits of $d$ are $1$.`,
        params: { a, b, m, N },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// The uncountability of the real numbers

export const REALS: Record<string, Generator> = {
  "f10.reals.build": {
    version: "1",
    make(rng) {
      const rows = draw(
        () =>
          range(0, 4).map((n) =>
            range(0, 4).map((k) => (k === n && rng.next() < 0.4 ? 5 : rng.int(0, 9))),
          ),
        (r) => r.map((row) => row.join("")).join(",") !== "38512,65091,11673,90412,27745",
      );
      const diagonal = rows.map((row, n) => row[n]);
      const y = diagonal.map((x) => (x === 5 ? 4 : 5));
      const shown = rows.map((row, n) => `$x_${n + 1} = 0.${row.join("")}\\ldots$`);
      const fives = diagonal.filter((x) => x === 5).length;
      return {
        prompt: `A list of numbers between $0$ and $1$ begins ${listed(shown)}. The number $y$ has digit $5$ at place $n$, unless the digit of $x_n$ at place $n$ is $5$, when it has $4$. What are the first five digits of $y$ after the point?`,
        answer: integer(Number(y.join(""))),
        hints: [
          "Read the digit of $x_1$ at place $1$, of $x_2$ at place $2$, and so on. Which of them are $5$?",
        ],
        solution: `The diagonal digits are ${each(diagonal)}. ${
          fives === 0
            ? "None is $5$, so every digit of $y$ is $5$"
            : "Each $5$ gives a $4$ in $y$, and every other digit a $5$"
        }, so $y = 0.${y.join("")}\\ldots$.`,
        params: { rows: rows.map((row) => row.join("")).join(",") },
      };
    },
  },

  "f10.reals.two": {
    version: "1",
    make(rng) {
      const fractions = draw(
        () => {
          const out: Array<[number, number]> = [];
          while (out.length < 6) {
            const q = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 16, 20, 25, 40]);
            const p = rng.int(1, q - 1);
            if (gcd(p, q) !== 1 || out.some(([x, y]) => x === p && y === q)) continue;
            out.push([p, q]);
          }
          return out;
        },
        (f) => f.map(([p, q]) => `${p}/${q}`).join(",") !== "1/4,1/3,3/8,2/7,7/20,5/6",
      );
      const stops = fractions.filter(([p, q]) => terminates(p, q));
      const tex = fractions.map(([p, q]) => `$\\frac{${p}}{${q}}$`);
      const named = (fs: Array<[number, number]>) => fs.map(([p, q]) => `\\frac{${p}}{${q}}`);
      return {
        prompt: `How many of these numbers have two decimals, one ending in $0$s and one in $9$s? ${listed(tex)}.`,
        answer: integer(stops.length),
        hints: [
          "A fraction in lowest terms has a terminating decimal exactly when its denominator has no prime factor but $2$ and $5$.",
        ],
        solution:
          stops.length === 0
            ? "Every denominator has a prime factor other than $2$ and $5$, so every decimal repeats for ever, and each number has one decimal only. So $0$."
            : `${stops.length === 1 ? "Only" : "The terminating decimals are"} ${each(named(stops))}${stops.length === 1 ? " terminates" : ""}, as ${stops.length === 1 ? "its denominator has" : "their denominators have"} no prime factor but $2$ and $5$. A terminating decimal also has a second one ending in $9$s. The others repeat for ever and have one decimal each. So $${stops.length}$.`,
        params: { fractions: fractions.map(([p, q]) => `${p}/${q}`).join(",") },
      };
    },
  },
};
