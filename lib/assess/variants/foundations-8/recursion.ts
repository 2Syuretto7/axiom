/**
 * Generators for Foundations 8's recursive definitions, strong induction,
 * the well-ordering principle and the ways inductions go wrong. Each works
 * its answer out from the numbers it chose, by the method the lesson
 * teaches; the independent solvers check every variant by searching or
 * simulating from the question as written.
 */
import type { Generator } from "../types";
import { choose, integer } from "../foundations-1/shared";
import { draw } from "../foundations-7/sentences";

const signed = (q: number) => (q > 0 ? ` + ${q}` : q < 0 ? ` - ${-q}` : "");
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

// ---------------------------------------------------------------------------
// Recursive definitions

export const RECURSIVE: Record<string, Generator> = {
  "f8.recursive.value": {
    version: "1",
    make(rng) {
      const { a0, p, q, k } = draw(
        () => ({ a0: rng.int(1, 6), p: rng.int(2, 4), q: rng.int(-3, 5), k: rng.int(2, 4) }),
        (x) => !(x.a0 === 2 && x.p === 3 && x.q === 1 && x.k === 3) && x.p * x.a0 + x.q > 0,
      );
      const rule = `${p}a_n${signed(q)}`;
      const values = [a0];
      for (let i = 1; i <= k; i++) values.push(p * values[i - 1] + q);
      const steps = values
        .slice(1)
        .map((v, i) => `$a_${i + 1} = ${p} \\times ${values[i]}${signed(q)} = ${v}$`);
      return {
        prompt: `A sequence has $a_0 = ${a0}$ and $a_{n + 1} = ${rule}$. What is $a_${k}$?`,
        answer: integer(values[k]),
        hints: [`Use the rule ${k === 2 ? "twice" : `${k} times`}, starting from $a_0 = ${a0}$.`],
        solution: `${steps.slice(0, -1).join(", ")} and ${steps.at(-1)}.`,
        params: { a0, p, q, k },
      };
    },
  },

  "f8.recursive.fibonacci-like": {
    version: "1",
    make(rng) {
      const { a1, a2, c, k } = draw(
        () => ({ a1: rng.int(1, 9), a2: rng.int(1, 12), c: rng.int(1, 2), k: rng.int(5, 8) }),
        (x) => !(x.a1 === 2 && x.a2 === 3 && x.c === 1 && x.k === 6),
      );
      const values = [a1, a2];
      while (values.length < k) values.push(values.at(-1)! + c * values.at(-2)!);
      const rule = c === 1 ? "a_{n + 1} + a_n" : "a_{n + 1} + 2a_n";
      return {
        prompt: `A sequence has $a_1 = ${a1}$, $a_2 = ${a2}$ and $a_{n + 2} = ${rule}$. What is $a_${k}$?`,
        answer: integer(values[k - 1]),
        hints: [
          c === 1
            ? `Each value is the sum of the two before it. Write them out up to $a_${k}$.`
            : `Each value is the one before it plus twice the one before that. Write them out up to $a_${k}$.`,
        ],
        solution: `The values are ${values
          .slice(0, -1)
          .map((v) => `$${v}$`)
          .join(", ")} and $${values[k - 1]}$, so $a_${k} = ${values[k - 1]}$.`,
        params: { a1, a2, c, k },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Strong induction

const PRIMES = [2, 3, 5, 7, 11, 13];
const SUPERSCRIPT = (p: number, e: number) => (e === 1 ? `${p}` : `${p}^${e}`);

const COIN_CONTEXTS = [
  {
    say: (a: number, b: number) =>
      `Coins of $${a}$ and $${b}$ rupees can pay many amounts exactly. What is the largest whole number of rupees they cannot pay?`,
    pay: "paid",
  },
  {
    say: (a: number, b: number) =>
      `Stamps of $${a}$ and $${b}$ rupees can make up many amounts of postage exactly. What is the largest whole number of rupees they cannot make up?`,
    pay: "made up",
  },
  {
    say: (a: number, b: number) =>
      `Sweets are sold in boxes of $${a}$ and boxes of $${b}$. What is the largest number of sweets that cannot be bought exactly in whole boxes?`,
    pay: "bought",
  },
];

export const STRONG_INDUCTION: Record<string, Generator> = {
  "f8.strong-induction.factors": {
    version: "1",
    make(rng) {
      const factors = draw(
        () => Array.from({ length: rng.int(3, 7) }, () => rng.pick(PRIMES)),
        (fs) => {
          const n = fs.reduce((x, y) => x * y, 1);
          return n <= 3000 && n !== 360 && new Set(fs).size >= 2;
        },
      );
      const n = factors.reduce((x, y) => x * y, 1);
      const counts = PRIMES.map((p) => [p, factors.filter((f) => f === p).length]).filter(
        ([, e]) => e > 0,
      );
      const powers = counts.map(([p, e]) => SUPERSCRIPT(p, e)).join(" \\times ");
      const c = factors.length;
      return {
        prompt: `Written as a product of primes, how many prime factors does $${n}$ have, counting repeats?`,
        answer: integer(c),
        hints: [
          `Split $${n}$ into two factors, then split each factor that is not prime, until only primes are left.`,
        ],
        solution: `$${n} = ${powers}$. Counting each prime as often as it appears, that is $${counts
          .map(([, e]) => e)
          .join(" + ")} = ${c}$ prime factors.`,
        params: { n },
      };
    },
  },

  "f8.strong-induction.coins": {
    version: "1",
    make(rng) {
      const ctx = rng.pick(COIN_CONTEXTS);
      const { a, b } = draw(
        () => ({ a: rng.int(2, 7), b: rng.int(3, 13) }),
        (x) => x.a < x.b && gcd(x.a, x.b) === 1 && !(x.a === 3 && x.b === 5 && ctx.pay === "paid"),
      );
      const f = a * b - a - b;
      return {
        prompt: ctx.say(a, b),
        answer: integer(f),
        hints: [
          `List the amounts from $1$ up and mark the ones that can be ${ctx.pay}. Once $${a}$ in a row can be, adding $${a}$ each time reaches all the rest.`,
        ],
        solution: `Taking away $0$, $${b}$, $${2 * b}$ and so on from $${f}$ never leaves a multiple of $${a}$, so $${f}$ cannot be ${ctx.pay}. But the $${a}$ amounts from $${f + 1}$ to $${f + a}$ can, and adding $${a}$ again and again reaches every amount after them. So the largest that cannot be ${ctx.pay} is $${f}$.`,
        params: { context: ctx.pay, a, b },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// The well-ordering principle

type LeastSet = { tex: string; least: number; why: string };

function leastSet(kind: number, int: (a: number, b: number) => number): LeastSet {
  switch (kind) {
    case 0: {
      const c = int(10, 500);
      const n = Math.floor(Math.sqrt(c)) + 1;
      const below = n - 1;
      return {
        tex: `whole numbers $n$ with $n^2 > ${c}$`,
        least: n,
        why: `$${below}^2 = ${below * below}$, which is not more than $${c}$, and $${n}^2 = ${n * n}$, which is`,
      };
    }
    case 1: {
      const a = int(3, 13);
      const c = int(20, 300);
      const n = a * (Math.floor(c / a) + 1);
      return {
        tex: `multiples of $${a}$ greater than $${c}$`,
        least: n,
        why: `$${n} = ${n / a} \\times ${a}$ is the first multiple of $${a}$ past $${c}$`,
      };
    }
    case 2: {
      const a = int(2, 9);
      const c = int(10, 200);
      const n = Math.floor(c / a) + 1;
      return {
        tex: `whole numbers $n$ with $${a}n > ${c}$`,
        least: n,
        why: `$${a} \\times ${n - 1} = ${a * (n - 1)}$, which is not more than $${c}$, and $${a} \\times ${n} = ${a * n}$, which is`,
      };
    }
    case 3: {
      const c = int(10, 5000);
      let n = 0;
      while (2 ** n <= c) n++;
      return {
        tex: `whole numbers $n$ with $2^n > ${c}$`,
        least: n,
        why: `$2^{${n - 1}} = ${2 ** (n - 1)}$, which is not more than $${c}$, and $2^{${n}} = ${2 ** n}$, which is`,
      };
    }
    default: {
      const m = int(3, 9);
      const r = int(0, m - 1);
      const c = int(10, 100);
      let n = c + 1;
      while (n % m !== r) n++;
      return {
        tex: `whole numbers greater than $${c}$ that leave remainder $${r}$ on division by $${m}$`,
        least: n,
        why: `counting up from $${c + 1}$, the first such number is $${n} = ${Math.floor(n / m)} \\times ${m} + ${r}$`,
      };
    }
  }
}

export const LEAST_ANSWERS = {
  yes: "Yes, it has a least member",
  empty: "No, it is empty",
  unbounded: "No, it has no lower bound",
  bounded: "No, it has a lower bound but no least member",
};
const LEAST_OPTIONS = Object.values(LEAST_ANSWERS);

type Described = { tex: string; answer: string; why: string };

function described(
  kind: keyof typeof LEAST_ANSWERS,
  int: (a: number, b: number) => number,
): Described {
  const variant = int(0, 2);
  if (kind === "yes") {
    if (variant === 0) {
      const c = int(-30, 30);
      return {
        tex: `integers greater than $${c}$`,
        answer: LEAST_ANSWERS.yes,
        why:
          c + 1 < 0
            ? `Its least member is $${c + 1}$. Adding $${-(c + 1)}$ to every member turns it into the whole numbers, which is how the principle stretches to it`
            : `Its members are whole numbers, and it is not empty, so the principle gives it a least member: $${c + 1}$`,
      };
    }
    if (variant === 1) {
      const a = int(3, 12);
      const c = int(10, 99);
      const n = a * (Math.floor(c / a) + 1);
      return {
        tex: `multiples of $${a}$ greater than $${c}$`,
        answer: LEAST_ANSWERS.yes,
        why: `It is a non-empty set of whole numbers, so the principle gives it a least member: $${n}$`,
      };
    }
    const c = int(10, 90);
    let p = c + 1;
    while (![...Array(p).keys()].slice(2).every((d) => p % d !== 0)) p++;
    return {
      tex: `primes greater than $${c}$`,
      answer: LEAST_ANSWERS.yes,
      why: `There are infinitely many primes, so the set is a non-empty set of whole numbers, and the principle gives it a least member: $${p}$`,
    };
  }
  if (kind === "empty") {
    if (variant === 0) {
      const c = int(1, 60);
      return {
        tex: `whole numbers strictly between $${c}$ and $${c + 1}$`,
        answer: LEAST_ANSWERS.empty,
        why: `No whole number lies strictly between $${c}$ and $${c + 1}$, so the set is empty, and the principle says nothing about it`,
      };
    }
    if (variant === 1) {
      const { a, b } = draw(
        () => ({ a: int(2, 9), b: int(5, 80) }),
        (x) => x.b % x.a !== 0,
      );
      return {
        tex: `whole numbers $n$ with $${a}n = ${b}$`,
        answer: LEAST_ANSWERS.empty,
        why: `$${b}$ is not a multiple of $${a}$, so no whole number $n$ has $${a}n = ${b}$. The set is empty, and the principle says nothing about it`,
      };
    }
    const c = int(1, 50);
    return {
      tex: `whole numbers $n$ with $n^2 < -${c}$`,
      answer: LEAST_ANSWERS.empty,
      why: `No square is negative, so the set is empty, and the principle says nothing about it`,
    };
  }
  if (kind === "unbounded") {
    if (variant === 0) {
      const c = int(-20, 50);
      return {
        tex: `integers less than $${c}$`,
        answer: LEAST_ANSWERS.unbounded,
        why: `Below any member is another, $${c - 1}, ${c - 2}, ${c - 3}$ and on without end, so there is no least member`,
      };
    }
    if (variant === 1) {
      const a = int(2, 9);
      return {
        tex: `negative multiples of $${a}$`,
        answer: LEAST_ANSWERS.unbounded,
        why: `$-${a}, -${2 * a}, -${3 * a}$ and on go down without end, so there is no least member`,
      };
    }
    const c = int(1, 40);
    return {
      tex: `integers $n$ with $n < -${c}$`,
      answer: LEAST_ANSWERS.unbounded,
      why: `Below any member is another, $-${c + 1}, -${c + 2}$ and on without end, so there is no least member`,
    };
  }
  if (variant === 0) {
    const c = int(0, 9);
    return {
      tex: `fractions greater than $${c}$`,
      answer: LEAST_ANSWERS.bounded,
      why: `Every member is above $${c}$, but below any member there is another, halfway between it and $${c}$, so there is no least member`,
    };
  }
  if (variant === 1) {
    const c = int(1, 9);
    return {
      tex: `positive fractions less than $${c}$`,
      answer: LEAST_ANSWERS.bounded,
      why: `Every member is above $0$, but below any positive fraction $\\frac{a}{b}$ is $\\frac{a}{2b}$, also in the set, so there is no least member`,
    };
  }
  const c = int(2, 9);
  return {
    tex: `fractions $x$ with $${c} < x < ${c + 1}$`,
    answer: LEAST_ANSWERS.bounded,
    why: `Every member is above $${c}$, but below any member there is another, halfway between it and $${c}$, so there is no least member`,
  };
}

export const WELL_ORDERING: Record<string, Generator> = {
  "f8.well-ordering.least": {
    version: "1",
    make(rng) {
      const s = draw(
        () => leastSet(rng.int(0, 4), (lo, hi) => rng.int(lo, hi)),
        (x) => x.tex !== "whole numbers $n$ with $n^2 > 50$",
      );
      return {
        prompt: `What is the least member of the set of ${s.tex}?`,
        answer: integer(s.least),
        hints: ["Count up from $0$, checking each number. Which is the first in the set?"],
        solution: `${s.why.charAt(0).toUpperCase()}${s.why.slice(1)}. So the least member is $${s.least}$.`,
        params: { set: s.tex },
      };
    },
  },

  "f8.well-ordering.has-least": {
    version: "1",
    make(rng) {
      const kinds = Object.keys(LEAST_ANSWERS) as Array<keyof typeof LEAST_ANSWERS>;
      const d = draw(
        () => described(rng.pick(kinds), (lo, hi) => rng.int(lo, hi)),
        (x) => x.tex !== "integers less than $10$",
      );
      return {
        prompt: `Does the set of ${d.tex} have a least member?`,
        answer: choose(LEAST_OPTIONS, d.answer),
        hints: [
          "Is the set empty? If not, can you go down from any member to a smaller one for ever?",
        ],
        solution: `**${d.answer}.** ${d.why}.`,
        params: { set: d.tex },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// How inductions go wrong

export const FLAWS = {
  link: "The step fails at its first link",
  base: "The base case is missing or false",
  circular: "The step supposes what it should prove",
  pattern: "It checks a pattern and proves no step",
};
const FLAW_OPTIONS = Object.values(FLAWS);

const THINGS = ["marbles", "cats", "cars", "parrots", "pencils", "kites", "flowers"];
const SAMENESS = ["the same colour", "the same size", "the same age"];
/** n² + n + c and n² − n + c, prime from n = 0 up to the last value given. */
const LUCKY = [
  { tex: "n^2 + n + 11", last: 9 },
  { tex: "n^2 + n + 17", last: 15 },
  { tex: "n^2 + n + 41", last: 39 },
  { tex: "n^2 - n + 11", last: 10 },
  { tex: "n^2 - n + 17", last: 16 },
  { tex: "n^2 - n + 41", last: 40 },
];

function flawed(kind: keyof typeof FLAWS, int: (a: number, b: number) => number) {
  switch (kind) {
    case "link": {
      const thing = THINGS[int(0, THINGS.length - 1)];
      const same = SAMENESS[int(0, SAMENESS.length - 1)];
      return {
        prompt: `A proof that any $n$ ${thing} are ${same} checks $n = 1$. Its step takes $k + 1$ ${thing}, leaves out the last and then the first, and says the two groups of $k$ overlap. What is wrong with it?`,
        why: `From $1$ to $2$ the two groups of one share nothing, so nothing ties them together. Every later step works, but the chain is broken at its first link`,
      };
    }
    case "base": {
      if (int(0, 1) === 0) {
        const a = int(2, 9);
        const b = draw(
          () => int(1, 20),
          (x) => x % a !== 0 && !(a === 5 && x === 2),
        );
        return {
          prompt: `A proof that $${a}n + ${b}$ is a multiple of $${a}$ for every whole number $n$ shows that if $${a}k + ${b}$ is a multiple of $${a}$, so is $${a}(k + 1) + ${b}$, and stops there. What is wrong with it?`,
          why: `The step is sound, since $${a}(k + 1) + ${b}$ is $${a}k + ${b}$ plus $${a}$. But at $n = 0$ the value is $${b}$, not a multiple of $${a}$, and with no first domino the step knocks nothing down`,
        };
      }
      const c = 2 * int(1, 10);
      return {
        prompt: `A proof that $n^2 + n + ${c}$ is odd for every whole number $n$ shows that if $k^2 + k + ${c}$ is odd, so is $(k + 1)^2 + (k + 1) + ${c}$, and stops there. What is wrong with it?`,
        why: `The step is sound, since the new value is the old one plus $2(k + 1)$. But $n^2 + n = n(n + 1)$ is always even, so at $n = 0$ the value is $${c}$, which is even, and with no true base case the step proves nothing`,
      };
    }
    case "circular": {
      const a = int(2, 9);
      const backwards = int(0, 1) === 1;
      const claim = `$${a} + ${2 * a} + \\cdots + ${a}n = \\frac{${a}n(n + 1)}{2}$`;
      return {
        prompt: backwards
          ? `A proof that ${claim} checks $n = 1$. Its step starts from the formula for $n = k + 1$, works backwards to $0 = 0$, and stops. What is wrong with it?`
          : `A proof that ${claim} checks $n = 1$. Its step supposes the formula for every $n$ and reads off the case $n = k + 1$. What is wrong with it?`,
        why: backwards
          ? `Deriving something true from a claim does not show the claim is true. The step must start from the formula for $k$ and reach the formula for $k + 1$`
          : `Supposing the formula for every $n$ supposes the whole conclusion. The step may suppose it for one $k$ only, and must reach $k + 1$`,
      };
    }
    default: {
      const l = LUCKY[int(0, LUCKY.length - 1)];
      const m = int(4, l.last);
      return {
        prompt: `A proof that $${l.tex}$ is prime for every whole number $n$ checks $n = 0$ to $n = ${m}$, finds every value prime, and stops there. What is wrong with it?`,
        why: `Checking cases is evidence, not proof: there is no step at all. Here the pattern breaks at $n = ${l.last + 1}$, where the value is not prime`,
      };
    }
  }
}

export const INDUCTION_ERRORS: Record<string, Generator> = {
  "f8.induction-errors.reach": {
    version: "1",
    make(rng) {
      const { bases, s, top } = draw(
        () => {
          const s = rng.int(2, 6);
          const two = rng.int(0, 1) === 1;
          const b1 = rng.int(0, s - 1);
          const b2 = rng.int(b1 + 1, s + 4);
          return { bases: two ? [b1, b2] : [b1], s, top: rng.int(12, 30) };
        },
        (x) =>
          !(x.bases.join() === "1,5" && x.s === 3 && x.top === 20) &&
          x.bases.every((b) => b <= x.top),
      );
      const from = Math.min(...bases.filter((b) => b >= s), Infinity);
      const chain = Number.isFinite(from) ? top - from + 1 : 0;
      const lone = bases.filter((b) => b < s);
      const count = chain + lone.length;
      const given =
        bases.length === 1
          ? `$P(${bases[0]})$ is true`
          : `$P(${bases[0]})$ and $P(${bases[1]})$ are true`;
      const said = Number.isFinite(from)
        ? `From $P(${from})$ the step gives every case up to $P(${top})$: $${chain}$ ${chain === 1 ? "number" : "numbers"}.`
        : "No base case is where the step starts, so the step proves nothing more.";
      return {
        prompt: `${given}, and $P(k)$ implies $P(k + 1)$ for every $k \\geq ${s}$. For how many whole numbers $n$ from $0$ to $${top}$ does it follow that $P(n)$ is true?`,
        answer: integer(count),
        hints: ["The step does not start until $k$ is large enough. Where can a chain start?"],
        solution: `${lone.length ? `From ${lone.map((b) => `$P(${b})$`).join(" and ")} nothing more follows, since the step is not shown below $${s}$. ` : ""}${said} In all, $${count}$.`,
        params: { bases: bases.join(","), s, top },
      };
    },
  },

  "f8.induction-errors.kind": {
    version: "1",
    make(rng) {
      const kinds = Object.keys(FLAWS) as Array<keyof typeof FLAWS>;
      const kind = rng.pick(kinds);
      const f = flawed(kind, (lo, hi) => rng.int(lo, hi));
      return {
        prompt: f.prompt,
        answer: choose(FLAW_OPTIONS, FLAWS[kind]),
        hints: [
          "Ask the three questions: is the base case true, does the step work from the first $k$, and does it suppose only $P(k)$?",
        ],
        solution: `**${FLAWS[kind]}.** ${f.why}.`,
        params: { kind, prompt: f.prompt },
      };
    },
  },
};
