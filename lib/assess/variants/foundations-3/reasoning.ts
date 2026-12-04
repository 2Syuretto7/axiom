/**
 * Generators for the reasoning of Foundations 3 where a quick question
 * turns on numbers: rhythms that coincide, a dilemma that leaves out a
 * remainder, and chains of likely links.
 *
 * Some ideas have one generator or none, since their quick questions are
 * about English passages rather than numbers. Fresh versions of those come
 * from the nightly variants, which an independent pass checks:
 * - Correlation has one: its other quick questions name the rival
 *   explanation (a common cause, the other direction) for a claim about
 *   the world.
 * - False dilemma has one: the rest sort pairs of English sentences into
 *   contraries and contradictories.
 * - Begging the question, equivocation, fallacies, source, straw man have
 *   none: every quick question there reads an argument written in English
 *   and names its flaw.
 */
import { numberWord } from "../random";
import type { Generator } from "../types";
import { big, each, integer } from "../foundations-1/shared";

const range = (a: number, b: number) =>
  Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** How the claims name a remainder: "a multiple of 4", "one more than a multiple of 4". */
const remainderText = (r: number, k: number) =>
  r === 0 ? `a multiple of $${k}$` : `${numberWord(r)} more than a multiple of $${k}$`;

const LINK_WORDS = ["", "", "two", "three", "four", "five"];

export const REASONING_3: Record<string, Generator> = {
  "f3.correlation.bells": {
    version: "1",
    make(rng) {
      for (;;) {
        const a = rng.int(2, 12);
        const b = rng.int(a + 1, 15);
        if (b % a === 0) continue;
        const together = (a * b) / gcd(a, b);
        return {
          prompt: `One bell rings every $${a}$ seconds and another every $${b}$, starting together. How often do they ring together, in seconds?`,
          answer: integer(together),
          hints: ["Find the first time both lists of rings share."],
          solution: `They ring together every $${together}$ seconds, the lowest common multiple of $${a}$ and $${b}$. Neither bell causes the other to ring.`,
          params: { a, b },
        };
      }
    },
  },

  "f3.false-dilemma.threes": {
    version: "1",
    make(rng) {
      const k = rng.int(3, 9);
      const [r1, r2] = rng
        .shuffle(range(0, Math.min(k - 1, 4)))
        .slice(0, 2)
        .sort((x, y) => x - y);
      const missing = range(0, k - 1).find((r) => r !== r1 && r !== r2)!;
      return {
        prompt: `"Every whole number is ${remainderText(r1, k)} or ${remainderText(r2, k)}." What is the smallest counterexample?`,
        answer: integer(missing),
        hints: [`What remainders can dividing by $${k}$ leave?`],
        solution: `Dividing by $${k}$ leaves ${each(range(0, k - 1))}. The claim allows only $${r1}$ and $${r2}$, and $${missing}$ is the smallest whole number with a remainder it forgets${missing === 0 ? ": $0$ is a multiple of every number" : ""}.`,
        params: { k, r1, r2 },
      };
    },
  },

  "f3.slippery-slope.two-links": {
    version: "1",
    make(rng) {
      const [a, b] = rng.pick([
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [9, 10],
      ]);
      const [c, d] = rng.pick([
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [9, 10],
      ]);
      const start = b * d * rng.int(2, 12);
      const middle = (start / b) * a;
      const end = (middle / d) * c;
      return {
        prompt: `Out of $${big(start)}$ futures, a first link holds in $${a}$ of every $${b}$, and a second link holds in $${c}$ of every $${d}$ of those that reach it. How many futures get past both?`,
        answer: integer(end),
        hints: [
          `Take $${a}$ in every $${b}$ of $${big(start)}$, then $${c}$ in every $${d}$ of that.`,
        ],
        solution: `$${big(start)} \\div ${b} \\times ${a} = ${big(middle)}$, then $${big(middle)} \\div ${d} \\times ${c} = ${big(end)}$.`,
        params: { start, a, b, c, d },
      };
    },
  },

  "f3.slippery-slope.thirds": {
    version: "1",
    make(rng) {
      for (;;) {
        const [a, b] = rng.pick([
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 5],
          [9, 10],
        ]);
        const links = rng.int(2, 5);
        const start = b ** links * rng.int(1, 3);
        if (start > 20_000) continue;
        const counts = [start];
        for (let i = 0; i < links; i++) counts.push((counts.at(-1)! / b) * a);
        const end = counts.at(-1)!;
        return {
          prompt: `Out of $${big(start)}$ futures, each of ${LINK_WORDS[links]} links holds in $${a}$ of every $${b}$ futures that reach it. How many get past all ${LINK_WORDS[links]}?`,
          answer: integer(end),
          hints: [`Take $${a}$ in every $${b}$, ${LINK_WORDS[links]} times over.`],
          solution: `${each(counts.map(big))}. The end is reached in only $${big(end)}$ of the $${big(start)}$ futures, fewer than any one link alone would suggest.`,
          params: { start, a, b, links },
        };
      }
    },
  },
};
