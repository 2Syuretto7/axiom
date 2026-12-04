/**
 * Generators for the logic of Foundations 1: truth values of compounds,
 * statements, counterexamples, necessary and sufficient conditions, and
 * validity. Each keeps its template's options and works the answer out
 * from the formulas or numbers chosen.
 *
 * Arguments, the remaining idea, has none: picking out a premise or a
 * conclusion is reading an English passage, so a fresh question needs a
 * fresh passage, which the nightly variants write and check.
 */
import { numberWord, type Rng } from "../random";
import type { Generator } from "../types";
import {
  bin,
  counterWorld,
  followsValidly,
  letter,
  literals,
  not,
  truth,
  workOut,
  WORLD_OPTIONS,
  worldText,
  type Formula,
  type Op,
} from "../worlds";
import { choose, each, integer } from "./shared";

// ---------------------------------------------------------------------------
// Not, and, or

const CONNECTIVE_OPTIONS = [
  "True",
  "False",
  "It depends on what $P$ and $Q$ say",
  "Neither, because its parts disagree",
];

const HINT: Record<"and" | "or", string> = {
  and: "A conjunction needs both parts.",
  or: "A disjunction needs at least one part.",
};

/** A compound of one connective over two literals, maybe negated, in a given world. */
function truthValue(op: "and" | "or"): Generator {
  return {
    version: "1",
    make(rng) {
      const w = { P: rng.next() < 0.5, Q: rng.next() < 0.5, R: false };
      const [x, y] = rng.shuffle([rng.pick(literals("P")), rng.pick(literals("Q"))]);
      const pair = bin(op, x, y);
      const f = rng.next() < 0.3 ? not(pair) : pair;
      const negations = f.tex.includes("\\neg");
      return {
        prompt: `$P$ is ${truth(w.P)} and $Q$ is ${truth(w.Q)}. What is the truth value of $${f.tex}$?`,
        answer: choose(CONNECTIVE_OPTIONS, f.value(w) ? "True" : "False"),
        hints: negations ? [HINT[op], "Work out each negation first."] : [HINT[op]],
        solution: workOut(f, w),
        params: { P: truth(w.P), Q: truth(w.Q), f: f.tex },
      };
    },
  };
}

// ---------------------------------------------------------------------------
// Statements

const WORDS = [
  "AXIOM",
  "PROOF",
  "LOGIC",
  "NUMBER",
  "PRIME",
  "THEOREM",
  "LEMMA",
  "ANSWER",
  "ZERO",
  "SQUARE",
  "CIRCLE",
  "TRUTH",
  "VALID",
  "SOUND",
  "PREMISE",
  "COUNT",
  "DIGIT",
  "FACTOR",
  "RULE",
  "SUM",
];

const STATEMENT_OPTIONS = [
  "True",
  "False",
  "It is not a statement",
  "It is true and false at once",
];

// ---------------------------------------------------------------------------
// Necessary and sufficient

type Property = { text: string; holds: (x: number) => boolean };

const multipleOf = (a: number): Property => ({
  text: a === 2 ? "even" : `a multiple of ${a}`,
  holds: (x) => x % a === 0,
});
const greaterThan = (n: number): Property => ({ text: `greater than ${n}`, holds: (x) => x > n });
const odd: Property = { text: "odd", holds: (x) => x % 2 === 1 };

const CONDITION_OPTIONS = [
  "Sufficient but not necessary",
  "Necessary but not sufficient",
  "Both",
  "Neither",
];

/** The first whole number, if any below a bound, that is one and not the other. */
const firstWith = (yes: Property, no: Property) => {
  for (let x = 0; x < 1000; x++) if (yes.holds(x) && !no.holds(x)) return x;
  return null;
};

/** Is being `a` necessary for being `b`, sufficient, both or neither, with the reason for each half. */
function condition(a: Property, b: Property) {
  const notNecessary = firstWith(b, a);
  const notSufficient = firstWith(a, b);
  const right =
    notNecessary === null
      ? notSufficient === null
        ? "Both"
        : "Necessary but not sufficient"
      : notSufficient === null
        ? "Sufficient but not necessary"
        : "Neither";
  const sufficient =
    notSufficient === null
      ? `Every whole number that is ${a.text} is ${b.text}, so it is **sufficient**.`
      : `$${notSufficient}$ is ${a.text} and not ${b.text}, so it is **not sufficient**.`;
  const necessary =
    notNecessary === null
      ? `Every whole number that is ${b.text} is ${a.text}, so it is **necessary**.`
      : `$${notNecessary}$ is ${b.text} and not ${a.text}, so it is **not necessary**.`;
  return {
    prompt: `For a whole number, is being ${a.text} necessary for being ${b.text}, sufficient, both or neither?`,
    answer: choose(CONDITION_OPTIONS, right),
    solution: `**${right}.** ${sufficient} ${necessary}`,
    params: { a: a.text, b: b.text },
  };
}

// ---------------------------------------------------------------------------

export const LOGIC_1: Record<string, Generator> = {
  "f1.connectives.and": truthValue("and"),
  "f1.connectives.or": truthValue("or"),

  "f1.statements.below-three": {
    version: "1",
    make(rng) {
      const n = rng.int(4, 99);
      return {
        prompt: `For how many whole numbers $x$ is the open sentence "$x$ is less than $${n}$" true?`,
        answer: integer(n),
        hints: [
          "Remember that $0$ is a whole number.",
          "What is the largest $x$ that makes it true?",
        ],
        solution: `It is true for $x = 0$, $x = 1$, $x = 2$ and so on up to $x = ${n - 1}$, and false for $${n}$ and every larger number. Counting $0$, that is $${n}$ whole numbers.`,
        params: { n },
      };
    },
  },

  "f1.statements.axiom": {
    version: "1",
    make(rng) {
      const word = rng.pick(WORDS);
      const length = word.length;
      const claim = length + rng.pick([-2, -1, 0, 0, 1, 2]);
      const spelt = `${word.split("").join(", ")} is ${numberWord(length)} letters`;
      return {
        prompt: `What is the truth value of the statement "The word ${word} has ${numberWord(claim)} letters"?`,
        answer: choose(STATEMENT_OPTIONS, claim === length ? "True" : "False"),
        hints: ["Count the letters."],
        solution:
          claim === length
            ? `${spelt}, so the statement is **true**. Counting settled it.`
            : `${spelt}, not ${numberWord(claim)}, so the statement is **false**. Counting settled it.`,
        params: { word, claim },
      };
    },
  },

  "f1.counterexamples.choose-all": {
    version: "1",
    make(rng) {
      const bound = rng.int(6, 20);
      const parity = rng.pick(["odd", "even"] as const);
      const fits = (x: number) => (x % 2 === 1) === (parity === "odd");
      const pick = (): number[] => {
        for (;;) {
          const xs = rng.shuffle(Array.from({ length: bound + 9 }, (_, i) => i + 1)).slice(0, 4);
          const breaks = xs.filter((x) => x < bound && !fits(x)).length;
          if (breaks >= 1 && breaks <= 3 && xs.some((x) => x >= bound))
            return xs.sort((a, b) => a - b);
        }
      };
      const xs = pick();
      const counter = xs.filter((x) => x < bound && !fits(x));
      const fitting = xs.filter((x) => x < bound && fits(x));
      const beyond = xs.filter((x) => x >= bound);
      const be = (ys: number[]) => (ys.length === 1 ? "is" : "are");
      const k = counter.length;
      const parts = [
        `${each(counter)} ${be(counter)} less than ${bound} and not ${parity}, so $${k}$ of the four ${k === 1 ? "is a counterexample" : "are counterexamples"}.`,
        fitting.length
          ? `${each(fitting)} ${be(fitting)} ${parity}, so ${fitting.length === 1 ? "it fits" : "they fit"} the claim.`
          : "",
        `${each(beyond)} ${be(beyond)} not less than ${bound}, so the claim says nothing about ${beyond.length === 1 ? "it" : "them"}.`,
      ];
      return {
        prompt: `How many of ${each(xs)} are counterexamples to "every whole number less than ${bound} is ${parity}"?`,
        answer: integer(k),
        hints: [`Check both halves. Is it less than ${bound}? Is it not ${parity}?`],
        solution: parts.filter(Boolean).join(" "),
        params: { bound, parity, xs: xs.join(",") },
      };
    },
  },

  "f1.counterexamples.multiple-three": {
    version: "1",
    make(rng) {
      const k = 2 * rng.int(1, 49) + 1;
      return {
        prompt: `What is the smallest counterexample greater than $0$ to "every multiple of ${k} is odd"?`,
        answer: integer(2 * k),
        hints: [
          `List the multiples of ${k}, starting from ${k}, until you reach one that is even.`,
        ],
        solution: `The multiples of ${k} greater than $0$ are $${k}, ${2 * k}, ${3 * k}, \\ldots$, and $${k}$ is odd. The next, $${2 * k}$, is even, so $${2 * k}$ is the smallest counterexample greater than $0$. ($0$ is a multiple of ${k} and even too, which is why the question asks for one greater than $0$.)`,
        params: { k },
      };
    },
  },

  "f1.definitions.fours": {
    version: "1",
    make(rng) {
      // Necessary, sufficient or neither, a third of the time each.
      const way = rng.int(0, 2);
      let a: number;
      let b: number;
      if (way === 0) {
        a = rng.int(2, 6);
        b = a * rng.int(2, Math.floor(24 / a));
      } else if (way === 1) {
        b = rng.int(2, 6);
        a = b * rng.int(2, Math.floor(24 / b));
      } else {
        do {
          a = rng.int(2, 12);
          b = rng.int(2, 12);
        } while (a % b === 0 || b % a === 0);
      }
      const c = condition(multipleOf(a), multipleOf(b));
      return {
        ...c,
        hints: [
          `Is every number that is ${multipleOf(a).text} also ${multipleOf(b).text}? And the other way round?`,
        ],
      };
    },
  },

  "f1.definitions.greater-than-one": {
    version: "1",
    make(rng) {
      const n = rng.int(1, 9);
      let other: Property;
      if (rng.next() < 0.5) {
        let m = rng.int(1, 12);
        if (m === n) m += 1;
        other = greaterThan(m);
      } else {
        other = rng.next() < 0.25 ? odd : multipleOf(rng.int(2, 9));
      }
      return {
        ...condition(greaterThan(n), other),
        hints: ["Look for a number that is one and not the other, each way round. Try $0$."],
      };
    },
  },

  "f1.validity.syllogism": {
    version: "1",
    make(rng) {
      const [P, Q] = [letter("P"), letter("Q")];
      const options = [P, Q, not(P), bin("and", P, Q)];
      return validly(rng, options, ["and", "or"], false);
    },
  },

  "f1.validity.affirm-or": {
    version: "1",
    make: (rng) => invalidity(rng, ["and", "or"], false),
  },
};

/** A question asking which of fixed options follows validly from two premises. */
export function validly(rng: Rng, options: Formula[], ops: Op[], conditional: boolean) {
  const { a, b, ws, right } = followsValidly(rng, options, ops, conditional);
  const r = right[0].tex;
  const solution =
    ws.length === 1
      ? `Both premises are true only in the world with ${worldText(ws[0])}, and there **$${r}$** is true, so it follows validly. The other options are all false in that world.`
      : `Both premises are true in ${numberWord(ws.length)} worlds: ${ws.map((w) => worldText(w)).join("; ")}. **$${r}$** is true in each of them, so it follows validly. Each other option is false in at least one of them.`;
  return {
    prompt: `The premises are $${a.tex}$ and $${b.tex}$. Which conclusion follows validly?`,
    answer: choose(
      options.map((o) => `$${o.tex}$`),
      `$${r}$`,
    ),
    hints: ["Find every world where both premises are true. What holds in each?"],
    solution,
    params: { a: a.tex, b: b.tex },
  };
}

/** A question asking which world shows an argument invalid. */
export function invalidity(rng: Rng, ops: Op[], conditional: boolean) {
  const { a, b, c, bad } = counterWorld(rng, ops, conditional);
  const world = worldText(bad[0]);
  return {
    prompt: `The argument from $${a.tex}$ and $${b.tex}$ to $${c.tex}$ is invalid. Which world shows it?`,
    answer: choose(WORLD_OPTIONS, world),
    hints: ["Look for a world where both premises are true and the conclusion is false."],
    solution: `In the world with **${world}**, both premises are true and $${c.tex}$ is false, so the argument is invalid. In each other world a premise is false or the conclusion is true.`,
    params: { a: a.tex, b: b.tex, c: c.tex },
  };
}
