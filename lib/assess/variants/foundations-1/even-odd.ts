/**
 * Generators for Even and odd: halving, writing odd numbers as twice a
 * number plus one, and deciding the parity of sums and products without
 * working them out.
 */
import type { Generator } from "../types";
import { choose, integer } from "./shared";

const PARITY = ["Even", "Odd"];
const parity = (n: number) => (n % 2 === 0 ? "even" : "odd");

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
    version: "1",
    make(rng) {
      const a = rng.int(11, 99);
      const b = rng.int(11, 99);
      const sum = a + b;
      const right = sum % 2 === 0 ? "Even" : "Odd";
      const why =
        a % 2 === b % 2
          ? `$${a}$ and $${b}$ are both ${parity(a)}, and the sum of two ${parity(a)} numbers is **even**.`
          : `$${a}$ is ${parity(a)} and $${b}$ is ${parity(b)}, and the sum of an even number and an odd number is **odd**.`;
      return {
        prompt: `Without adding them, is $${a} + ${b}$ even or odd?`,
        answer: choose(PARITY, right),
        hints: ["Look at the last digit of each number, then use the theorem on sums."],
        solution: `${why} (It is $${sum}$.)`,
        params: { a, b },
      };
    },
  },

  "f1.even-odd.product": {
    version: "1",
    make(rng) {
      const a = rng.int(11, 29);
      const b = rng.int(11, 29);
      const p = a * b;
      const right = p % 2 === 0 ? "Even" : "Odd";
      const why =
        a % 2 === 1 && b % 2 === 1
          ? "Both factors are odd, and the product of two odd numbers is **odd**."
          : a % 2 === 0 && b % 2 === 0
            ? "Both factors are even, and a product with an even factor is **even**."
            : `$${a % 2 === 0 ? a : b}$ is even, and a product with an even factor is **even**.`;
      return {
        prompt: `Without multiplying, is $${a} \\times ${b}$ even or odd?`,
        answer: choose(PARITY, right),
        hints: ["Is either factor even?"],
        solution: `${why} (It is $${p}$.)`,
        params: { a, b },
      };
    },
  },
};
