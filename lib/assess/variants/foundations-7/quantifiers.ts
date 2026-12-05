/**
 * Generators for Foundations 7's necessary and sufficient conditions,
 * predicates and quantifiers. Each works its answer out by checking every
 * value of a small domain itself; the independent solvers parse the
 * question's own words and formulas and check it from outside.
 *
 * Translating mathematical English has none: every quick question there
 * reads a sentence of English for its quantifiers (FEWER_GENERATORS).
 */
import type { Rng } from "../random";
import type { Generator } from "../types";
import { choose, integer } from "../foundations-1/shared";
import { draw } from "./sentences";

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
const span = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const gcdOf = (a: number, b: number): number => (b === 0 ? a : gcdOf(b, a % b));
const signed = (n: number) => (n < 0 ? `-${-n}` : String(n));

/** "$3$", "$3$ and $5$", "$3$, $5$ and $9$". */
const listed = (ns: number[]) =>
  ns.length === 1
    ? `$${signed(ns[0])}$`
    : `${ns
        .slice(0, -1)
        .map((n) => `$${signed(n)}$`)
        .join(", ")} and $${signed(ns.at(-1)!)}$`;

/** "$x$ from $2$ to $5$", or "$x = 3$" alone. */
const runOf = (xs: number[]) =>
  xs.length === 1
    ? `$x = ${signed(xs[0])}$`
    : `$x$ from $${signed(xs[0])}$ to $${signed(xs.at(-1)!)}$`;

// ---------------------------------------------------------------------------
// Necessary and sufficient conditions

const KINDS = [
  "Sufficient, not necessary",
  "Necessary, not sufficient",
  "Both necessary and sufficient",
  "Neither necessary nor sufficient",
];

type Cond = { text: string; holds: (n: number) => boolean };

const multiple = (a: number): Cond => ({
  text: `$n$ is a multiple of $${a}$`,
  holds: (n) => n % a === 0,
});
const multipleOfBoth = (b: number, c: number): Cond => ({
  text: `$n$ is a multiple of both $${b}$ and $${c}$`,
  holds: (n) => n % b === 0 && n % c === 0,
});

const OPS = {
  ">": (n: number, c: number) => n > c,
  "\\ge": (n: number, c: number) => n >= c,
  "<": (n: number, c: number) => n < c,
  "\\le": (n: number, c: number) => n <= c,
} as const;
type Op = keyof typeof OPS;
const OP_NAMES = Object.keys(OPS) as Op[];

const bound = (op: Op, c: number): Cond => ({
  text: `$n ${op} ${c}$`,
  holds: (n) => OPS[op](n, c),
});

/** Whole numbers from 0 to 600: enough to find any counterexample these conditions have. */
const WHOLE = span(0, 600);

/** Which kind of condition a is for b, and the smallest case of each failure. */
function relate(a: Cond, b: Cond) {
  const aNotB = WHOLE.find((n) => a.holds(n) && !b.holds(n));
  const bNotA = WHOLE.find((n) => b.holds(n) && !a.holds(n));
  const kind = aNotB === undefined ? (bNotA === undefined ? 2 : 0) : bNotA === undefined ? 1 : 3;
  return { kind, aNotB, bNotA };
}

function conditionSolution(a: Cond, b: Cond): string {
  const { kind, aNotB, bNotA } = relate(a, b);
  const first =
    aNotB === undefined
      ? `Every $n$ that makes "${a.text}" true makes "${b.text}" true, so the first is sufficient.`
      : `$n = ${aNotB}$ makes "${a.text}" true and "${b.text}" false, so the first is not sufficient.`;
  const second =
    bNotA === undefined
      ? `No $n$ makes "${b.text}" true and "${a.text}" false, so the first is necessary.`
      : `$n = ${bNotA}$ makes "${b.text}" true and "${a.text}" false, so the first is not necessary.`;
  return `**${KINDS[kind]}.** ${first} ${second}`;
}

const conditionPrompt = (a: Cond, b: Cond) =>
  `For a whole number $n$, what kind of condition is "${a.text}" for "${b.text}"?`;

const COPRIME = [
  [2, 3],
  [2, 5],
  [3, 4],
  [3, 5],
  [4, 5],
  [2, 7],
  [3, 7],
  [4, 7],
  [5, 6],
] as const;

export const NECESSARY_SUFFICIENT: Record<string, Generator> = {
  "f7.necessary-sufficient.multiples": {
    version: "1",
    make(rng) {
      const kind = rng.int(0, 3);
      let a: Cond;
      let b: Cond;
      if (kind === 0 || kind === 1) {
        const small = rng.pick([2, 3, 4, 5, 6]);
        const [x, y] = rng.pick(COPRIME);
        const pairs: Array<[Cond, Cond]> = [
          [multiple(small * rng.int(2, 4)), multiple(small)],
          [multipleOfBoth(x, y), multiple(rng.pick([x, y]))],
        ];
        [a, b] = rng.next() < 0.7 ? pairs[0] : pairs[1];
        if (kind === 1) [a, b] = [b, a];
      } else if (kind === 2) {
        const [x, y] = rng.pick(COPRIME);
        [a, b] = rng.shuffle([multiple(x * y), multipleOfBoth(x, y)]);
      } else {
        const [x, y] = draw(
          () => [rng.int(2, 12), rng.int(2, 12)],
          ([x, y]) => x % y !== 0 && y % x !== 0,
        );
        [a, b] = [multiple(x), multiple(y)];
      }
      return {
        prompt: conditionPrompt(a, b),
        answer: choose(KINDS, KINDS[relate(a, b).kind]),
        hints: [
          "Is there an $n$ with the first and not the second? Is there one with the second and not the first?",
        ],
        solution: conditionSolution(a, b),
        params: { a: a.text, b: b.text },
      };
    },
  },

  "f7.necessary-sufficient.bounds": {
    version: "1",
    make(rng) {
      const kind = rng.int(0, 3);
      const [a, b] = draw(
        () => [
          bound(rng.pick(OP_NAMES), rng.int(1, 12)),
          bound(rng.pick(OP_NAMES), rng.int(1, 12)),
        ],
        ([a, b]) => a.text !== b.text && relate(a, b).kind === kind,
      );
      return {
        prompt: conditionPrompt(a, b),
        answer: choose(KINDS, KINDS[kind]),
        hints: [
          "Is there an $n$ with the first and not the second? Is there one with the second and not the first?",
        ],
        solution: conditionSolution(a, b),
        params: { a: a.text, b: b.text },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Predicates

type Pred = { text: string; holds: (x: number) => boolean };

const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

function atom(rng: Rng): Pred {
  const k = rng.int(0, 5);
  if (k === 0) {
    const a = rng.int(2, 7);
    return { text: `$x$ is a multiple of $${a}$`, holds: (x) => x % a === 0 };
  }
  if (k === 1) {
    const a = rng.int(2, 6);
    return { text: `$x$ is not a multiple of $${a}$`, holds: (x) => x % a !== 0 };
  }
  if (k === 2) return { text: "$x$ is prime", holds: isPrime };
  if (k === 3) return { text: "$x$ is odd", holds: (x) => x % 2 === 1 };
  if (k === 4) return { text: "$x$ is even", holds: (x) => x % 2 === 0 };
  const c = rng.int(3, 15);
  return { text: `$x > ${c}$`, holds: (x) => x > c };
}

type Joint = "and" | "or" | "if";

export const PREDICATES: Record<string, Generator> = {
  "f7.predicates.truth-set-count": {
    version: "1",
    make(rng) {
      const n = rng.pick([12, 15, 18, 20, 24, 30]);
      const xs = span(1, n);
      const { p, q, joint } = draw(
        () => ({ p: atom(rng), q: atom(rng), joint: rng.pick(["and", "or", "if"] as Joint[]) }),
        ({ p, q, joint }) => {
          if (p.text === q.text) return false;
          const k = xs.filter((x) => value(p, q, joint, x)).length;
          const ps = xs.filter(p.holds).length;
          const qs = xs.filter(q.holds).length;
          return k > 0 && k < n && ps > 0 && ps < n && qs > 0 && qs < n;
        },
      );
      const inP = xs.filter(p.holds);
      const inQ = xs.filter(q.holds);
      const both = xs.filter((x) => p.holds(x) && q.holds(x));
      const k = xs.filter((x) => value(p, q, joint, x)).length;
      const text = joint === "if" ? `if ${p.text}, then ${q.text}` : `${p.text} ${joint} ${q.text}`;
      let solution: string;
      if (joint === "and") {
        solution = `An and takes the values in both truth sets. ${both.length <= 12 ? `They are ${listed(both)}: ` : ""}$${k}$ ${plural(k, "value", "values")}.`;
      } else if (joint === "or") {
        solution = `An or takes the values in at least one truth set. $${inP.length}$ values make the first true and $${inQ.length}$ the second, and $${both.length}$ make both, so $${inP.length} + ${inQ.length} - ${both.length} = ${k}$.`;
      } else {
        const broken = inP.filter((x) => !q.holds(x));
        solution = `The arrow is false only for values that make the first part true and the second false${broken.length <= 12 ? `: ${listed(broken)}` : ""}. That is $${broken.length}$ of the $${n}$ values, so the truth set has $${n} - ${broken.length} = ${k}$.`;
      }
      return {
        prompt: `With the domain the whole numbers from $1$ to $${n}$, how many values are in the truth set of "${text}"?`,
        answer: integer(k),
        hints: [
          "Work out each part's truth set first, then apply the table of the connective one value at a time.",
        ],
        solution,
        params: { n, text },
      };
    },
  },

  "f7.predicates.inequality": {
    version: "1",
    make(rng) {
      const { lo, hi, a, b, c, op } = draw(
        () => {
          const whole = rng.next() < 0.4;
          const m = rng.int(4, 10);
          return {
            lo: whole ? 0 : -m,
            hi: whole ? rng.int(8, 15) : m,
            a: rng.pick([1, 2, 3, 4, -1, -2, -3]),
            b: rng.pick([-9, -7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 9]),
            c: rng.int(-9, 12),
            op: rng.pick(OP_NAMES),
          };
        },
        ({ lo, hi, a, b, c, op }) => {
          const k = span(lo, hi).filter((x) => OPS[op](a * x + b, c)).length;
          return k > 0 && k < hi - lo + 1;
        },
      );
      const lhs = `${a === 1 ? "" : a === -1 ? "-" : a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
      const xs = span(lo, hi).filter((x) => OPS[op](a * x + b, c));
      const flip: Record<Op, Op> = { ">": "<", "<": ">", "\\ge": "\\le", "\\le": "\\ge" };
      const solved = a < 0 ? flip[op] : op;
      const top = c - b;
      const exact = top % a === 0;
      const g = gcdOf(Math.abs(top), Math.abs(a));
      const value = exact
        ? signed(top / a)
        : `${top / a < 0 ? "-" : ""}\\tfrac{${Math.abs(top) / g}}{${Math.abs(a) / g}}`;
      const move = b > 0 ? `Take $${b}$ from both sides` : `Add $${-b}$ to both sides`;
      const step =
        a === 1
          ? `${move}: $x ${solved} ${value}$.`
          : `${move} and divide by $${a}$${a < 0 ? ", turning the inequality round since that is negative" : ""}: $x ${solved} ${value}$.`;
      const domain =
        lo === 0 ? `the whole numbers from $0$ to $${hi}$` : `the integers from $${lo}$ to $${hi}$`;
      return {
        prompt: `With the domain ${domain}, how many values are in the truth set of $${lhs} ${op} ${c}$?`,
        answer: integer(xs.length),
        hints: ["Solve for $x$ first, then count the values of the domain that fit."],
        solution: `${step} In the domain that is ${runOf(xs)}: $${xs.length}$ ${plural(xs.length, "value", "values")}.`,
        params: { lo, hi, a, b, c, op },
      };
    },
  },
};

function value(p: Pred, q: Pred, joint: Joint, x: number) {
  if (joint === "and") return p.holds(x) && q.holds(x);
  if (joint === "or") return p.holds(x) || q.holds(x);
  return !p.holds(x) || q.holds(x);
}

// ---------------------------------------------------------------------------
// Quantifiers

type Expr = { tex: string; at: (x: number) => number };

/** "x", "3x", "-x". */
const times = (k: number) => (k === 1 ? "x" : k === -1 ? "-x" : `${k}x`);

/** A comparison of two simple expressions in x, such as $x^2 + 6 > 5x$. */
function comparison(rng: Rng): { tex: string; holds: (x: number) => boolean } {
  const op = rng.pick(OP_NAMES);
  const form = rng.int(0, 3);
  let left: Expr;
  let right: Expr;
  if (form === 0) {
    const k = rng.int(1, 6);
    left = { tex: "x^2", at: (x) => x * x };
    right = { tex: times(k), at: (x) => k * x };
  } else if (form === 1) {
    const k = rng.int(2, 40);
    left = { tex: "x^2", at: (x) => x * x };
    right = { tex: String(k), at: () => k };
  } else if (form === 2) {
    const c = rng.int(1, 15);
    const k = rng.int(2, 9);
    left = { tex: `x^2 + ${c}`, at: (x) => x * x + c };
    right = { tex: times(k), at: (x) => k * x };
  } else {
    const k = rng.int(2, 4);
    const c = rng.int(1, 9);
    left = { tex: times(k), at: (x) => k * x };
    right = { tex: `x + ${c}`, at: (x) => x + c };
  }
  return {
    tex: `${left.tex} ${op} ${right.tex}`,
    holds: (x) => OPS[op](left.at(x), right.at(x)),
  };
}

type NumberDomain = { words: string; values: number[] };

function numberDomain(rng: Rng): NumberDomain {
  const k = rng.int(0, 2);
  if (k === 0) {
    const n = rng.int(5, 15);
    return { words: `the whole numbers from $1$ to $${n}$`, values: span(1, n) };
  }
  if (k === 1) {
    const n = rng.int(5, 12);
    return { words: `the whole numbers from $0$ to $${n}$`, values: span(0, n) };
  }
  const m = rng.int(3, 8);
  return { words: `the integers from $-${m}$ to $${m}$`, values: span(-m, m) };
}

const VERDICT_OPTIONS = [
  "True: no counterexample in the domain",
  "False: there is a counterexample",
  "True: there is a witness",
  "False: there is no witness",
];

export const QUANTIFIERS: Record<string, Generator> = {
  "f7.quantifiers.verdict": {
    version: "1",
    make(rng) {
      const k = rng.int(0, 3);
      const all = k < 2;
      const { domain, pred } = draw(
        () => ({ domain: numberDomain(rng), pred: comparison(rng) }),
        ({ domain, pred }) => {
          const truth = all ? domain.values.every(pred.holds) : domain.values.some(pred.holds);
          return truth === (k === 0 || k === 2);
        },
      );
      const q = all ? "\\forall" : "\\exists";
      const bad = domain.values.filter((x) => !pred.holds(x));
      const good = domain.values.filter(pred.holds);
      const why = [
        `Every value of the domain makes $${pred.tex}$ true, so nothing refutes it.`,
        `At $x = ${signed(bad[0])}$, $${pred.tex}$ is false, and one counterexample refutes a universal claim.`,
        `At $x = ${signed(good[0])}$, $${pred.tex}$ is true, and one witness proves an existential claim.`,
        `No value of the domain makes $${pred.tex}$ true, so there is nothing to prove it with.`,
      ][k];
      return {
        prompt: `With the domain ${domain.words}, is $${q} x \\, (${pred.tex})$ true?`,
        answer: choose(VERDICT_OPTIONS, VERDICT_OPTIONS[k]),
        hints: [
          all
            ? "A universal claim falls to one counterexample. Try the smallest values, and any negative ones."
            : "An existential claim needs one witness. Try the values of the domain in turn.",
        ],
        solution: `**${VERDICT_OPTIONS[k]}.** ${why}`,
        params: { domain: domain.words, pred: pred.tex, q },
      };
    },
  },

  "f7.quantifiers.counterexamples": {
    version: "1",
    make(rng) {
      const { domain, pred } = draw(
        () => ({ domain: numberDomain(rng), pred: comparison(rng) }),
        ({ domain, pred }) => {
          const k = domain.values.filter((x) => !pred.holds(x)).length;
          return k >= 1 && k <= 6;
        },
      );
      const bad = domain.values.filter((x) => !pred.holds(x));
      return {
        prompt: `With the domain ${domain.words}, how many counterexamples are there to $\\forall x \\, (${pred.tex})$?`,
        answer: integer(bad.length),
        hints: [
          `A counterexample is a value that makes $${pred.tex}$ false. Check each value of the domain.`,
        ],
        solution: `$${pred.tex}$ is false at ${listed(bad)}, and true at every other value of the domain. So there ${plural(bad.length, "is", "are")} $${bad.length}$ ${plural(bad.length, "counterexample", "counterexamples")}.`,
        params: { domain: domain.words, pred: pred.tex },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Nested quantifiers

type Rel = { tex: string; holds: (x: number, y: number) => boolean };

function relation(rng: Rng, n: number): Rel {
  const k = rng.int(0, 7);
  const s = rng.int(3, n + 3);
  return [
    { tex: "x < y", holds: (x: number, y: number) => x < y },
    { tex: "x \\le y", holds: (x: number, y: number) => x <= y },
    { tex: "x \\ne y", holds: (x: number, y: number) => x !== y },
    { tex: "x \\mid y", holds: (x: number, y: number) => y % x === 0 },
    { tex: "y \\mid x", holds: (x: number, y: number) => x % y === 0 },
    { tex: `x + y = ${s}`, holds: (x: number, y: number) => x + y === s },
    { tex: `x + y \\le ${s}`, holds: (x: number, y: number) => x + y <= s },
    { tex: `x + y \\ge ${s}`, holds: (x: number, y: number) => x + y >= s },
  ][k];
}

type Prefix = "AxEy" | "EyAx" | "AyEx" | "ExAy";

const PREFIX_TEX: Record<Prefix, string> = {
  AxEy: "\\forall x \\, \\exists y",
  EyAx: "\\exists y \\, \\forall x",
  AyEx: "\\forall y \\, \\exists x",
  ExAy: "\\exists x \\, \\forall y",
};

const OTHER: Record<Prefix, Prefix> = { AxEy: "EyAx", EyAx: "AxEy", AyEx: "ExAy", ExAy: "AyEx" };

/** The truth of a two-quantifier statement over 1 to n, and the value that shows it. */
function decide(p: Prefix, r: Rel, n: number): { truth: boolean; why: string } {
  const V = span(1, n);
  const holds = (x: number, y: number) => r.holds(x, y);
  switch (p) {
    case "AxEy": {
      const lonely = V.find((x) => !V.some((y) => holds(x, y)));
      return lonely === undefined
        ? { truth: true, why: "every $x$ has a $y$ that works" }
        : { truth: false, why: `$x = ${lonely}$ has no $y$ that works` };
    }
    case "AyEx": {
      const lonely = V.find((y) => !V.some((x) => holds(x, y)));
      return lonely === undefined
        ? { truth: true, why: "every $y$ has an $x$ that works" }
        : { truth: false, why: `$y = ${lonely}$ has no $x$ that works` };
    }
    case "EyAx": {
      const one = V.find((y) => V.every((x) => holds(x, y)));
      return one === undefined
        ? { truth: false, why: "no single $y$ works for every $x$" }
        : { truth: true, why: `$y = ${one}$ works for every $x$` };
    }
    case "ExAy": {
      const one = V.find((x) => V.every((y) => holds(x, y)));
      return one === undefined
        ? { truth: false, why: "no single $x$ works for every $y$" }
        : { truth: true, why: `$x = ${one}$ works for every $y$` };
    }
  }
}

const NESTED_OPTIONS = [
  "True, and so is the other order",
  "True, but the other order is false",
  "False, but the other order is true",
  "False, and so is the other order",
];

const optionFor = (a: boolean, b: boolean) => NESTED_OPTIONS[(a ? 0 : 2) + (b ? 0 : 1)];

/** y as a function of x, so that "there is a y" holds when the value is in the domain. */
function partner(rng: Rng, n: number) {
  const k = rng.int(0, 4);
  if (k === 0) return { tex: "y = x^2", neg: "y \\ne x^2", of: (x: number) => x * x, cond: "x^2" };
  if (k === 1) {
    const m = rng.int(2, 4);
    return { tex: `y = ${m}x`, neg: `y \\ne ${m}x`, of: (x: number) => m * x, cond: `${m}x` };
  }
  if (k === 2) {
    const m = rng.int(1, 9);
    return {
      tex: `y = x + ${m}`,
      neg: `y \\ne x + ${m}`,
      of: (x: number) => x + m,
      cond: `x + ${m}`,
    };
  }
  if (k === 3) {
    const s = rng.int(4, n + 6);
    return {
      tex: `x + y = ${s}`,
      neg: `x + y \\ne ${s}`,
      of: (x: number) => s - x,
      cond: `${s} - x`,
    };
  }
  const m = rng.int(1, 9);
  return {
    tex: `y = x^2 + ${m}`,
    neg: `y \\ne x^2 + ${m}`,
    of: (x: number) => x * x + m,
    cond: `x^2 + ${m}`,
  };
}

export const NESTED: Record<string, Generator> = {
  "f7.nested.verdict": {
    version: "1",
    make(rng) {
      const target = rng.int(0, 3);
      // The ∃∀ order implies the ∀∃ one, so "true, but the other false" needs ∀∃ first.
      const universalFirst = target === 1 ? true : target === 2 ? false : rng.next() < 0.5;
      const first: Prefix =
        rng.next() < 0.5 ? (universalFirst ? "AxEy" : "EyAx") : universalFirst ? "AyEx" : "ExAy";
      const second = OTHER[first];
      const { n, r } = draw(
        () => {
          const n = rng.int(3, 7);
          return { n, r: relation(rng, n) };
        },
        ({ n, r }) =>
          optionFor(decide(first, r, n).truth, decide(second, r, n).truth) ===
          NESTED_OPTIONS[target],
      );
      const a = decide(first, r, n);
      const b = decide(second, r, n);
      return {
        prompt: `Over the whole numbers from $1$ to $${n}$, is $${PREFIX_TEX[first]} \\, (${r.tex})$ true? And with the quantifiers the other way round, $${PREFIX_TEX[second]} \\, (${r.tex})$?`,
        answer: choose(NESTED_OPTIONS, NESTED_OPTIONS[target]),
        hints: [
          "Read from the left. A later variable may depend on an earlier one; one chosen first must work for every value of the other.",
        ],
        solution: `**${NESTED_OPTIONS[target]}.** In the first, ${a.why}, so it is ${a.truth}. In the second, ${b.why}, so it is ${b.truth}.`,
        params: { n, r: r.tex, first },
      };
    },
  },

  "f7.nested.count": {
    version: "1",
    make(rng) {
      const { n, f } = draw(
        () => {
          const n = rng.int(10, 40);
          return { n, f: partner(rng, n) };
        },
        ({ n, f }) => {
          const k = span(1, n).filter((x) => f.of(x) >= 1 && f.of(x) <= n).length;
          return k > 0 && k < n;
        },
      );
      const xs = span(1, n).filter((x) => f.of(x) >= 1 && f.of(x) <= n);
      return {
        prompt: `With the domain the whole numbers from $1$ to $${n}$, for how many values of $x$ is $\\exists y \\, (${f.tex})$ true?`,
        answer: integer(xs.length),
        hints: [
          "$y$ must be in the domain too. For which $x$ is the $y$ it needs from $1$ to $" +
            n +
            "$?",
        ],
        solution: `The $y$ that works is $${f.cond}$, and it must be a whole number from $1$ to $${n}$. That holds for ${runOf(xs)}: $${xs.length}$ ${plural(xs.length, "value", "values")}.`,
        params: { n, f: f.tex },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Negating quantified statements

const CHECK_OPTIONS = [
  "It is the negation, and it is true",
  "It is the negation, and it is false",
  "It is not: a quantifier was not swapped",
  "It is not: the predicate was not negated",
];

type Q = "A" | "E";
const QTEX: Record<Q, string> = { A: "\\forall", E: "\\exists" };
const flipQ = (q: Q): Q => (q === "A" ? "E" : "A");

/** A two-place predicate and its negation, either way round. */
function negatable(rng: Rng): {
  tex: string;
  neg: string;
  holds: (x: number, y: number) => boolean;
} {
  const s = rng.int(4, 10);
  const m = rng.int(2, 3);
  const pairs = [
    { tex: "x < y", neg: "x \\ge y", holds: (x: number, y: number) => x < y },
    { tex: "x \\le y", neg: "x > y", holds: (x: number, y: number) => x <= y },
    { tex: `x + y = ${s}`, neg: `x + y \\ne ${s}`, holds: (x: number, y: number) => x + y === s },
    { tex: "x \\mid y", neg: "x \\nmid y", holds: (x: number, y: number) => y % x === 0 },
    { tex: `y = ${m}x`, neg: `y \\ne ${m}x`, holds: (x: number, y: number) => y === m * x },
  ];
  const p = rng.pick(pairs);
  return rng.next() < 0.75
    ? p
    : { tex: p.neg, neg: p.tex, holds: (x: number, y: number) => !p.holds(x, y) };
}

/** The truth of (q1 x)(q2 y) R over 1 to n, and the values that show it. */
function judge(q1: Q, q2: Q, holds: (x: number, y: number) => boolean, n: number) {
  const V = span(1, n);
  if (q1 === "A" && q2 === "E") {
    const x = V.find((x) => !V.some((y) => holds(x, y)));
    return x === undefined
      ? { truth: true, why: "every $x$ has a $y$ that works" }
      : { truth: false, why: `$x = ${x}$ has no $y$ that works` };
  }
  if (q1 === "E" && q2 === "A") {
    const x = V.find((x) => V.every((y) => holds(x, y)));
    return x === undefined
      ? { truth: false, why: "no $x$ works with every $y$" }
      : { truth: true, why: `$x = ${x}$ works with every $y$` };
  }
  const pairs = V.flatMap((x) => V.map((y) => [x, y] as const));
  if (q1 === "A") {
    const bad = pairs.find(([x, y]) => !holds(x, y));
    return bad === undefined
      ? { truth: true, why: "every pair works" }
      : { truth: false, why: `the pair $x = ${bad[0]}$, $y = ${bad[1]}$ fails` };
  }
  const good = pairs.find(([x, y]) => holds(x, y));
  return good === undefined
    ? { truth: false, why: "no pair works" }
    : { truth: true, why: `the pair $x = ${good[0]}$, $y = ${good[1]}$ works` };
}

const stated = (q1: Q, q2: Q, body: string) => `${QTEX[q1]} x \\, ${QTEX[q2]} y \\, (${body})`;

export const NEGATING_QUANTIFIERS: Record<string, Generator> = {
  "f7.negating-quantifiers.check": {
    version: "1",
    make(rng) {
      const target = rng.int(0, 3);
      const made = draw(
        () => {
          const n = rng.int(4, 10);
          const q1 = rng.pick(["A", "E"] as Q[]);
          const q2 = rng.pick(["A", "E"] as Q[]);
          const r = negatable(rng);
          const negation = { q1: flipQ(q1), q2: flipQ(q2), body: r.neg };
          let shown = negation;
          if (target === 2) {
            // Swap neither, or only the first, as a hurried negation does.
            shown = rng.next() < 0.5 ? { q1, q2, body: r.neg } : { q1: flipQ(q1), q2, body: r.neg };
          } else if (target === 3) {
            shown = { q1: flipQ(q1), q2: flipQ(q2), body: r.tex };
          }
          const truth = judge(negation.q1, negation.q2, (x, y) => !r.holds(x, y), n);
          return { n, q1, q2, r, negation, shown, truth };
        },
        (m) => target >= 2 || m.truth.truth === (target === 0),
      );
      const { n, q1, q2, r, negation, shown, truth } = made;
      const right = stated(negation.q1, negation.q2, negation.body);
      const why =
        target < 2
          ? `Pushing the negation in swaps each quantifier and negates the predicate, which gives exactly this. Over the domain, ${truth.why}, so it is ${truth.truth}.`
          : target === 2
            ? `Each quantifier the negation passes must change: $\\forall$ to $\\exists$ and $\\exists$ to $\\forall$. The negation is $${right}$.`
            : `Once the negation has passed the quantifiers it must land on the predicate. The negation is $${right}$.`;
      return {
        prompt: `Over the whole numbers from $1$ to $${n}$, is $${stated(shown.q1, shown.q2, shown.body)}$ the negation of $${stated(q1, q2, r.tex)}$? If it is, is it true?`,
        answer: choose(CHECK_OPTIONS, CHECK_OPTIONS[target]),
        hints: [
          "Push the negation in one quantifier at a time, swapping each, and negate the predicate at the end. Then compare.",
        ],
        solution: `**${CHECK_OPTIONS[target]}.** ${why}`,
        params: {
          n,
          original: stated(q1, q2, r.tex),
          shown: stated(shown.q1, shown.q2, shown.body),
        },
      };
    },
  },

  "f7.negating-quantifiers.count": {
    version: "1",
    make(rng) {
      const { n, f } = draw(
        () => {
          const n = rng.int(8, 30);
          return { n, f: partner(rng, n) };
        },
        ({ n, f }) => {
          const k = span(1, n).filter((x) => f.of(x) < 1 || f.of(x) > n).length;
          return k > 0 && k < n;
        },
      );
      const xs = span(1, n).filter((x) => f.of(x) < 1 || f.of(x) > n);
      return {
        prompt: `With the domain the whole numbers from $1$ to $${n}$, how many values of $x$ are witnesses to the negation of $\\forall x \\, \\exists y \\, (${f.tex})$?`,
        answer: integer(xs.length),
        hints: [
          `The negation is $\\exists x \\, \\forall y \\, (${f.neg})$. For which $x$ is the $y$ it needs outside the domain?`,
        ],
        solution: `The negation is $\\exists x \\, \\forall y \\, (${f.neg})$. A value of $x$ is a witness when the only $y$ that works, $${f.cond}$, is not a whole number from $1$ to $${n}$. That is ${xs.length === 1 ? `$x = ${xs[0]}$` : `${runOf(xs)}`}: $${xs.length}$ ${plural(xs.length, "value", "values")}.`,
        params: { n, f: f.tex },
      };
    },
  },
};
