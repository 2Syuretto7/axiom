/**
 * Generators for Foundations 8's existence and uniqueness, constructive and
 * non-constructive proof, and mathematical induction. Each works its answer
 * out from the numbers it chose, by the method the lesson teaches; the
 * independent solvers check every variant by searching or simulating from
 * the question as written.
 */
import type { Generator } from "../types";
import { big, choose, integer } from "../foundations-1/shared";
import { draw } from "../foundations-7/sentences";

// ---------------------------------------------------------------------------
// Existence and uniqueness

export const COUNTS = {
  none: "None",
  one: "Exactly one",
  two: "Exactly two",
  many: "Infinitely many",
};
const COUNT_OPTIONS = [COUNTS.none, COUNTS.one, COUNTS.two, COUNTS.many];

type Counted = { tex: string; count: string; why: string };

const isSquare = (k: number) => Number.isInteger(Math.sqrt(k));

/** An equation in x with a known number of integer solutions, and the reason for it. */
function equation(kind: number, int: (a: number, b: number) => number): Counted {
  switch (kind) {
    case 0: {
      const a = int(2, 9);
      const b = int(0, 20);
      const c = int(b, 60);
      const tex = b ? `${a}x + ${b} = ${c}` : `${a}x = ${c}`;
      const ok = (c - b) % a === 0;
      return ok
        ? {
            tex,
            count: COUNTS.one,
            why: `$x = ${(c - b) / a}$ works, and $ax + b = c$ with $a \\neq 0$ has at most one solution`,
          }
        : {
            tex,
            count: COUNTS.none,
            why: `$${a}x$ would have to be $${c - b}$, which is not a multiple of $${a}$`,
          };
    }
    case 1: {
      const k = int(0, 1) ? int(0, 12) ** 2 : int(2, 60);
      const r = Math.sqrt(k);
      const tex = `x^2 = ${k}`;
      if (k === 0) return { tex, count: COUNTS.one, why: "only $0$ squares to $0$" };
      return isSquare(k)
        ? {
            tex,
            count: COUNTS.two,
            why: `$${r}$ and $-${r}$ both work, and $x^2 - ${k} = (x - ${r})(x + ${r})$ is $0$ for no other $x$`,
          }
        : { tex, count: COUNTS.none, why: `$${k}$ is not the square of an integer` };
    }
    case 2: {
      const k = int(2, 12);
      return {
        tex: `x^2 = ${k}x`,
        count: COUNTS.two,
        why: `$x^2 - ${k}x = x(x - ${k})$, which is $0$ only when $x = 0$ or $x = ${k}$`,
      };
    }
    case 3: {
      const a = int(2, 9);
      const b = int(1, 9);
      const same = int(0, 1) === 1;
      const c = same ? a * b : a * b + int(1, 5);
      const tex = `${a}(x + ${b}) = ${a}x + ${c}`;
      return same
        ? {
            tex,
            count: COUNTS.many,
            why: `$${a}(x + ${b}) = ${a}x + ${a * b}$ for every $x$, by the distributive law`,
          }
        : {
            tex,
            count: COUNTS.none,
            why: `$${a}(x + ${b}) = ${a}x + ${a * b}$, so the equation says $${a * b} = ${c}$, which is false for every $x$`,
          };
    }
    default: {
      const p = int(1, 9);
      if (int(0, 2) === 0)
        return {
          tex: `(x - ${p})^2 = 0`,
          count: COUNTS.one,
          why: `a square is $0$ only when what is squared is $0$, so $x = ${p}$`,
        };
      const q = int(1, 9);
      return {
        tex: `(x - ${p})(x + ${q}) = 0`,
        count: COUNTS.two,
        why: `a product is $0$ only when a factor is, so $x = ${p}$ or $x = -${q}$`,
      };
    }
  }
}

export const EXISTENCE: Record<string, Generator> = {
  "f8.existence.witness": {
    version: "1",
    make(rng) {
      const { a, b, r } = draw(
        () => ({ a: rng.int(2, 9), b: rng.int(3, 11), r: rng.int(1, 10) }),
        (x) => {
          const g = (m: number, n: number): number => (n === 0 ? m : g(n, m % n));
          return g(x.a, x.b) === 1 && x.r < x.b && !(x.a === 4 && x.b === 5 && x.r === 2);
        },
      );
      let k = 1;
      while ((k * a) % b !== r) k++;
      const w = k * a;
      return {
        prompt: `What is the smallest positive whole number that is a multiple of $${a}$ and leaves remainder $${r}$ when divided by $${b}$?`,
        answer: integer(w),
        hints: [`List the positive multiples of $${a}$ and divide each by $${b}$.`],
        solution: `Dividing $${a}$, $${2 * a}$, $${3 * a}$ and so on by $${b}$ in turn, the first to leave remainder $${r}$ is $${k} \\times ${a} = ${w}$, since $${w} = ${Math.floor(w / b)} \\times ${b} + ${r}$. So the smallest witness is $${w}$.`,
        params: { a, b, r },
      };
    },
  },

  "f8.existence.count": {
    version: "1",
    make(rng) {
      const e = draw(
        () => equation(rng.int(0, 4), (lo, hi) => rng.int(lo, hi)),
        (x) => x.tex !== "2(x + 3) = 2x + 6",
      );
      return {
        prompt: `How many integers $x$ satisfy $${e.tex}$?`,
        answer: choose(COUNT_OPTIONS, e.count),
        hints: [
          "Find a solution if there is one, then ask whether there could be another, or whether every $x$ works.",
        ],
        solution: `**${e.count}.** ${e.why.charAt(0).toUpperCase()}${e.why.slice(1)}.`,
        params: { equation: e.tex },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Constructive and non-constructive proofs

const LEAST = [
  {
    fixed: 0,
    say: (k: number, m: number) =>
      `A drawer holds socks in $${k}$ colours, plenty of each. How many socks must you take, without looking, to be sure of $${m}$ of one colour?`,
    box: "colour",
    thing: "socks",
  },
  {
    fixed: 0,
    say: (k: number, m: number) =>
      `A bag holds marbles in $${k}$ colours, plenty of each. How many marbles must you take, without looking, to be sure of $${m}$ of one colour?`,
    box: "colour",
    thing: "marbles",
  },
  {
    fixed: 0,
    say: (k: number, m: number) =>
      `How many whole numbers must you choose to be sure that $${m}$ of them leave the same remainder on division by $${k}$?`,
    box: "remainder",
    thing: "numbers",
  },
  {
    fixed: 12,
    say: (_k: number, m: number) =>
      `How many people must be in a room to be sure that $${m}$ of them share a birth month?`,
    box: "month",
    thing: "people",
  },
];

const FULLEST = [
  {
    fixed: 0,
    say: (n: number, k: number) =>
      `$${n}$ letters go into $${k}$ pigeonholes. What is the largest number $m$ for which some pigeonhole is sure to hold at least $m$ letters?`,
    box: "pigeonhole",
    thing: "letters",
  },
  {
    fixed: 0,
    say: (n: number, k: number) =>
      `$${n}$ books are put on $${k}$ shelves. What is the largest number $m$ for which some shelf is sure to hold at least $m$ books?`,
    box: "shelf",
    thing: "books",
  },
  {
    fixed: 12,
    say: (n: number) =>
      `A school has $${n}$ pupils. What is the largest number $m$ for which some month is sure to be the birth month of at least $m$ of them?`,
    box: "month",
    thing: "pupils",
  },
];

export const CONSTRUCTIVE: Record<string, Generator> = {
  "f8.constructive.least": {
    version: "1",
    make(rng) {
      const c = rng.pick(LEAST);
      const { k, m } = draw(
        () => ({ k: c.fixed || rng.int(2, 9), m: rng.int(2, 6) }),
        (x) => !(c.thing === "socks" && x.k === 4 && x.m === 3),
      );
      const most = k * (m - 1);
      return {
        prompt: c.say(k, m),
        answer: integer(most + 1),
        hints: [`How many can you have with no ${c.box} reaching $${m}$?`],
        solution: `With $${m - 1}$ for each ${c.box} you can have $${k} \\times ${m - 1} = ${most}$ ${c.thing} and still no $${m}$ sharing a ${c.box}. One more makes $${m}$ for some ${c.box}, so $${most + 1}$ are enough, and $${most}$ are not.`,
        params: { context: c.thing, k, m },
      };
    },
  },

  "f8.constructive.fullest": {
    version: "1",
    make(rng) {
      const c = rng.pick(FULLEST);
      const { n, k } = draw(
        () => ({ n: rng.int(10, 99), k: c.fixed || rng.int(3, 12) }),
        (x) => x.n > 2 * x.k && !(x.n === 50 && x.k === 7 && c.thing === "letters"),
      );
      const m = Math.ceil(n / k);
      const exact = n % k === 0;
      return {
        prompt: c.say(n, k),
        answer: integer(m),
        hints: [
          `Some ${c.box} holds at least $\\frac{${n}}{${k}}$ of them, taken up to a whole number.`,
        ],
        solution: `${
          exact
            ? `$\\frac{${n}}{${k}} = ${m}$ exactly.`
            : `$\\frac{${n}}{${k}}$ is $${Math.floor(n / k)}$ and a bit, which rounds up to $${m}$.`
        } If every ${c.box} held $${m - 1}$ or fewer, there would be at most $${big(k * (m - 1))}$ ${c.thing}, not $${n}$. And $${m}$ is the most you can be sure of, since the ${c.thing} can be spread so that no ${c.box} has more.`,
        params: { context: c.thing, n, k },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Mathematical induction

const [ZERO, ONE, TWO, THREE, LIMIT] = [0, 1, 2, 3, 150].map(BigInt);

type Race = { tex: string; left: (n: bigint) => bigint; right: (n: bigint) => bigint };

const pow = (a: bigint, n: bigint) => a ** n;

/** "a^n > something", where the power wins from some point on. */
function race(pickKind: number, int: (a: number, b: number) => number): Race {
  switch (pickKind) {
    case 0: {
      const a = BigInt(int(2, 3));
      const p = int(2, 4);
      return { tex: `${a}^n > n^${p}`, left: (n) => pow(a, n), right: (n) => n ** BigInt(p) };
    }
    case 1: {
      const c = int(2, 30);
      return { tex: `2^n > ${c}n`, left: (n) => TWO ** n, right: (n) => BigInt(c) * n };
    }
    case 2: {
      const c = int(4, 60);
      return { tex: `3^n > ${c}n`, left: (n) => THREE ** n, right: (n) => BigInt(c) * n };
    }
    case 3: {
      const c = int(1, 30);
      return { tex: `2^n > n^2 + ${c}`, left: (n) => TWO ** n, right: (n) => n * n + BigInt(c) };
    }
    default: {
      const c = int(2, 9);
      const d = int(1, 20);
      return {
        tex: `2^n > ${c}n + ${d}`,
        left: (n) => TWO ** n,
        right: (n) => BigInt(c) * n + BigInt(d),
      };
    }
  }
}

/** The last whole number up to 150 at which the race fails, or −1 if it never does. */
function lastFailure(r: Race) {
  let last = -1;
  for (let n = ZERO; n <= LIMIT; n += ONE) if (!(r.left(n) > r.right(n))) last = Number(n);
  return last;
}

export const INDUCTION: Record<string, Generator> = {
  "f8.induction.reach": {
    version: "1",
    make(rng) {
      const { b, s, top } = draw(
        () => ({ b: rng.int(0, 9), s: rng.int(1, 5), top: rng.int(15, 40) }),
        (x) => !(x.b === 4 && x.s === 3 && x.top === 20),
      );
      const count = Math.floor((top - b) / s) + 1;
      const last = b + (count - 1) * s;
      const listed =
        count <= 4
          ? Array.from({ length: count }, (_, i) => `$${b + i * s}$`).join(", ")
          : `$${b}$, $${b + s}$, $${b + 2 * s}$ and so on up to $${last}$`;
      return {
        prompt: `$P(${b})$ is true, and for every $k \\geq ${b}$, $P(k)$ implies $P(k + ${s})$. For how many whole numbers $n$ from $0$ to $${top}$ does it follow that $P(n)$ is true?`,
        answer: integer(count),
        hints: [`Start at $${b}$ and go up in steps of $${s}$. Which numbers do you land on?`],
        solution: `The chain reaches ${listed}, and the next, $${last + s}$, is past $${top}$. That is $${count}$ ${count === 1 ? "number" : "numbers"}. Nothing follows about the others.`,
        params: { b, s, top },
      };
    },
  },

  "f8.induction.start": {
    version: "1",
    make(rng) {
      const { r, last } = draw(
        () => {
          const r = race(rng.int(0, 4), (lo, hi) => rng.int(lo, hi));
          return { r, last: lastFailure(r) };
        },
        (x) => x.last >= 1 && x.r.tex !== "3^n > n^3",
      );
      const b = last + 1;
      const at = BigInt(last);
      const [l, rr] = [r.left(at), r.right(at)];
      return {
        prompt: `What is the smallest whole number $b$ for which $${r.tex}$ holds for every whole number $n \\geq b$?`,
        answer: integer(b),
        hints: [
          "Work out both sides for $n = 0, 1, 2, \\ldots$ Where does it fail for the last time?",
        ],
        solution: `It fails for the last time at $n = ${last}$, where the left side is $${big(Number(l))}$ and the right side is $${big(Number(rr))}$. From $n = ${b}$ on it holds, since the power multiplies at each step while the right side grows more slowly. So $b = ${b}$.`,
        params: { race: r.tex },
      };
    },
  },
};
