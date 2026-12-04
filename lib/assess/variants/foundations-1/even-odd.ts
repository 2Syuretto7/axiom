/**
 * Generators for Even and odd: halving, writing odd numbers as twice a
 * number plus one, and deciding the parity of sums and products without
 * working them out.
 */
import type { Generator } from "../types";
import { choose, integer } from "./shared";

const parity = (n: number) => (n % 2 === 0 ? "even" : "odd");

/**
 * The four answers a quick parity question offers, each with its reason:
 * one is right for any two numbers, and the last is always a mistake.
 */
export const SUM_ANSWERS = [
  "Even, as both numbers are odd",
  "Even, as both numbers are even",
  "Odd, as one number is even and one is odd",
  "Odd, as both numbers are odd",
];
export const PRODUCT_ANSWERS = [
  "Odd, as both factors are odd",
  "Even, as at least one factor is even",
  "Even, as both factors are odd",
  "Odd, as one factor is odd",
];

/** The right answer about $a + b$. */
export const sumAnswer = (a: number, b: number) =>
  SUM_ANSWERS[a % 2 === 1 && b % 2 === 1 ? 0 : a % 2 === 0 && b % 2 === 0 ? 1 : 2];

/** The right answer about $a \times b$. */
export const productAnswer = (a: number, b: number) =>
  PRODUCT_ANSWERS[a % 2 === 1 && b % 2 === 1 ? 0 : 1];

export const EVEN_ODD: Record<string, Generator> = {
  "f1.even-odd.half": {
    version: "1",
    make(rng) {
      const k = rng.int(6, 99);
      const n = 2 * k;
      return {
        prompt: `$${n}$ is even, so $${n} = 2 \\times k$ for some whole number $k$. What is $k$?`,
        answer: integer(k),
        hints: [`Split $${n}$ things into pairs. How many pairs are there?`],
        solution: `$2 \\times ${k} = ${n}$, so $k = ${k}$.`,
        params: { n },
      };
    },
  },

  "f1.even-odd.odd-k": {
    version: "1",
    make(rng) {
      const k = rng.int(5, 99);
      const n = 2 * k + 1;
      return {
        prompt: `$${n}$ is odd, so $${n} = 2 \\times k + 1$ for some whole number $k$. What is $k$?`,
        answer: integer(k),
        hints: ["Take away the one left over. How many pairs are in what remains?"],
        solution: `$${n} - 1 = ${n - 1} = 2 \\times ${k}$, so $${n} = 2 \\times ${k} + 1$ and $k = ${k}$.`,
        params: { n },
      };
    },
  },

  "f1.even-odd.sum": {
    version: "2",
    make(rng) {
      const a = rng.int(11, 99);
      const b = rng.int(11, 99);
      const sum = a + b;
      const why =
        a % 2 === b % 2
          ? `$${a}$ and $${b}$ are both ${parity(a)}, and the sum of two ${parity(a)} numbers is **even**.`
          : `$${a}$ is ${parity(a)} and $${b}$ is ${parity(b)}, and the sum of an even number and an odd number is **odd**.`;
      return {
        prompt: `Without adding them, is $${a} + ${b}$ even or odd?`,
        answer: choose(SUM_ANSWERS, sumAnswer(a, b)),
        hints: ["Look at the last digit of each number, then use the theorem on sums."],
        solution: `${why} (It is $${sum}$.)`,
        params: { a, b },
      };
    },
  },

  "f1.even-odd.product": {
    version: "2",
    make(rng) {
      const a = rng.int(11, 29);
      const b = rng.int(11, 29);
      const p = a * b;
      const why =
        a % 2 === 1 && b % 2 === 1
          ? "Both factors are odd, and the product of two odd numbers is **odd**."
          : a % 2 === 0 && b % 2 === 0
            ? "Both factors are even, and a product with an even factor is **even**."
            : `$${a % 2 === 0 ? a : b}$ is even, and a product with an even factor is **even**.`;
      return {
        prompt: `Without multiplying, is $${a} \\times ${b}$ even or odd?`,
        answer: choose(PRODUCT_ANSWERS, productAnswer(a, b)),
        hints: ["Is either factor even?"],
        solution: `${why} (It is $${p}$.)`,
        params: { a, b },
      };
    },
  },
};
