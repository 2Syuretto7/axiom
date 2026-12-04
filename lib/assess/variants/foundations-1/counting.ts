/**
 * Generators for the Counting items. Each makes a fresh question of the same
 * shape as its template, with the answer and worked solution computed from
 * the numbers chosen.
 */
import type { AnswerSpec } from "@/lib/assess/answers";
import { numberWord, type Rng } from "../random";
import type { Generator } from "../types";

const integer = (n: number): AnswerSpec => ({
  kind: "expression",
  expected: String(n),
  form: "integer",
});
const list = (xs: Array<number | string>) => xs.join(", ");
const math = (x: number | string) => `$${x}$`;

/** Each as its own formula, so a line can break between them on a narrow screen. */
const each = (xs: Array<number | string>) =>
  `${xs.slice(0, -1).map(math).join(", ")} and ${math(xs.at(-1)!)}`;

/** A run of numbers: in full when short, otherwise its start and its end. */
const run = (xs: number[]) =>
  xs.length > 6
    ? `${xs.slice(0, 3).map(math).join(", ")} and so on, up to ${math(xs.at(-1)!)}`
    : each(xs);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** Four of the principles, so a quick question is a choice of four. */
const PRINCIPLES = ["One-to-one", "Stable order", "Cardinality", "Order irrelevance"];

const THINGS = [
  "apples",
  "shells",
  "marbles",
  "buttons",
  "pebbles",
  "stamps",
  "acorns",
  "coins",
  "beads",
  "leaves",
  "cards",
  "blocks",
] as const;

/** The principles in a fresh order, with the right one's new position. */
function principles(rng: Rng, right: string): { options: string[]; correct: number[] } {
  const options = rng.shuffle(PRINCIPLES);
  return { options, correct: [options.indexOf(right)] };
}

export const COUNTING: Record<string, Generator> = {
  "f1.counting.size": {
    version: "1",
    make(rng) {
      // Up to eight letters keeps the set on one line of a phone.
      const k = rng.int(3, 8);
      const letters = rng.shuffle("abcdefghijklmnopqrstuvwxyz".split("")).slice(0, k).sort();
      const set = `\\set{${letters.join(", ")}}`;
      return {
        prompt: `What is $\\card{${set}}$?`,
        answer: integer(k),
        hints: [
          "$\\card{A}$ is the number of members of $A$.",
          'Pair each letter with a number word, starting from "one".',
        ],
        solution: `Pair ${each(letters)} with ${list(range(1, k).map(numberWord))}. The last word used is ${numberWord(k)}, so $\\card{${set}} = ${k}$.`,
        params: { k, letters: letters.join("") },
      };
    },
  },

  "f1.counting.successor": {
    version: "1",
    make(rng) {
      // Often a number just before a new ten or hundred, where slips happen.
      const n = rng.pick([
        rng.int(10, 98),
        rng.int(1, 9) * 10 + 9,
        rng.int(1, 9) * 100 + 99,
        rng.int(100, 998),
      ]);
      return {
        prompt: `What is the successor of $${n}$?`,
        answer: integer(n + 1),
        hints: ["The successor of a number is the next one in the list."],
        solution: `The number after $${n}$ is $${n + 1}$, so the successor of $${n}$ is $${n + 1}$.`,
        params: { n },
      };
    },
  },

  "f1.counting.below": {
    version: "1",
    make(rng) {
      const n = rng.int(3, 40);
      const asked = rng.pick([
        `How many whole numbers are smaller than $${n}$?`,
        `How many whole numbers are less than $${n}$?`,
        `Counting from $0$, how many whole numbers come before $${n}$?`,
      ]);
      return {
        prompt: asked,
        answer: integer(n),
        hints: [
          "Remember that $0$ is a whole number.",
          "Write them out, starting from $0$, and count them.",
        ],
        solution: `The whole numbers smaller than $${n}$ are ${run(range(0, n - 1))}. Pairing them with one to ${numberWord(n)} uses ${numberWord(n)} words, so there are $${n}$.`,
        params: { n },
      };
    },
  },

  "f1.counting.from-to": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 40);
      const b = a + rng.int(4, 14);
      const n = b - a + 1;
      return {
        prompt: `How many whole numbers are there from $${a}$ to $${b}$, counting both $${a}$ and $${b}$?`,
        answer: integer(n),
        hints: [
          `Pair $${a}$ with "one", $${a + 1}$ with "two", and carry on.`,
          `Which word does $${b}$ get?`,
        ],
        solution: `Pair ${run(range(a, b))} with one to ${numberWord(n)}. The last word used is ${numberWord(n)}, so there are $${n}$.`,
        params: { a, b },
      };
    },
  },

  "f1.counting.pages": {
    version: "1",
    make(rng) {
      const a = rng.int(5, 60);
      const b = a + rng.int(8, 40);
      const n = b - a + 1;
      return {
        prompt: `Pages $${a}$ to $${b}$ of a book are torn out, both included. How many pages is that?`,
        answer: integer(n),
        hints: [
          `Try a smaller case first. How many pages are there from $${a}$ to $${a + 2}$?`,
          `From $${a}$ to $${a + 2}$ there are three pages, not two. Both ends count.`,
        ],
        solution: `Pair page $${a}$ with "one", page $${a + 1}$ with "two", and so on, up to page $${b}$, which gets "${numberWord(n)}". So $${n}$ pages are missing. Thinking "$${b}$ take away $${a}$" gives $${b - a}$, which forgets page $${a}$ itself.`,
        params: { a, b },
      };
    },
  },

  "f1.counting.skip": {
    version: "2",
    make(rng) {
      const things = rng.pick(THINGS);
      const n = rng.int(4, 12);
      const { options, correct } = principles(rng, "One-to-one");
      return {
        prompt: `A child counts ${numberWord(n)} ${things} but misses one, and says "${numberWord(n - 1)}". Which principle of counting did they break?`,
        answer: { kind: "choice", options, correct },
        hints: ["Which principle says that every thing must get a word?"],
        solution: `Every thing should get exactly one word. A missed ${things.slice(0, -1)} got no word, so the child broke **one-to-one**.`,
        params: { things, n, order: options.join("|") },
      };
    },
  },

  "f1.counting.last-word": {
    version: "2",
    make(rng) {
      const things = rng.pick(THINGS);
      const n = rng.int(3, 9);
      const words = range(1, n).map(numberWord);
      const { options, correct } = principles(rng, "Cardinality");
      return {
        prompt: `Asked how many ${things} there are, a child counts "${words.join(", ")}" correctly, then starts counting again from "one" instead of answering. Which principle have they not yet grasped?`,
        answer: { kind: "choice", options, correct },
        hints: ["The counting itself was correct. What is missing is the step after it."],
        solution: `The count was right, but the child did not see that the last word said, "${numberWord(n)}", answers the question. That is **cardinality**.`,
        params: { things, n, order: options.join("|") },
      };
    },
  },

  "f1.counting.fence": {
    version: "1",
    make(rng) {
      const gap = rng.int(2, 10);
      const gaps = rng.int(4, 20);
      const length = gap * gaps;
      const posts = gaps + 1;
      const at = range(0, gaps).map((i) => i * gap);
      return {
        prompt: `A straight fence is $${length}$ metres long. There is a post at each end, and a post every $${gap}$ metres in between. How many posts are there?`,
        answer: integer(posts),
        hints: [
          "List where the posts stand, in metres from one end.",
          `The posts stand at $0, ${gap}, ${2 * gap}, \\dots, ${length}$. Pair each of these with a number word.`,
        ],
        solution: `The posts stand at ${run(at)} metres. Pairing these with number words ends on ${numberWord(posts)}, so there are $${posts}$ posts. Thinking "${length} metres, one post every ${gap} metres, so ${gaps} posts" forgets the post at the start.`,
        params: { gap, gaps },
      };
    },
  },

  "f1.counting.rounds": {
    version: "1",
    make(rng) {
      const short = rng.int(2, 20);
      const long = short + rng.int(1, 12);
      const left = long - short;
      return {
        prompt: `In the proof of "Starts of the list", each round removes one word from each of two stretches. Suppose stretches of $${long}$ words and $${short}$ words could be matched. After how many rounds would the shorter stretch run out?`,
        answer: integer(short),
        hints: ["Each round takes one word from the shorter stretch."],
        solution: `The shorter stretch has $${short}$ words and loses one each round, so it runs out after $${short}$ rounds. The longer stretch still has $${left}$ ${left === 1 ? "word" : "words"} then, with no partners, which is the contradiction the proof needs.`,
        params: { long, short },
      };
    },
  },
};
