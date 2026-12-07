/**
 * Generators for Foundations 8's proof techniques: direct proof, proof by
 * contrapositive, by contradiction and by cases, and disproof by
 * counterexample. Each works its answer out from the numbers it chose, by
 * algebra or by remainders; the independent solvers (tests/support/
 * variant-solvers.ts) check every variant by brute force from the question
 * as written.
 */
import type { Rng } from "../random";
import type { Generator } from "../types";
import { choose, integer } from "../foundations-1/shared";
import { draw } from "../foundations-7/sentences";

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const mod = (x: number, m: number) => ((x % m) + m) % m;

export const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

/** The smallest factor of n above 1. */
const smallestFactor = (n: number) => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
};

/** A quadratic a n² + b n + c, typeset with zero terms left out and coefficients of 1 unwritten. */
export function quadratic(a: number, b: number, c: number, x = "n") {
  const terms: string[] = [];
  if (a) terms.push(`${a === 1 ? "" : a}${x}^2`);
  if (b) terms.push(`${b === 1 ? "" : b}${x}`);
  if (c || terms.length === 0) terms.push(String(c));
  return { tex: terms.join(" + "), at: (n: number) => a * n * n + b * n + c };
}

// ---------------------------------------------------------------------------
// Direct proof

type Letters = { tex: string; parity: (m: number, n: number) => number };

/** Expressions in m and n, each with its value mod 2 from the parities of m and n. */
const PARITY_EXPRESSIONS: Letters[] = [
  { tex: "m + n", parity: (m, n) => m + n },
  { tex: "mn", parity: (m, n) => m * n },
  { tex: "m^2 + n", parity: (m, n) => m + n },
  { tex: "3m + 5", parity: (m) => m + 1 },
  { tex: "m + 2n", parity: (m) => m },
  { tex: "m^2 + n^2", parity: (m, n) => m + n },
  { tex: "mn + m", parity: (m, n) => m * n + m },
  { tex: "m + n + 1", parity: (m, n) => m + n + 1 },
  { tex: "2m + n", parity: (_m, n) => n },
  { tex: "m^2 + m", parity: () => 0 },
  { tex: "n^2 + 1", parity: (_m, n) => n + 1 },
  { tex: "3m + n", parity: (m, n) => m + n },
  { tex: "mn + 1", parity: (m, n) => m * n + 1 },
  { tex: "5n + 2", parity: (_m, n) => n },
  { tex: "m^2 + 3", parity: (m) => m + 1 },
];

const parityWord = (p: number) => (mod(p, 2) === 0 ? "even" : "odd");

export const DIRECT_PROOF: Record<string, Generator> = {
  "f8.direct-proof.combination": {
    version: "1",
    make(rng) {
      const { p, q, r, s, minus } = draw(
        () => ({
          p: rng.int(2, 9),
          q: rng.int(2, 9),
          r: rng.int(2, 9),
          s: rng.int(2, 9),
          minus: rng.next() < 0.3,
        }),
        (x) => x.p !== x.q && (!x.minus || x.r * x.p > x.s * x.q),
      );
      const op = minus ? "-" : "+";
      const k = minus ? r * p - s * q : r * p + s * q;
      return {
        prompt: `Suppose $b = ${p}a$ and $c = ${q}a$, so $a \\mid b$ and $a \\mid c$. Then $${r}b ${op} ${s}c = ka$. What is $k$?`,
        answer: integer(k),
        hints: [`Put $${p}a$ for $b$ and $${q}a$ for $c$, and collect the multiples of $a$.`],
        solution: `$${r}b ${op} ${s}c = ${r}(${p}a) ${op} ${s}(${q}a)$, which is $${r * p}a ${op} ${s * q}a = ${k}a$, so $k = ${k}$, and $a \\mid (${r}b ${op} ${s}c)$.`,
        params: { p, q, r, s, op },
      };
    },
  },

  "f8.direct-proof.parity": {
    version: "1",
    make(rng) {
      const m = rng.int(0, 1);
      const n = rng.int(0, 1);
      const chosen = rng.shuffle(PARITY_EXPRESSIONS).slice(0, 4);
      const even = chosen.filter((e) => mod(e.parity(m, n), 2) === 0);
      const texs = chosen.map((e) => `$${e.tex}$`);
      const reasons = chosen.map((e) => `$${e.tex}$ is ${parityWord(e.parity(m, n))}`);
      return {
        prompt: `Suppose $m$ is ${parityWord(m)} and $n$ is ${parityWord(n)}. How many of ${texs.slice(0, 3).join(", ")} and ${texs[3]} are always even?`,
        answer: integer(even.length),
        hints: [
          `Write $m = ${m ? "2a + 1" : "2a"}$ and $n = ${n ? "2b + 1" : "2b"}$, or use the rules: odd + odd and even + even are even, odd × odd is odd, and anything × even is even.`,
        ],
        solution: `With $m$ ${parityWord(m)} and $n$ ${parityWord(n)}: ${reasons.slice(0, 3).join(", ")} and ${reasons[3]}. So $${even.length}$ of them ${even.length === 1 ? "is" : "are"} always even.`,
        params: {
          m: parityWord(m),
          n: parityWord(n),
          expressions: chosen.map((e) => e.tex).join(";"),
        },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Proof by contrapositive

export const CONTRAPOSITIVE_PROOF: Record<string, Generator> = {
  "f8.contrapositive-proof.bound": {
    version: "1",
    make(rng) {
      const { p, q } = draw(
        () => ({ p: rng.int(2, 12), q: rng.int(2, 12) }),
        (x) => !(x.p === 6 && x.q === 4),
      );
      const top = p - 1 + (q - 1);
      return {
        prompt: `For whole numbers $a$ and $b$, what is the smallest $N$ for which "if $a + b \\geq N$, then $a \\geq ${p}$ or $b \\geq ${q}$" is true?`,
        answer: integer(top + 1),
        hints: [
          `The contrapositive supposes $a < ${p}$ and $b < ${q}$. How big can $a + b$ then be?`,
        ],
        solution: `The contrapositive supposes $a \\leq ${p - 1}$ and $b \\leq ${q - 1}$, so $a + b \\leq ${top}$. The claim fails for $N \\leq ${top}$ (take $a = ${p - 1}$, $b = ${q - 1}$), and nothing breaks it for $N = ${top + 1}$. So the smallest $N$ is $${top + 1}$.`,
        params: { p, q },
      };
    },
  },

  "f8.contrapositive-proof.product-bound": {
    version: "1",
    make(rng) {
      const { p, q } = draw(
        () => ({ p: rng.int(2, 12), q: rng.int(2, 12) }),
        (x) => !(x.p === 5 && x.q === 4),
      );
      const top = (p - 1) * (q - 1);
      return {
        prompt: `For whole numbers $a$ and $b$, what is the smallest $N$ for which "if $ab \\geq N$, then $a \\geq ${p}$ or $b \\geq ${q}$" is true?`,
        answer: integer(top + 1),
        hints: [`The contrapositive supposes $a < ${p}$ and $b < ${q}$. How big can $ab$ then be?`],
        solution: `The contrapositive supposes $a \\leq ${p - 1}$ and $b \\leq ${q - 1}$, so $ab \\leq ${top}$. With $N \\leq ${top}$ the pair $a = ${p - 1}$, $b = ${q - 1}$ breaks the claim; with $N = ${top + 1}$ nothing does. So the smallest $N$ is $${top + 1}$.`,
        params: { p, q },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Proof by contradiction

export const CLASHES: Record<number, string> = {
  2: "The left side is even and the right side is odd",
  3: "The left side is a multiple of $3$ and the right side is not",
  5: "The left side is a multiple of $5$ and the right side is not",
  7: "The left side is a multiple of $7$ and the right side is not",
};
const CLASH_OPTIONS = [CLASHES[3], CLASHES[2], CLASHES[5], CLASHES[7]];

export const FIRST_STEPS = {
  contradiction: "That the if part holds and the then part fails",
  direct: "That the if part holds",
  contrapositive: "That the then part fails",
  wrong: "That the then part holds",
};
const FIRST_STEP_OPTIONS = [
  FIRST_STEPS.contradiction,
  FIRST_STEPS.direct,
  FIRST_STEPS.contrapositive,
  FIRST_STEPS.wrong,
];

/** Conditionals about whole numbers, each as its if part and then part. */
const CONDITIONALS: Array<[string, string]> = [
  ...[2, 3, 5, 7, 11].map((k): [string, string] => [
    `$n^2$ is a multiple of $${k}$`,
    `$n$ is a multiple of $${k}$`,
  ]),
  ["$n^2$ is odd", "$n$ is odd"],
  ["$n^3$ is even", "$n$ is even"],
  ["$3n + 2$ is odd", "$n$ is odd"],
  ["$5n + 1$ is even", "$n$ is odd"],
  ["$ab$ is odd", "$a$ and $b$ are both odd"],
  ["$a + b \\geq 20$", "$a \\geq 10$ or $b \\geq 10$"],
  ["$ab > 50$", "$a > 7$ or $b > 7$"],
  ["$n^2 + 4n + 1$ is even", "$n$ is odd"],
  ["$n$ is prime and $n > 2$", "$n$ is odd"],
  ["$a \\mid b$ and $b \\mid c$", "$a \\mid c$"],
  ["$x^2 = 2$", "$x$ is not a fraction"],
];

const METHODS = [
  { key: "contradiction", phrase: "a proof by contradiction" },
  { key: "direct", phrase: "a direct proof" },
  { key: "contrapositive", phrase: "a proof by contrapositive" },
] as const;

export const CONTRADICTION: Record<string, Generator> = {
  "f8.contradiction.clash": {
    version: "1",
    make(rng) {
      const { d, a, b, c } = draw(
        () => ({
          d: rng.pick([2, 3, 5, 7]),
          a: rng.int(1, 9),
          b: rng.int(1, 9),
          c: rng.int(5, 70),
        }),
        (x) => gcd(x.a, x.b) === 1 && x.a !== x.b && x.c % x.d !== 0 && x.a * x.d < 40,
      );
      const [A, B] = [a * d, b * d];
      const right = CLASHES[d];
      return {
        prompt: `Suppose, for a contradiction, that integers $x$ and $y$ satisfy $${A}x + ${B}y = ${c}$. Which clash does the proof reach?`,
        answer: choose(CLASH_OPTIONS, right),
        hints: [`What number divides both $${A}$ and $${B}$? Does it divide $${c}$?`],
        solution: `**${right}.** $${A}x + ${B}y = ${d}(${a === 1 ? "" : a}x + ${b === 1 ? "" : b}y)$ is a multiple of $${d}$, and $${c}$ is not. No other number on the list divides both $${A}$ and $${B}$, so the other clashes are not there.`,
        params: { A, B, c },
      };
    },
  },

  "f8.contradiction.first-step": {
    version: "1",
    make(rng) {
      const [p, q] = rng.pick(CONDITIONALS);
      const method = rng.pick(METHODS);
      const right = FIRST_STEPS[method.key];
      const why =
        method.key === "contradiction"
          ? `the if part, that ${p}, together with the failure of the then part, that ${q}. That is the negation of the whole conditional, and the proof hunts for a clash`
          : method.key === "direct"
            ? `the if part, that ${p}, and reasons forwards to the then part`
            : `that the then part, that ${q}, fails, and reasons to the failure of the if part`;
      return {
        prompt: `What does ${method.phrase} of "if ${p}, then ${q}" suppose first?`,
        answer: choose(FIRST_STEP_OPTIONS, right),
        hints: [
          "A direct proof supposes the if part, a proof by contrapositive supposes the then part fails, and a proof by contradiction supposes the whole conditional fails.",
        ],
        solution: `**${right}.** It supposes ${why}.`,
        params: { conditional: `${p} => ${q}`, method: method.key },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Proof by cases

export const PARITY_VERDICTS = {
  even: "Even for every $n$",
  odd: "Odd for every $n$",
  mixed: "Even for some $n$ and odd for others",
  four: "A multiple of $4$ for every $n$",
};
const PARITY_OPTIONS = [
  PARITY_VERDICTS.even,
  PARITY_VERDICTS.odd,
  PARITY_VERDICTS.mixed,
  PARITY_VERDICTS.four,
];

export const CASES: Record<string, Generator> = {
  "f8.cases.parity": {
    version: "1",
    make(rng) {
      const { a, b, c } = draw(
        () => ({ a: rng.int(1, 3), b: rng.int(0, 7), c: rng.int(0, 9) }),
        // Never a multiple of 4 for every n, so only one option is right.
        (x) => [0, 1, 2, 3].some((n) => mod(x.a * n * n + x.b * n + x.c, 4) !== 0),
      );
      const e = quadratic(a, b, c);
      const atEven = mod(c, 2);
      const atOdd = mod(a + b + c, 2);
      const right =
        atEven !== atOdd
          ? PARITY_VERDICTS.mixed
          : atEven === 0
            ? PARITY_VERDICTS.even
            : PARITY_VERDICTS.odd;
      return {
        prompt: `For every whole number $n$, is $${e.tex}$ even, odd, or does it depend on $n$?`,
        answer: choose(PARITY_OPTIONS, right),
        hints: ["Try the two cases, $n$ even and $n$ odd."],
        solution: `**${right}.** If $n$ is even, every term with $n$ in it is even, so $${e.tex}$ has the parity of $${c}$: ${parityWord(atEven)}. If $n$ is odd, $n^2$ and $n$ are odd, so it has the parity of $${[a, b, c].filter(Boolean).join(" + ")} = ${a + b + c}$: ${parityWord(atOdd)}.`,
        params: { a, b, c },
      };
    },
  },

  "f8.cases.remainders": {
    version: "1",
    make(rng) {
      const { a, b, c, m } = draw(
        () => ({ a: rng.int(1, 2), b: rng.int(0, 5), c: rng.int(1, 9), m: rng.int(3, 7) }),
        (x) => !(x.a === 1 && x.b === 0 && x.c === 2 && x.m === 3),
      );
      const e = quadratic(a, b, c);
      const left = Array.from({ length: m }, (_, r) => mod(e.at(r), m));
      const k = left.filter((l) => l === 0).length;
      return {
        prompt: `Split the whole numbers by their remainder on division by $${m}$. In how many of the $${m}$ cases is $${e.tex}$ a multiple of $${m}$?`,
        answer: integer(k),
        hints: [
          `Put $n = 0, 1, \\ldots, ${m - 1}$ in turn: only the remainder of $n$ matters. Which give a multiple of $${m}$?`,
        ],
        solution: `In the cases ${
          m <= 4
            ? `$n = ${m}q$, ${Array.from({ length: m - 1 }, (_, r) => `$${m}q + ${r + 1}$`).join(", ")}`
            : `$n = ${m}q$, $${m}q + 1$, and so on up to $${m}q + ${m - 1}$`
        }, $${e.tex}$ leaves remainders ${left.map((l) => `$${l}$`).join(", ")} on division by $${m}$. It is a multiple of $${m}$ in $${k}$ of them${k === 0 ? ", so never" : ""}.`,
        params: { a, b, c, m },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Disproof by counterexample

export const REFUTERS = {
  counterexample: "A single counterexample, checked",
  proof: "A proof that every case fails",
  fits: "A single case that fits the claim",
  many: "Many cases that fit the claim",
};
const REFUTER_OPTIONS = [REFUTERS.counterexample, REFUTERS.proof, REFUTERS.fits, REFUTERS.many];

/** Claims that are false, each a "for every" or a "there is". */
function falseClaim(rng: Rng): { text: string; every: boolean; why: string } {
  switch (rng.int(0, 3)) {
    case 0: {
      const a = rng.int(2, 9);
      const b = a * rng.int(2, 3);
      return {
        text: `every multiple of $${a}$ is a multiple of $${b}$`,
        every: true,
        why: `$${a}$ is a multiple of $${a}$ and not of $${b}$`,
      };
    }
    case 1: {
      const m = rng.int(3, 8);
      const squares = new Set(Array.from({ length: m }, (_, r) => (r * r) % m));
      const r = rng.pick(Array.from({ length: m }, (_, i) => i).filter((i) => !squares.has(i)));
      return {
        text: `some square leaves remainder $${r}$ on division by $${m}$`,
        every: false,
        why: `a proof must show that every square fails, which a check of the $${m}$ cases of remainder does`,
      };
    }
    case 2: {
      const k = rng.int(2, 20);
      return {
        text: `there is an even prime greater than $${k}$`,
        every: false,
        why: "a proof must show that no even number above 2 is prime: each has the factor 2",
      };
    }
    default: {
      const a = 2 * rng.int(1, 10);
      return {
        text: `some multiple of $${a}$ is odd`,
        every: false,
        why: `a proof must show that every multiple of $${a}$ is even, since $${a}k = 2(${a / 2}k)$`,
      };
    }
  }
}

export const DISPROOF: Record<string, Generator> = {
  "f8.disproof.smallest": {
    version: "1",
    make(rng) {
      const found = draw(
        () => {
          const linear = rng.next() < 0.25;
          const b = rng.pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41]);
          const e = linear
            ? quadratic(0, rng.int(2, 10), b)
            : quadratic(rng.int(1, 2), rng.int(0, 6), b);
          let n = 0;
          while (isPrime(e.at(n))) n++;
          return { e, n, b };
        },
        (x) => x.n >= 2 && x.e.tex !== "n^2 + n + 11",
      );
      const { e, n } = found;
      const v = e.at(n);
      const f = smallestFactor(v);
      return {
        prompt: `The claim "for every whole number $n$, $${e.tex}$ is prime" is false. What is its smallest counterexample?`,
        answer: integer(n),
        hints: [`Work out $${e.tex}$ for $n = 0, 1, 2, \\ldots$ and test each value for a factor.`],
        solution: `For ${n === 2 ? "$n = 0$ and $n = 1$" : `$n = 0$ to $${n - 1}$`} the values are all prime. At $n = ${n}$ the value is $${v} = ${f} \\times ${v / f}$, which is not prime. So the smallest counterexample is $${n}$.`,
        params: { claim: e.tex },
      };
    },
  },

  "f8.disproof.refute": {
    version: "1",
    make(rng) {
      const claim = draw(
        () => falseClaim(rng),
        (c) => c.text !== "every multiple of $4$ is a multiple of $8$",
      );
      const right = claim.every ? REFUTERS.counterexample : REFUTERS.proof;
      return {
        prompt: `What would refute the claim "${claim.text}"?`,
        answer: choose(REFUTER_OPTIONS, right),
        hints: ['Is the claim a "for every" or a "there is"? What is its negation?'],
        solution: claim.every
          ? `**${right}.** The claim is a "for every", so one value that fails refutes it: ${claim.why}.`
          : `**${right}.** The claim is a "there is", and its negation is a "for every": ${claim.why}. Examples alone never refute it.`,
        params: { claim: claim.text },
      };
    },
  },
};
