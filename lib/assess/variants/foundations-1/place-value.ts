/**
 * Generators for Place value: reading and writing numerals in base ten,
 * five and two. Every numeral here is short enough to typeset on one line of
 * a phone.
 */
import { numberWord } from "../random";
import type { Generator } from "../types";
import { count, integer } from "./shared";

const PLACES = ["ones", "tens", "hundreds"] as const;

export const PLACE_VALUE: Record<string, Generator> = {
  "f1.place-value.digit-value": {
    version: "1",
    make(rng) {
      // Four different digits, none of them zero, so the asked digit has one place.
      const digits = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
      const place = rng.int(0, 2);
      const digit = digits[3 - place];
      const value = digit * 10 ** place;
      const numeral = `${digits[0]}{,}${digits.slice(1).join("")}`;
      const name = PLACES[place];
      return {
        prompt: `In $${numeral}$, what number does the digit $${digit}$ stand for?`,
        answer: integer(value),
        hints: [`Which place is the $${digit}$ in?`],
        solution:
          place === 0
            ? `The $${digit}$ is in the ones place, so it stands for ${digit} ones, which is $${value}$.`
            : `The $${digit}$ is in the ${name} place, so it stands for ${digit} ${name}, which is $${value}$.`,
        params: { numeral: digits.join(""), place },
      };
    },
  },

  "f1.place-value.write": {
    version: "1",
    make(rng) {
      const h = rng.int(1, 9);
      // An empty place is the point of the question, so it comes up often.
      const t = rng.next() < 0.35 ? 0 : rng.int(1, 9);
      const o = rng.next() < 0.2 ? 0 : rng.int(1, 9);
      const n = 100 * h + 10 * t + o;
      const empty = [t === 0 ? "tens" : null, o === 0 ? "ones" : null].filter(Boolean);
      return {
        prompt: `Write the number made of ${count(h, "hundred")}, ${count(t, "ten")} and ${count(o, "one")}.`,
        answer: integer(n),
        hints: ["An empty place still needs a digit."],
        solution: empty.length
          ? `Write the hundreds, tens and ones digits in order, with $0$ holding the empty ${empty.join(" and ")} ${empty.length === 1 ? "place" : "places"}. The numeral is $${n}$.`
          : `Write the hundreds, tens and ones digits in order. The numeral is $${n}$.`,
        params: { h, t, o },
      };
    },
  },

  "f1.place-value.tens-in": {
    version: "1",
    make(rng) {
      const tens = rng.int(11, 99);
      const n = tens * 10;
      const h = Math.floor(tens / 10);
      const t = tens % 10;
      return {
        prompt: `How many tens make $${n}$ altogether?`,
        answer: integer(tens),
        hints: ["Each hundred is ten tens."],
        solution: `$${n}$ is ${count(h, "hundred")} and ${count(t, "ten")}. Each hundred unbundles into ten tens, so the hundreds make $${h * 10}$ tens, and $${h * 10} + ${t} = ${tens}$ tens in all.`,
        params: { n },
      };
    },
  },

  "f1.place-value.read-five": {
    version: "1",
    make(rng) {
      const three = rng.next() < 0.6;
      const d2 = three ? rng.int(1, 4) : 0;
      const d1 = three ? rng.int(0, 4) : rng.int(1, 4);
      const d0 = rng.int(0, 4);
      const n = 25 * d2 + 5 * d1 + d0;
      const numeral = three ? `${d2}${d1}${d0}` : `${d1}${d0}`;
      const parts = [
        three ? count(d2, "twenty-five") : null,
        count(d1, "five"),
        count(d0, "one"),
      ].filter(Boolean) as string[];
      const listed = `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
      return {
        prompt: `What number does the base-five numeral $${numeral}$ name?`,
        answer: integer(n),
        hints: [
          three
            ? "In base five, the places count ones, fives and twenty-fives."
            : "In base five, the places count ones and fives.",
        ],
        solution: three
          ? `$${numeral}$ in base five is ${listed}. The twenty-fives make $${25 * d2}$ and the fives make $${5 * d1}$, so it names $${25 * d2} + ${5 * d1} + ${d0} = ${n}$.`
          : `$${numeral}$ in base five is ${listed}. The fives make $${5 * d1}$, so it names $${5 * d1} + ${d0} = ${n}$.`,
        params: { numeral },
      };
    },
  },

  "f1.place-value.read-two": {
    version: "1",
    make(rng) {
      const length = rng.int(4, 6);
      const digits = [1, ...Array.from({ length: length - 1 }, () => rng.int(0, 1))];
      const numeral = digits.join("");
      const worth = digits.map((d, i) => d * 2 ** (length - 1 - i));
      const n = worth.reduce((a, b) => a + b, 0);
      const names = ["one", "two", "four", "eight", "sixteen", "thirty-two"];
      const parts = digits.map((d, i) => count(d, names[length - 1 - i]));
      const listed = `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
      const sum = worth.filter((w) => w > 0);
      return {
        prompt: `What number does the base-two numeral $${numeral}$ name?`,
        answer: integer(n),
        hints: [
          `In base two, the places count ${names
            .slice(0, length)
            .map((x) => `${x}s`)
            .join(", ")
            .replace(/, ([^,]*)$/, " and $1")}.`,
        ],
        solution:
          sum.length === 1
            ? `From the left, $${numeral}$ is ${listed}, which is $${n}$.`
            : `From the left, $${numeral}$ is ${listed}: $${sum.join(" + ")} = ${n}$.`,
        params: { numeral },
      };
    },
  },

  "f1.place-value.write-five": {
    version: "1",
    make(rng) {
      const n = rng.int(6, 99);
      const word = numberWord(n);
      const q2 = Math.floor(n / 25);
      const r2 = n % 25;
      const q1 = Math.floor(r2 / 5);
      const r1 = r2 % 5;
      const numeral = q2 > 0 ? `${q2}${q1}${r1}` : `${q1}${r1}`;
      const solution =
        q2 > 0
          ? `${cap(word)} things make ${count(q2, "bundle")} of twenty-five, with ${numberWord(r2)} left. Those make ${count(q1, "five")} and ${count(r1, "one")}. The numeral is $${numeral}$.`
          : `${cap(word)} things make ${count(q1, "bundle")} of five, with ${numberWord(r1)} left. That is fewer than five fives, so no twenty-five forms. The numeral is $${numeral}$.`;
      return {
        prompt: `Write ${word} in base five.`,
        answer: integer(Number(numeral)),
        hints: [
          n >= 25
            ? `Bundle ${word} things in twenty-fives first, then bundle what is left in fives.`
            : `Bundle ${word} things in fives. How many fives, and how many left?`,
        ],
        solution,
        params: { n },
      };
    },
  },
};

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
