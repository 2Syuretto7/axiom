/**
 * Generators for the number facts of Foundations 1: addition, subtraction,
 * multiplication and division with remainder. Each makes a fresh question of
 * the same shape as its template, with the answer and the worked solution
 * computed from the numbers chosen.
 */
import { numberWord } from "../random";
import type { Generator } from "../types";
import { count, each, integer, math, NAMES, nextTen, range, split } from "./shared";

export const ADDITION: Record<string, Generator> = {
  "f1.addition.small": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const sum = a + b;
      // Make a ten first when the sum passes ten.
      const fill = 10 - a;
      const solution =
        sum > 10
          ? `Counting on from $${a}$ ${numberWord(b)} times reaches $${sum}$. Or split $${b}$ as $${fill} + ${b - fill}$, so $${a} + ${b} = (${a} + ${fill}) + ${b - fill}$, which is $10 + ${b - fill} = ${sum}$.`
          : `Counting on from $${a}$ ${numberWord(b)} times reaches $${sum}$, so $${a} + ${b} = ${sum}$.`;
      return {
        prompt: `What is $${a} + ${b}$?`,
        answer: integer(sum),
        hints: [
          sum > 10
            ? `Count on $${b}$ from $${a}$, or think of $${a} + ${fill} + ${b - fill}$.`
            : `Count on $${b}$ from $${a}$.`,
        ],
        solution,
        params: { a, b },
      };
    },
  },

  "f1.addition.count-on": {
    version: "1",
    make(rng) {
      const start = rng.int(10, 95);
      const hops = rng.int(3, 7);
      const end = start + hops;
      return {
        prompt: `Start at $${start}$ on the number line and make $${hops}$ hops of one forwards. Where do you land?`,
        answer: integer(end),
        hints: [`Say the next ${numberWord(hops)} numbers after $${start}$.`],
        solution: `The hops land on ${each(range(start + 1, end))}. You end on $${end}$, which is $${start} + ${hops}$.`,
        params: { start, hops },
      };
    },
  },

  "f1.addition.two-digit": {
    version: "1",
    make(rng) {
      const a = rng.int(11, 99);
      const b = rng.int(11, 99);
      const [at, ao] = split(a);
      const [bt, bo] = split(b);
      const tens = (at + bt) * 10;
      const ones = ao + bo;
      return {
        prompt: `What is $${a} + ${b}$?`,
        answer: integer(a + b),
        hints: ["Add the tens, then the ones, then put them together."],
        solution: `The tens give $${at * 10} + ${bt * 10} = ${tens}$ and the ones give $${ao} + ${bo} = ${ones}$. Together, $${tens} + ${ones} = ${a + b}$.`,
        params: { a, b },
      };
    },
  },

  "f1.addition.missing": {
    version: "1",
    make(rng) {
      let a = rng.int(11, 79);
      if (a % 10 === 0) a += rng.int(1, 9);
      const ten = nextTen(a);
      const target = ten + 10 * rng.int(1, Math.floor((100 - ten) / 10));
      const first = ten - a;
      const rest = target - ten;
      const gap = target - a;
      return {
        prompt: `What number must be added to $${a}$ to make $${target}$?`,
        answer: integer(gap),
        hints: [`Count on from $${a}$ to $${ten}$, then from $${ten}$ to $${target}$.`],
        solution: `From $${a}$ to $${ten}$ is ${count(first, "hop")}, and from $${ten}$ to $${target}$ is $${rest}$ more, so $${gap}$ in all. Check: $${a} + ${gap} = ${target}$.`,
        params: { a, target },
      };
    },
  },

  "f1.addition.hops-between": {
    version: "1",
    make(rng) {
      const at = rng.int(1, 6);
      const bt = rng.int(at + 2, 9);
      const a = at * 10 + rng.int(1, 9);
      const b = bt * 10 + rng.int(1, 9);
      const up = nextTen(a);
      const down = bt * 10;
      const n = b - a;
      return {
        prompt: `How many hops of one take you from $${a}$ to $${b}$ on the number line?`,
        answer: integer(n),
        hints: [`From $${a}$ to $${up}$, then from $${up}$ to $${down}$, then to $${b}$.`],
        solution: `From $${a}$ to $${up}$ is $${up - a}$ ${up - a === 1 ? "hop" : "hops"}, from $${up}$ to $${down}$ is $${down - up}$, and from $${down}$ to $${b}$ is $${b - down}$. That makes $${n}$, and indeed $${a} + ${n} = ${b}$.`,
        params: { a, b },
      };
    },
  },
};

export const SUBTRACTION: Record<string, Generator> = {
  "f1.subtraction.basic": {
    version: "1",
    make(rng) {
      const b = rng.int(2, 9);
      const c = rng.int(2, 9);
      const a = b + c;
      return {
        prompt: `What is $${a} - ${b}$?`,
        answer: integer(c),
        hints: [`What do you add to $${b}$ to get $${a}$?`],
        solution: `$${b} + ${c} = ${a}$, so $${a} - ${b} = ${c}$.`,
        params: { a, b },
      };
    },
  },

  "f1.subtraction.borrow": {
    version: "1",
    make(rng) {
      // A ones column that needs a ten opened, and at least one ten left in the answer.
      const bo = rng.int(2, 9);
      const ao = rng.int(0, bo - 1);
      const bt = rng.int(1, 7);
      const at = rng.int(bt + 2, 9);
      const a = at * 10 + ao;
      const b = bt * 10 + bo;
      const c = a - b;
      return {
        prompt: `What is $${a} - ${b}$?`,
        answer: integer(c),
        hints: [`You cannot take ${bo} ones from ${ao} ones. Open a ten.`],
        solution: `Unbundle a ten, so $${a}$ is ${at - 1} tens and ${ao + 10} ones. Then $${ao + 10} - ${bo} = ${ao + 10 - bo}$ ones and $${at - 1} - ${bt} = ${at - 1 - bt}$ ${at - 1 - bt === 1 ? "ten" : "tens"}, giving $${c}$. Check: $${b} + ${c} = ${a}$.`,
        params: { a, b },
      };
    },
  },

  "f1.subtraction.how-many-more": {
    version: "1",
    make(rng) {
      const [first, second] = rng.pick(NAMES);
      const things = rng.pick(["marbles", "stamps", "shells", "cards", "beads"]);
      let small = rng.int(12, 68);
      if (small % 10 === 0) small += rng.int(1, 9);
      const ten = nextTen(small);
      const big = rng.int(ten + 1, 99);
      const n = big - small;
      return {
        prompt: `${first} has ${big} ${things} and ${second} has ${small}. How many more ${things} does ${first} have?`,
        answer: integer(n),
        hints: [
          `Pair off ${second}'s ${things} with ${first}'s. How many of ${first}'s are left over?`,
        ],
        solution: `The difference is $${big} - ${small}$, the number you add to $${small}$ to get $${big}$. Counting on, $${small} + ${ten - small} = ${ten}$ and $${ten} + ${big - ten} = ${big}$, so the difference is $${n}$.`,
        params: { first, things, big, small },
      };
    },
  },
};

export const MULTIPLICATION: Record<string, Generator> = {
  "f1.multiplication.basic": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const p = a * b;
      return {
        prompt: `What is $${a} \\times ${b}$?`,
        answer: integer(p),
        hints: [`${capital(numberWord(a))} groups of ${numberWord(b)}. Add $${b}$ ${times(a)}.`],
        solution: `$${a} \\times ${b}$ is ${numberWord(a)} groups of ${numberWord(b)}. Count in steps of $${b}$, one step for each group: ${each(range(1, a).map((k) => k * b))}. So $${a} \\times ${b} = ${p}$.`,
        params: { a, b },
      };
    },
  },

  "f1.multiplication.ten": {
    version: "1",
    make(rng) {
      const n = rng.int(11, 99);
      const [t, o] = split(n);
      return {
        prompt: `What is $10 \\times ${n}$?`,
        answer: integer(10 * n),
        hints: ["Each bundle becomes one bundle of the next place up."],
        solution: `$${n}$ is ${t} tens and ${o} ones. Ten times that is ${t} hundreds, ${o} tens and 0 ones, which is $${10 * n}$.`,
        params: { n },
      };
    },
  },

  "f1.multiplication.split": {
    version: "1",
    make(rng) {
      const a = rng.int(3, 9);
      let b = rng.int(12, 49);
      if (b % 10 === 0) b += rng.int(1, 9);
      const [t, o] = split(b);
      const p = a * b;
      return {
        prompt: `What is $${a} \\times ${b}$?`,
        answer: integer(p),
        hints: [`Split $${b}$ as $${t * 10} + ${o}$ and use the distributive law.`],
        solution: `$${a} \\times ${b} = ${a} \\times ${t * 10} + ${a} \\times ${o}$, which is $${a * t * 10} + ${a * o} = ${p}$.`,
        params: { a, b },
      };
    },
  },

  "f1.multiplication.two-digit": {
    version: "1",
    make(rng) {
      const a = rng.int(11, 19);
      const b = rng.int(11, 19);
      const o = b - 10;
      return {
        prompt: `What is $${a} \\times ${b}$?`,
        answer: integer(a * b),
        hints: ["Split one factor into tens and ones."],
        solution: `$${a} \\times ${b} = ${a} \\times 10 + ${a} \\times ${o}$, which is $${a * 10} + ${a * o} = ${a * b}$.`,
        params: { a, b },
      };
    },
  },

  "f1.multiplication.area": {
    version: "1",
    make(rng) {
      const long = rng.int(4, 15);
      const wide = rng.int(2, long - 1);
      const area = long * wide;
      return {
        prompt: `A rectangle is ${long} centimetres long and ${wide} centimetres wide. What is its area, in square centimetres?`,
        answer: integer(area),
        hints: [`It can be cut into ${wide} rows of ${long} unit squares.`],
        solution: `The rectangle is an array of ${wide} rows of ${long} unit squares, so its area is $${wide} \\times ${long} = ${area}$ square centimetres.`,
        params: { long, wide },
      };
    },
  },
};

export const DIVISION: Record<string, Generator> = {
  "f1.division.remainder": {
    version: "1",
    make(rng) {
      const b = rng.int(2, 9);
      const q = rng.int(2, 12);
      const r = rng.int(1, b - 1);
      const a = b * q + r;
      return {
        prompt: `What is the remainder when $${a}$ is divided by $${b}$?`,
        answer: integer(r),
        hints: [
          `Deal ${a} things to ${b} groups in rounds. How many are left when you cannot go round again?`,
        ],
        solution: `$${a} = ${b} \\times ${q} + ${r}$, and $${r} < ${b}$, so the remainder is $${r}$.`,
        params: { a, b },
      };
    },
  },

  "f1.division.quotient": {
    version: "1",
    make(rng) {
      const b = rng.int(3, 9);
      const q = rng.int(3, 12);
      const r = rng.int(1, b - 1);
      const a = b * q + r;
      return {
        prompt: `What is the quotient when $${a}$ is divided by $${b}$?`,
        answer: integer(q),
        hints: [`Find the largest multiple of $${b}$ that is no more than $${a}$.`],
        solution: `$${b} \\times ${q} = ${b * q}$ and $${b} \\times ${q + 1} = ${b * (q + 1)}$ is too big, so $${a} = ${b} \\times ${q} + ${r}$ with $${r} < ${b}$. The quotient is $${q}$.`,
        params: { a, b },
      };
    },
  },

  "f1.division.exact": {
    version: "1",
    make(rng) {
      const b = rng.int(2, 9);
      const q = rng.int(2, 12);
      const a = b * q;
      return {
        prompt: `What is $${a} \\div ${b}$?`,
        answer: integer(q),
        hints: [`What do you multiply $${b}$ by to get $${a}$?`],
        solution: `$${b} \\times ${q} = ${a}$, so $${a} \\div ${b} = ${q}$.`,
        params: { a, b },
      };
    },
  },

  "f1.division.dividend": {
    version: "1",
    make(rng) {
      const b = rng.int(3, 9);
      const q = rng.int(2, 15);
      const r = rng.int(1, b - 1);
      const a = b * q + r;
      return {
        prompt: `A number is divided by $${b}$. The quotient is $${q}$ and the remainder is $${r}$. What is the number?`,
        answer: integer(a),
        hints: ["The division theorem says $a = b \\times q + r$."],
        solution: `The number is $${b} \\times ${q} + ${r} = ${a}$. Check that $${r} < ${b}$, so this really is a division with remainder.`,
        params: { b, q, r },
      };
    },
  },
};

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const times = (n: number) => (n === 2 ? "twice" : `${numberWord(n)} times`);
