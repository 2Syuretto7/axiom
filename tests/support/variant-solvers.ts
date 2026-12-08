/**
 * Independent solvers for the templates that have code generators. Each reads
 * a question as served, in its Markdown and TeX source, and works the answer
 * out from what the question says, without the generator's own numbers. The
 * generator property tests use them to check every variant's answer, and the
 * end-to-end test uses them to answer fresh variants it has never seen.
 */
import type { Answer, AnswerSpec } from "@/lib/assess/answers";
import { implies, not, parseFormula, printFormula, type Formula } from "@/lib/assess/logic/formula";
import {
  entails,
  equivalent,
  evaluate,
  isContradiction,
  isTautology,
  letters,
  rows,
} from "@/lib/assess/logic/truth-table";

export type Solution =
  | { kind: "expression"; latex: string }
  /** The text of each option that is right, so a shuffled order does not matter. */
  | { kind: "choice"; options: string[] };

/** The whole numbers typeset in the question, in order. */
const numbers = (prompt: string) => [...prompt.matchAll(/\$(\d+)\$/g)].map((m) => Number(m[1]));

/** Every whole number from a to b, both included. */
const from = (a: number, b: number) =>
  Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

const integer = (n: number): Solution => ({ kind: "expression", latex: String(n) });

/** Every whole number written in the question, typeset or not. */
const plain = (prompt: string) => [...prompt.matchAll(/\d+/g)].map((m) => Number(m[0]));

/** The two numbers either side of an operator in a formula such as $47 + 85$. */
function operands(prompt: string, op: string): [number, number] {
  const m = new RegExp(`\\$(\\d+) ${op} (\\d+)\\$`).exec(prompt);
  if (!m) throw new Error(`No ${op} formula in: ${prompt}`);
  return [Number(m[1]), Number(m[2])];
}

/** The answer about a sum or a product of two numbers, worked out from their parities alone. */
function parityOf(a: number, b: number, op: "sum" | "product"): Solution {
  const odd = (n: number) => n % 2 === 1;
  const text =
    op === "sum"
      ? odd(a) && odd(b)
        ? "Even, as both numbers are odd"
        : !odd(a) && !odd(b)
          ? "Even, as both numbers are even"
          : "Odd, as one number is even and one is odd"
      : odd(a) && odd(b)
        ? "Odd, as both factors are odd"
        : "Even, as at least one factor is even";
  return { kind: "choice", options: [text] };
}

const UNITS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const TENS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** A number from zero to ninety-nine, read from its English name. */
function readWords(name: string): number {
  const [tens, unit] = name.split("-");
  if (unit !== undefined) return 10 * (TENS.indexOf(tens) + 2) + UNITS.indexOf(unit);
  const t = TENS.indexOf(name);
  return t >= 0 ? 10 * (t + 2) : UNITS.indexOf(name);
}

// ---------------------------------------------------------------------------
// Helpers for Foundations 1 logic, 2 and 3

/** A typeset number such as 1{,}200, read as 1200. */
const unbreak = (s: string) => Number(s.replace(/\{,\}/g, ""));

/** Every number typeset on its own, $1{,}200$ included. */
const typeset = (prompt: string) =>
  [...prompt.matchAll(/\$(\d{1,3}(?:\{,\}\d{3})+|\d+)\$/g)].map((m) => unbreak(m[1]));

/** The first match of a pattern, or a clear failure naming the question. */
function grab(prompt: string, pattern: RegExp): string[] {
  const m = pattern.exec(prompt);
  if (!m) throw new Error(`No ${pattern} in: ${prompt}`);
  return m.slice(1);
}

/**
 * Works out a formula of whole numbers as written in TeX: +, -, \times,
 * \div, powers and brackets, with the usual order of operations. Its own
 * small parser, so it shares nothing with the generators.
 */
function arith(tex: string): number {
  const src = tex
    .replace(/\{,\}/g, "")
    .replace(/\\times/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\^\{(\d+)\}/g, "^$1")
    .replace(/\s+/g, "");
  let i = 0;
  const peek = () => src[i];
  const atom = (): number => {
    if (peek() === "(") {
      i++;
      const v = sum();
      if (src[i++] !== ")") throw new Error(`Unclosed bracket in ${tex}`);
      return v;
    }
    const m = /^\d+/.exec(src.slice(i));
    if (!m) throw new Error(`Expected a number at ${i} in ${tex}`);
    i += m[0].length;
    return Number(m[0]);
  };
  const power = (): number => {
    const base = atom();
    if (peek() === "^") {
      i++;
      return base ** power();
    }
    return base;
  };
  const product = (): number => {
    let v = power();
    while (peek() === "*" || peek() === "/") {
      const op = src[i++];
      const r = power();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (peek() === "+" || peek() === "-") {
      const op = src[i++];
      const r = product();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  };
  const v = sum();
  if (i !== src.length) throw new Error(`Could not read all of ${tex}`);
  return v;
}

/** The first formula in a question, worked out. */
const firstFormula = (prompt: string) => integer(arith(grab(prompt, /\$([^$]+)\$/)[0]));

const divisors = (n: number) => from(1, n).filter((d) => n % d === 0);
const prime = (n: number) => divisors(n).length === 2;
/** The largest number dividing both, found by trying every candidate. */
const commonFactor = (a: number, b: number) =>
  Math.max(...from(1, Math.max(a, b)).filter((d) => a % d === 0 && b % d === 0));
/** The smallest positive number both divide, found by counting up. */
function commonMultiple(a: number, b: number) {
  for (let m = Math.max(a, b); ; m++) if (m % a === 0 && m % b === 0) return m;
}

/** A product of prime powers as TeX, such as 2^3 \times 3 \times 5, as a number. */
const product = (tex: string) =>
  tex
    .split("\\times")
    .map((t) => t.trim().split("^").map(Number))
    .reduce((v, [p, e]) => v * p ** (e ?? 1), 1);

/** The options of a fixed-choice template, as served. */
const options = (...texts: string[]) => texts;

/** Which of some options follow validly from the premises, by truth table. */
function following(prompt: string, candidates: string[]): Solution {
  const premises = grab(prompt, /The premises are \$(.+?)\$ and \$(.+?)\$\./).map(parseFormula);
  return {
    kind: "choice",
    options: candidates.filter((o) => entails(premises, parseFormula(o.slice(1, -1))).valid),
  };
}

/** The worlds over P and Q that make both premises true and the conclusion false. */
function counterworlds(prompt: string): Solution {
  const [a, b, c] = grab(prompt, /from \$(.+?)\$ and \$(.+?)\$ to \$(.+?)\$ is invalid/).map(
    parseFormula,
  );
  return {
    kind: "choice",
    options: rows(["P", "Q"])
      .filter((v) => evaluate(a, v) && evaluate(b, v) && !evaluate(c, v))
      .map((v) => `$P$ ${v.P ? "true" : "false"} and $Q$ ${v.Q ? "true" : "false"}`),
  };
}

/** A property of whole numbers, read from its English. */
function property(text: string): (x: number) => boolean {
  if (text === "even") return (x) => x % 2 === 0;
  if (text === "odd") return (x) => x % 2 === 1;
  const multiple = /^a multiple of (\d+)$/.exec(text);
  if (multiple) return (x) => x % Number(multiple[1]) === 0;
  const greater = /^greater than (\d+)$/.exec(text);
  if (greater) return (x) => x > Number(greater[1]);
  throw new Error(`Unknown property: ${text}`);
}

/** Necessary, sufficient, both or neither, by checking every number up to a bound. */
function condition(prompt: string): Solution {
  const [a, b] = grab(prompt, /being (.+?) necessary for being (.+?), sufficient/).map(property);
  const xs = from(0, 3000);
  const necessary = xs.every((x) => !b(x) || a(x));
  const sufficient = xs.every((x) => !a(x) || b(x));
  const text =
    necessary && sufficient
      ? "Both"
      : necessary
        ? "Necessary but not sufficient"
        : sufficient
          ? "Sufficient but not necessary"
          : "Neither";
  return { kind: "choice", options: [text] };
}

/** The exponent e with base^e equal to a value, found by multiplying up. */
function exponentOf(base: number, value: bigint): number {
  let e = 0;
  for (let v = BigInt(1); v < value; v *= BigInt(base)) e++;
  return e;
}

/**
 * Works out a formula of integers as written in TeX: unary minus, +, -,
 * \times, \div, powers, brackets and \abs{...}, with the usual order of
 * operations (a power before an opposite, so -3^2 is -9). Its own small
 * parser, sharing nothing with the generators.
 */
function signedArith(tex: string): number {
  const src = tex
    .replace(/\{,\}/g, "")
    .replace(/\\abs\{/g, "|")
    .replace(/\\times/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\^\{(\d+)\}/g, "^$1")
    .replace(/\s+/g, "");
  // The \abs macro's closing brace, and only it, is left as a brace: read it as a closing bar.
  let i = 0;
  const peek = () => src[i];
  const atom = (): number => {
    if (peek() === "(") {
      i++;
      const v = sum();
      if (src[i++] !== ")") throw new Error(`Unclosed bracket in ${tex}`);
      return v;
    }
    if (peek() === "|") {
      i++;
      const v = sum();
      if (src[i++] !== "}") throw new Error(`Unclosed absolute value in ${tex}`);
      return Math.abs(v);
    }
    const m = /^\d+/.exec(src.slice(i));
    if (!m) throw new Error(`Expected a number at ${i} in ${tex}`);
    i += m[0].length;
    return Number(m[0]);
  };
  const power = (): number => {
    const base = atom();
    if (peek() === "^") {
      i++;
      return base ** unary();
    }
    return base;
  };
  const unary = (): number => {
    if (peek() === "-") {
      i++;
      return -unary();
    }
    return power();
  };
  const product = (): number => {
    let v = unary();
    while (peek() === "*" || peek() === "/") {
      const op = src[i++];
      const r = unary();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (peek() === "+" || peek() === "-") {
      const op = src[i++];
      const r = product();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  };
  const v = sum();
  if (i !== src.length) throw new Error(`Could not read all of ${tex}`);
  return v;
}

/** The integers typeset on their own in a question, negatives included, in order. */
const signedNumbers = (prompt: string) =>
  [...prompt.matchAll(/\$(-?\d+)\$/g)].map((m) => Number(m[1]));

/** The first formula in a question, worked out over the integers. */
const firstSigned = (prompt: string) => integer(signedArith(grab(prompt, /\$([^$]+)\$/)[0]));

// Fractions, as exact pairs [numerator, denominator], worked apart from the generators.
type Ratio = [number, number];

/** A fraction in lowest terms with a positive denominator, by dividing out common primes one at a time. */
function ratio(n: number, d: number): Ratio {
  if (d < 0) [n, d] = [-n, -d];
  if (n === 0) return [0, 1];
  for (let p = 2; p <= Math.min(Math.abs(n), d); p++) {
    while (n % p === 0 && d % p === 0) {
      n /= p;
      d /= p;
    }
  }
  return [n, d];
}

const plus = ([a, b]: Ratio, [c, d]: Ratio) => ratio(a * d + c * b, b * d);
const minus = ([a, b]: Ratio, [c, d]: Ratio) => ratio(a * d - c * b, b * d);
const times = ([a, b]: Ratio, [c, d]: Ratio) => ratio(a * c, b * d);
const over = ([a, b]: Ratio, [c, d]: Ratio) => ratio(a * d, b * c);

/** A fraction as an answer: a whole number when its denominator is 1. */
const fractionAnswer = ([n, d]: Ratio): Solution => ({
  kind: "expression",
  latex: d === 1 ? String(n) : n < 0 ? `-\\frac{${-n}}{${d}}` : `\\frac{${n}}{${d}}`,
});

/** Every fraction typeset in the question, in order. */
const fractionsIn = (prompt: string): Ratio[] =>
  [...prompt.matchAll(/\\frac\{(\d+)\}\{(\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])]);

/** The two fractions of a question that names exactly two. */
function twoFractions(prompt: string): [Ratio, Ratio] {
  const found = fractionsIn(prompt);
  if (found.length !== 2) throw new Error(`Expected two fractions in: ${prompt}`);
  return [found[0], found[1]];
}

/** A decimal written in a question, such as 0.375, as a whole number over a power of ten, unreduced. */
function decimalParts(text: string): Ratio {
  const [whole, part = ""] = text.split(".");
  return [Number(whole + part), 10 ** part.length];
}

/** A fraction whose decimal stops, written out by long division. */
function decimalText([n, d]: Ratio): string {
  const whole = Math.floor(n / d);
  let r = n % d;
  let digits = "";
  while (r !== 0) {
    if (digits.length > 12) throw new Error(`The decimal for ${n}/${d} does not stop`);
    r *= 10;
    digits += String(Math.floor(r / d));
    r %= d;
  }
  return digits ? `${whole}.${digits}` : String(whole);
}

const decimalAnswer = (r: Ratio): Solution => ({ kind: "expression", latex: decimalText(r) });

// ---------------------------------------------------------------------------

export const SOLVERS: Record<string, (prompt: string) => Solution> = {
  // Count the distinct members listed inside \set{...}.
  "f1.counting.size": (p) => {
    const inner = /\\set\{([^}]*)\}/.exec(p)?.[1] ?? "";
    return integer(
      new Set(
        inner
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      ).size,
    );
  },
  "f1.counting.successor": (p) => integer(numbers(p)[0] + 1),
  // The last number in the question is the bound; zero counts.
  "f1.counting.below": (p) => {
    const n = numbers(p).at(-1)!;
    return integer(from(0, n - 1).length);
  },
  "f1.counting.from-to": (p) => {
    const [a, b] = numbers(p);
    return integer(from(a, b).length);
  },
  "f1.counting.pages": (p) => {
    const [a, b] = numbers(p);
    return integer(from(a, b).length);
  },
  // A post at every multiple of the gap, from one end to the other.
  "f1.counting.fence": (p) => {
    const [length, gap] = numbers(p);
    return integer(from(0, length).filter((m) => m % gap === 0).length);
  },
  "f1.counting.rounds": (p) => integer(Math.min(...numbers(p))),
  // A thing left without a word breaks the pairing.
  "f1.counting.skip": () => ({ kind: "choice", options: ["One-to-one"] }),
  // Not knowing that the last word said is the answer.
  "f1.counting.last-word": () => ({ kind: "choice", options: ["Cardinality"] }),

  "f1.addition.small": (p) => integer(operands(p, "\\+").reduce((a, b) => a + b)),
  "f1.addition.two-digit": (p) => integer(operands(p, "\\+").reduce((a, b) => a + b)),
  "f1.addition.count-on": (p) => {
    const [start, hops] = numbers(p);
    return integer(from(start + 1, start + hops).at(-1)!);
  },
  // Counting on from the first number to the second.
  "f1.addition.missing": (p) => {
    const [a, target] = numbers(p);
    return integer(from(a + 1, target).length);
  },
  "f1.addition.hops-between": (p) => {
    const [a, b] = numbers(p);
    return integer(from(a + 1, b).length);
  },

  "f1.place-value.digit-value": (p) => {
    const [numeral, digit] = [...p.matchAll(/\$([^$]+)\$/g)].map((m) => m[1].replace(/\D/g, ""));
    const place = numeral.length - 1 - numeral.indexOf(digit);
    return integer(Number(digit) * 10 ** place);
  },
  "f1.place-value.write": (p) => {
    const m = /(\d+) hundreds?, (\d+) tens? and (\d+) ones?/.exec(p)!;
    return integer(Number(`${m[1]}${m[2]}${m[3]}`));
  },
  "f1.place-value.tens-in": (p) => integer(numbers(p)[0] / 10),
  "f1.place-value.read-five": (p) => integer(parseInt(/\$(\d+)\$/.exec(p)![1], 5)),
  "f1.place-value.read-two": (p) => integer(parseInt(/\$(\d+)\$/.exec(p)![1], 2)),
  "f1.place-value.write-five": (p) => {
    const name = /Write ([a-z-]+) in base five/.exec(p)![1];
    return integer(Number(readWords(name).toString(5)));
  },

  "f1.subtraction.basic": (p) => {
    const [a, b] = operands(p, "-");
    return integer(a - b);
  },
  "f1.subtraction.borrow": (p) => {
    const [a, b] = operands(p, "-");
    return integer(a - b);
  },
  // The first person's count, less the second's.
  "f1.subtraction.how-many-more": (p) => {
    const [big, small] = plain(p);
    return integer(big - small);
  },

  "f1.multiplication.basic": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f1.multiplication.ten": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f1.multiplication.split": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f1.multiplication.two-digit": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f1.multiplication.area": (p) => {
    const [long, wide] = plain(p);
    return integer(long * wide);
  },

  "f1.division.remainder": (p) => {
    const [a, b] = numbers(p);
    return integer(a % b);
  },
  "f1.division.quotient": (p) => {
    const [a, b] = numbers(p);
    return integer(Math.floor(a / b));
  },
  "f1.division.exact": (p) => {
    const [a, b] = operands(p, "\\\\div");
    return integer(a / b);
  },
  "f1.division.dividend": (p) => {
    const [b, q, r] = numbers(p);
    return integer(b * q + r);
  },

  "f1.even-odd.half": (p) => integer(numbers(p)[0] / 2),
  "f1.even-odd.odd-k": (p) => integer((numbers(p)[0] - 1) / 2),
  "f1.even-odd.sum": (p) => parityOf(...operands(p, "\\+"), "sum"),
  "f1.even-odd.product": (p) => parityOf(...operands(p, "\\\\times"), "product"),

  // Foundations 1: logic. Formulas go through the parser and truth tables.
  "f1.connectives.and": (p) => truthValue(p),
  "f1.connectives.or": (p) => truthValue(p),
  "f1.statements.below-three": (p) => {
    const n = Number(grab(p, /less than \$(\d+)\$/)[0]);
    return integer(from(0, 10 * n).filter((x) => x < n).length);
  },
  "f1.statements.axiom": (p) => {
    const [word, claim] = grab(p, /The word ([A-Z]+) has ([a-z-]+) letters/);
    return { kind: "choice", options: [word.length === readWords(claim) ? "True" : "False"] };
  },
  "f1.counterexamples.choose-all": (p) => {
    const [bound, parity] = grab(p, /less than (\d+) is (odd|even)/);
    const fits = property(parity);
    return integer(typeset(p).filter((x) => x < Number(bound) && !fits(x)).length);
  },
  "f1.counterexamples.multiple-three": (p) => {
    const k = Number(grab(p, /every multiple of (\d+) is odd/)[0]);
    return integer(
      from(1, 100)
        .map((i) => i * k)
        .find((m) => m % 2 === 0)!,
    );
  },
  "f1.definitions.fours": condition,
  "f1.definitions.greater-than-one": condition,
  "f1.validity.syllogism": (p) => following(p, options("$P$", "$Q$", "$\\neg P$", "$P \\land Q$")),
  "f1.validity.affirm-or": counterworlds,

  // Foundations 2
  "f2.conditionals.truth-table": (p) => {
    const f = parseFormula(grab(p, /truth table for \$(.+?)\$ has/)[0]);
    return integer(rows(letters(f)).filter((v) => evaluate(f, v)).length);
  },
  "f2.deduction.validity-ponens": (p) =>
    following(p, options("$\\neg P$", "$P$", "$Q$", "$P \\land \\neg Q$")),
  "f2.deduction.validity-affirm": counterworlds,
  "f2.induction.sample": (p) => {
    const [size, k] = typeset(p);
    return integer((100 * k) / size);
  },
  "f2.distributive.split-ten": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f2.distributive.subtract": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f2.distributive.sum-times-sum": (p) => integer(operands(p, "\\\\times").reduce((a, b) => a * b)),
  "f2.distributive.factor-out": firstFormula,
  "f2.laws.reorder-sum": firstFormula,
  "f2.laws.reorder-product": firstFormula,
  "f2.laws.subtraction-sides": firstFormula,
  "f2.order.basic": firstFormula,
  "f2.order.brackets": firstFormula,
  "f2.order.mixed": firstFormula,
  "f2.order.left-right-sub": firstFormula,
  "f2.order.left-right-div": firstFormula,
  "f2.order.nested": firstFormula,
  "f2.powers.two-five": firstFormula,
  "f2.powers.zero-power": firstFormula,
  "f2.powers.order": firstFormula,
  // The exponent of the single power with the same value.
  "f2.powers.multiply-same-base": (p) => {
    const [b, m, n] = grab(p, /\$(\d+)\^\{?(\d+)\}? \\times \d+\^\{?(\d+)\}?\$/).map(Number);
    return integer(exponentOf(b, BigInt(b) ** BigInt(m) * BigInt(b) ** BigInt(n)));
  },
  "f2.powers.power-of-power": (p) => {
    const [b, m, n] = grab(p, /\$\((\d+)\^\{?(\d+)\}?\)\^\{?(\d+)\}?\$/).map(Number);
    return integer(exponentOf(b, (BigInt(b) ** BigInt(m)) ** BigInt(n)));
  },
  "f2.squares.square": firstFormula,
  "f2.squares.gap": firstFormula,
  "f2.squares.odd-sum": (p) => {
    const last = Number(grab(p, /\\cdots \+ (\d+)\$/)[0]);
    return integer(
      from(1, last)
        .filter((x) => x % 2 === 1)
        .reduce((a, b) => a + b, 0),
    );
  },
  "f2.zero-one.times-zero": firstFormula,
  "f2.zero-one.times-one": firstFormula,
  "f2.zero-one.zero-over": firstFormula,
  "f2.zero-one.over-one": firstFormula,

  // Foundations 3: every number fact by trying every candidate.
  "f3.factors.partner": (p) => {
    const [a, n] = typeset(p);
    return integer(divisors(n).find((k) => a * k === n)!);
  },
  "f3.factors.count-twelve": (p) => integer(divisors(typeset(p)[0]).length),
  "f3.factors.largest-proper": (p) => {
    const n = typeset(p)[0];
    return integer(Math.max(...divisors(n).filter((d) => d < n)));
  },
  "f3.factors.multiples-of-seven": (p) => {
    const [m, top] = grab(p, /multiples of \$(\d+)\$ are there from \$1\$ to \$(\d+)\$/).map(
      Number,
    );
    return integer(from(1, top).filter((x) => x % m === 0).length);
  },
  "f3.primes.ninety-one": (p) => integer(divisors(typeset(p)[0]).find((d) => d > 1)!),
  "f3.primes.below-thirty": (p) => integer(from(1, typeset(p)[0] - 1).filter(prime).length),
  "f3.primes.test-limit": (p) => {
    const n = typeset(p)[0];
    return integer(Math.max(...from(2, n).filter((d) => prime(d) && d * d <= n)));
  },
  "f3.divisibility.missing-digit": (p) => {
    const prefix = grab(p, /\$(\d+)\\square\$/)[0];
    const fits = from(0, 9).filter((d) => Number(`${prefix}${d}`) % 9 === 0);
    if (fits.length !== 1) throw new Error(`Not one digit fits: ${p}`);
    return integer(fits[0]);
  },
  "f3.divisibility.remainder-nine": (p) => integer(typeset(p)[0] % 9),
  "f3.factorisation.ninety-six": (p) => {
    const [n, m] = grab(p, /\$([\d{},]+) = 2\^a \\times (\d+)\$/).map(unbreak);
    return integer(exponentOf(2, BigInt(n / m)));
  },
  "f3.factorisation.thousand-and-one": (p) =>
    integer(divisors(typeset(p)[0]).find((d) => d > 1 && prime(d))!),
  "f3.factorisation.hundred-count": (p) =>
    integer(divisors(unbreak(grab(p, /How many factors does \$([\d{},]+)\$/)[0])).length),
  "f3.hcf.eighteen-twenty-four": (p) => {
    const [a, b] = grab(p, /\\mathrm\{hcf\}\((\d+), (\d+)\)/).map(Number);
    return integer(commonFactor(a, b));
  },
  "f3.hcf.neighbours": (p) => {
    const [a, b] = grab(p, /\\mathrm\{hcf\}\((\d+), (\d+)\)/).map(Number);
    return integer(commonFactor(a, b));
  },
  "f3.hcf.from-factorisations": (p) => {
    const [a, b] = grab(p, /\$a = (.+?)\$ and \$b = (.+?)\$/).map(product);
    return integer(commonFactor(a, b));
  },
  "f3.lcm.four-six": (p) => {
    const [a, b] = grab(p, /\\mathrm\{lcm\}\((\d+), (\d+)\)/).map(Number);
    return integer(commonMultiple(a, b));
  },
  "f3.lcm.product-rule": (p) => {
    const [a, b] = grab(p, /\\mathrm\{lcm\}\((\d+), (\d+)\)/).map(Number);
    return integer(commonMultiple(a, b));
  },
  "f3.lcm.from-factorisations": (p) => {
    const [a, b] = grab(p, /\$a = (.+?)\$ and \$b = (.+?)\$/).map(product);
    return integer(commonMultiple(a, b));
  },
  "f3.euclid.first-step": (p) => {
    const [a, b] = typeset(p);
    return integer(a % b);
  },
  "f3.euclid.eighty-four": (p) => {
    const [a, b] = grab(p, /\\mathrm\{hcf\}\((\d+), (\d+)\)/).map(Number);
    return integer(commonFactor(a, b));
  },
  "f3.correlation.bells": (p) => {
    const [a, b] = typeset(p);
    return integer(commonMultiple(a, b));
  },
  // The first whole number whose remainder the claim leaves out.
  "f3.false-dilemma.threes": (p) => {
    const parts = grab(p, /is (.+?) or (.+?)\."/);
    const k = Number(grab(p, /multiple of \$(\d+)\$/)[0]);
    const allowed = parts.map((t) => {
      const more = /^([a-z-]+) more than/.exec(t);
      return more ? readWords(more[1]) : 0;
    });
    return integer(from(0, 100).find((n) => !allowed.includes(n % k))!);
  },
  "f3.slippery-slope.two-links": (p) => {
    const [start, a, b, c, d] = typeset(p);
    return integer((((start * a) / b) * c) / d);
  },
  "f3.slippery-slope.thirds": (p) => {
    const [start, a, b] = typeset(p);
    const links = readWords(grab(p, /each of ([a-z-]+) links/)[0]);
    let n = start;
    for (let i = 0; i < links; i++) n = (n * a) / b;
    return integer(n);
  },

  // Foundations 4: every integer fact worked out from the formula as written,
  // or by walking the number line one step at a time.
  "f4.negatives.opposite": (p) => integer(-signedArith(grab(p, /opposite of \$(.+?)\$/)[0])),
  "f4.negatives.nested": firstSigned,
  "f4.negatives.below-zero": firstSigned,
  "f4.negatives.falls": (p) => {
    const [t, f] = signedNumbers(p);
    let now = t;
    for (let k = 0; k < f; k++) now--;
    return integer(now);
  },
  "f4.number-line.left-of": (p) => {
    const [dir, n] = grab(p, /one step to the (left|right) of \$(-?\d+)\$/);
    return integer(Number(n) + (dir === "left" ? -1 : 1));
  },
  "f4.number-line.least": (p) =>
    integer(signedNumbers(p).reduce((least, x) => (x < least ? x : least))),
  "f4.number-line.steps": (p) => {
    const [a, b] = signedNumbers(p);
    let steps = 0;
    for (let x = a; x < b; x++) steps++;
    return integer(steps);
  },
  "f4.number-line.between": (p) => {
    const [a, b] = signedNumbers(p);
    let count = 0;
    for (let x = a + 1; x < b; x++) count++;
    return integer(count);
  },
  "f4.adding.sum": firstSigned,
  "f4.adding.two-negatives": firstSigned,
  "f4.adding.mixed": firstSigned,
  "f4.adding.subtract-negative": firstSigned,
  "f4.adding.rise": (p) => {
    const [dawn, noon] = signedNumbers(p);
    return integer(noon - dawn);
  },
  "f4.multiplying.pos-neg": firstSigned,
  "f4.multiplying.neg-neg": firstSigned,
  "f4.multiplying.sign": (p) => {
    const v = signedArith(grab(p, /^Is \$(.+?)\$ positive/)[0]);
    return { kind: "choice", options: [v > 0 ? "Positive" : v < 0 ? "Negative" : "Zero"] };
  },
  "f4.multiplying.divide": firstSigned,
  "f4.multiplying.power": firstSigned,
  "f4.absolute-value.of": firstSigned,
  "f4.absolute-value.distance": (p) => {
    const [a, b] = signedNumbers(p);
    return integer(Math.max(a, b) - Math.min(a, b));
  },
  "f4.absolute-value.difference": firstSigned,
  "f4.absolute-value.product": firstSigned,

  // Foundations 4, reading and reconstruction.
  "f4.ambiguity.spoken": (p) => {
    const [a, b, c, first] = grab(
      p,
      /"(\S+) plus (\S+) times (\S+)" can be read with the (\w+) done first/,
    );
    const [x, y, z] = [a, b, c].map(readWords);
    return integer(first === "adding" ? (x + y) * z : x + y * z);
  },
  "f4.ambiguity.minus": (p) => integer(signedArith(grab(p, /can be read as \$(.+?)\$/)[0])),
  "f4.use-mention.base-names": (p) => {
    const [word, numeral] = grab(p, /In base (\w+), which number does the numeral "(\d+)" name/);
    const base = readWords(word);
    let value = 0;
    for (const digit of numeral) value = value * base + Number(digit);
    return integer(value);
  },
  "f4.use-mention.letters": (p) => {
    const [word] = grab(p, /The word "([a-z-]+)"/);
    return integer([...word].filter((ch) => ch >= "a" && ch <= "z").length);
  },
  "f4.argument-mapping.reasons": (p) => {
    const numbers = (text: string) => [...text.matchAll(/\$(\d+)\$/g)].map((m) => Number(m[1]));
    const [body, falseText] = grab(p, /premises\. (.+)\. If (.+?) turns? out false/);
    const reasons = body.split("; ").map(numbers);
    const falsified = numbers(falseText);
    return integer(reasons.filter((r) => !r.some((x) => falsified.includes(x))).length);
  },
  "f4.evidence.sources": (p) => {
    const [witnesses] = grab(p, /the other \$(\d+)\$ each quote/);
    const agencies = (p.match(/copy (one news agency|another agency)/g) ?? []).length;
    return integer(agencies + Number(witnesses));
  },
  "f4.evidence.compare": (p) => {
    const [, treated, , untreated] = typeset(p);
    return integer(treated - untreated);
  },
  "f5.fractions.sharing": (p) => {
    const [things, people] = numbers(p);
    return fractionAnswer(ratio(things, people));
  },
  "f5.fractions.improper": (p) => {
    const [whole, top, bottom] = grab(p, /\$(\d+)\\frac\{(\d+)\}\{(\d+)\}\$/).map(Number);
    return fractionAnswer(plus([whole, 1], [top, bottom]));
  },
  "f5.fractions.of-amount": (p) => {
    const [part] = fractionsIn(p);
    const [amount] = numbers(p);
    return fractionAnswer(times(part, [amount, 1]));
  },
  "f5.equivalent.missing": (p) => {
    const [known] = fractionsIn(p);
    const [bottom] = grab(p, /\\frac\{x\}\{(\d+)\}/).map(Number);
    return fractionAnswer(times(known, [bottom, 1]));
  },
  "f5.equivalent.lowest": (p) => {
    const [[n, d]] = fractionsIn(p);
    return fractionAnswer(ratio(n, d));
  },
  "f5.comparing.larger": (p) => {
    const [f, g] = twoFractions(p);
    return fractionAnswer(ratio(...(minus(f, g)[0] > 0 ? f : g)));
  },
  "f5.comparing.lcd": (p) => {
    const [[, b], [, d]] = twoFractions(p);
    let l = b;
    while (l % d !== 0) l += b;
    return integer(l);
  },
  "f5.adding-fractions.sum": (p) => fractionAnswer(plus(...twoFractions(p))),
  "f5.adding-fractions.difference": (p) => fractionAnswer(minus(...twoFractions(p))),
  "f5.multiplying-fractions.product": (p) => fractionAnswer(times(...twoFractions(p))),
  "f5.multiplying-fractions.quotient": (p) => fractionAnswer(over(...twoFractions(p))),
  "f5.multiplying-fractions.pieces": (p) => {
    const [piece] = fractionsIn(p);
    const [length] = numbers(p);
    return fractionAnswer(over([length, 1], piece));
  },
  "f5.rationals.sum-signed": (p) => {
    const [a, b, op, c, d] = grab(
      p,
      /\$-\\frac\{(\d+)\}\{(\d+)\} ([+-]) \\frac\{(\d+)\}\{(\d+)\}\$/,
    );
    const first: Ratio = [-Number(a), Number(b)];
    const second: Ratio = [Number(c), Number(d)];
    return fractionAnswer(op === "+" ? plus(first, second) : minus(first, second));
  },
  "f5.rationals.midpoint": (p) => fractionAnswer(times(plus(...twoFractions(p)), [1, 2])),
  "f5.decimals.to-decimal": (p) => {
    const [[n, d]] = fractionsIn(p);
    return decimalAnswer([n, d]);
  },
  "f5.decimals.to-fraction": (p) => {
    const [n, d] = decimalParts(grab(p, /Write \$(\d+\.\d+)\$/)[0]);
    return fractionAnswer(ratio(n, d));
  },
  "f5.decimals.shift": (p) => {
    const [x, op, f] = grab(p, /\$(\d+\.\d+) \\(times|div) (\d+)\$/);
    const [n, d] = decimalParts(x);
    return decimalAnswer(op === "times" ? [n * Number(f), d] : [n, d * Number(f)]);
  },
  // The kth digit after the point of a/b is the last digit of the whole part of a × 10^k / b.
  "f5.repeating.digit": (p) => {
    const [word] = grab(p, /What is the (\w+) digit after the point/);
    const k = ["first", "second", "third", "fourth", "fifth", "sixth"].indexOf(word) + 1;
    const [[a, b]] = fractionsIn(p);
    return integer(Math.floor((a * 10 ** k) / b) % 10);
  },
  "f5.repeating.to-fraction": (p) => {
    const [block] = grab(p, /0\.\\overline\{(\d+)\}/);
    return fractionAnswer(ratio(Number(block), 10 ** block.length - 1));
  },
  "f5.percentages.of": (p) => {
    const [percent, amount] = grab(p, /\$(\d+)\\%\$ of \$(\d+)\$/).map(Number);
    return fractionAnswer(times([percent, 100], [amount, 1]));
  },
  "f5.percentages.change": (p) => {
    const [from, to] = plain(p);
    return fractionAnswer(ratio(Math.abs(to - from) * 100, from));
  },
  "f5.ratio.share": (p) => {
    const [total, a, b, which] = grab(
      p,
      /₹(\d+) is shared in the ratio \$(\d+) : (\d+)\$\. How many rupees is the (larger|smaller) share/,
    );
    const [x, y] = [Number(a), Number(b)];
    const part = which === "larger" ? Math.max(x, y) : Math.min(x, y);
    return fractionAnswer(ratio(Number(total) * part, x + y));
  },
  "f5.ratio.missing": (p) => {
    const [a, b, c] = grab(p, /\$(\d+) : (\d+) = (\d+) : x\$/).map(Number);
    return fractionAnswer(ratio(c * b, a));
  },
  // Try whole numbers in turn: the largest that satisfies the inequality.
  "f6.inequalities.largest": (p) => {
    const [a, b, sign, c] = grab(p, /\$(\d+)x \+ (\d+) (<|\\le) (\d+)\$/);
    const holds = (x: number) =>
      sign === "<" ? Number(a) * x + Number(b) < Number(c) : Number(a) * x + Number(b) <= Number(c);
    let x = 0;
    while (holds(x + 1)) x++;
    return integer(x);
  },
  // Try integers upwards from far below: the first that satisfies the inequality.
  "f6.inequalities.smallest": (p) => {
    const [c, a, sign, b] = grab(p, /\$(\d+) - (\d+)x (<|\\le) (\d+)\$/).map((t) =>
      t === "<" || t === "\\le" ? t : Number(t),
    ) as [number, number, string, number];
    const holds = (x: number) => (sign === "<" ? c - a * x < b : c - a * x <= b);
    let x = -1000;
    while (!holds(x)) x++;
    return integer(x);
  },
  // Rounding by digits: keep k of them after the point, and add one to the last if the next is 5 or more.
  "f6.rounding.places": (p) => {
    const [x, word] = grab(p, /Round \$(\d+\.\d+)\$ to (one|two) decimal places?\./);
    const k = word === "one" ? 1 : 2;
    const [whole, part] = x.split(".");
    let kept = Number(whole + part.slice(0, k));
    if (Number(part[k]) >= 5) kept += 1;
    return decimalAnswer(ratio(kept, 10 ** k));
  },
  "f6.rounding.sig": (p) => {
    const [x, word] = grab(p, /Round \$0\.(\d+)\$ to (one|two|three) significant figures?\./);
    const s = ["one", "two", "three"].indexOf(word) + 1;
    const lead = x.search(/[1-9]/);
    let kept = Number(x.slice(lead, lead + s));
    if (Number(x[lead + s] ?? "0") >= 5) kept += 1;
    return decimalAnswer(ratio(kept, 10 ** (lead + s)));
  },
  // Count where the first figure sits relative to the ones place.
  "f6.magnitude.exponent": (p) => {
    const [text] = grab(p, /notation, \$([\d{},.]+)\$ is/);
    const plainText = text.replace(/\{,\}/g, "");
    if (plainText.startsWith("0.")) {
      const after = plainText.slice(2);
      return integer(-(after.search(/[1-9]/) + 1));
    }
    return integer(plainText.split(".")[0].length - 1);
  },
  "f6.magnitude.ordinary": (p) => {
    const [a, n] = grab(p, /Write \$(\d(?:\.\d+)?) \\times 10\^\{(-\d+)\}\$/);
    const [top, bottom] = decimalParts(a);
    return decimalAnswer(ratio(top, bottom * 10 ** -Number(n)));
  },
  "f6.irrational.between": (p) => {
    const [n, which] = grab(p, /\\sqrt\{(\d+)\}\$ lies between .+ the (smaller|larger) of them/);
    let k = 0;
    while ((k + 1) ** 2 <= Number(n)) k++;
    return integer(which === "smaller" ? k : k + 1);
  },
  "f6.irrational.square": (p) => {
    const [x] = grab(p, /Work out \$(\d+\.\d+)\^2\$/);
    const r = decimalParts(x);
    return decimalAnswer(times(r, r));
  },

  // Foundations 7
  "f7.truth-tables.main": (p) => {
    const f = parseFormula(grab(p, /main connective of \$(.+)\$\?/)[0]);
    const symbol: Record<string, string> = {
      not: "$\\neg$",
      and: "$\\land$",
      or: "$\\lor$",
      implies: "$\\to$",
    };
    return { kind: "choice", options: [symbol[f.kind]] };
  },
  "f7.truth-tables.rows": (p) =>
    integer(2 ** letters(parseFormula(grab(p, /truth table of \$(.+)\$ have\?/)[0])).length),
  // The row, counted from 1, of the table over the named letters that matches every value given.
  "f7.truth-tables.row-number": (p) => {
    const [named, values] = grab(p, /standard order for (.+?), which row makes (.+)\?/);
    const names = [...named.matchAll(/\$([A-Z])\$/g)].map((m) => m[1]);
    const given = Object.fromEntries(
      [...values.matchAll(/\$([A-Z])\$ (true|false)/g)].map((m) => [m[1], m[2] === "true"]),
    );
    return integer(rows(names).findIndex((v) => names.every((n) => v[n] === given[n])) + 1);
  },
  "f7.conditional.false-rows": rowsWith,
  "f7.conditional.numbers": (p) => {
    const [n, a, b] = grab(
      p,
      /from \$1\$ to \$(\d+)\$ is "if \$n\$ is a multiple of \$(\d+)\$, then \$n\$ is a multiple of \$(\d+)\$" false/,
    ).map(Number);
    return integer(from(1, n).filter((x) => x % a === 0 && x % b !== 0).length);
  },
  "f7.biconditional.numbers": (p) => {
    const [n, a, b] = grab(
      p,
      /from \$1\$ to \$(\d+)\$ is "\$n\$ is a multiple of \$(\d+)\$ if and only if \$n\$ is a multiple of \$(\d+)\$" false/,
    ).map(Number);
    return integer(from(1, n).filter((x) => (x % a === 0) !== (x % b === 0)).length);
  },
  "f7.biconditional.true-rows": rowsWith,
  "f7.tautologies.kind": (p) => {
    const f = parseFormula(grab(p, /Is \$(.+)\$ a tautology/)[0]);
    const kind = isTautology(f)
      ? "A tautology"
      : isContradiction(f)
        ? "A contradiction"
        : "Contingent";
    return { kind: "choice", options: [kind] };
  },
  "f7.tautologies.count": (p) => integer(listed(p).filter(isTautology).length),
  "f7.table-test.verdict": (p) => {
    const [a, b, c] = argumentIn(p);
    return {
      kind: "choice",
      options: [
        entails([a, b], c).valid
          ? "Valid: no row has true premises and a false conclusion"
          : "Invalid: some row has true premises and a false conclusion",
      ],
    };
  },
  "f7.table-test.counter-rows": (p) => {
    const [a, b, c] = argumentIn(p);
    const counter = rows(letters(a, b, c)).filter(
      (v) => evaluate(a, v) && evaluate(b, v) && !evaluate(c, v),
    );
    return integer(counter.length);
  },
  "f7.equivalence.differ": (p) => {
    const [a, b] = grab(p, /do \$(.+?)\$ and \$(.+?)\$ differ\?/).map(parseFormula);
    return integer(rows(letters(a, b)).filter((v) => evaluate(a, v) !== evaluate(b, v)).length);
  },
  "f7.equivalence.count": equivalentCount,
  "f7.negation.range": (p) => {
    const [top, a, left, right, b] = grab(
      p,
      /from \$0\$ to \$(\d+)\$ make the negation of "\$(\d+) (<|\\le) x (<|\\le) (\d+)\$" true/,
    );
    const below = (x: number, y: number, op: string) => (op === "<" ? x < y : x <= y);
    const holds = (x: number) => below(Number(a), x, left) && below(x, Number(b), right);
    return integer(from(0, Number(top)).filter((x) => !holds(x)).length);
  },
  "f7.negation.count": equivalentCount,
  "f7.short-table.verdict": (p) => {
    const [list, conclusion] = grab(p, /premises (.+) and conclusion \$(.+?)\$\. What/);
    const premises = [...list.matchAll(/\$(.+?)\$/g)].map((m) => parseFormula(m[1]));
    return picked(
      entails(premises, parseFormula(conclusion)).valid
        ? "A clash in every case: the argument is valid"
        : "A row with no clash: the argument is invalid",
    );
  },
  "f7.short-table.forced": (p) => {
    const f = parseFormula(grab(p, /letters of \$(.+)\$ have/)[0]);
    const names = letters(f);
    const falsified = rows(names).filter((v) => !evaluate(f, v));
    return integer(names.filter((n) => falsified.every((v) => v[n] === falsified[0][n])).length);
  },
  "f7.contrapositive.which-form": (p) => {
    const [base, shown] = grab(p, /conditional \$(.+?)\$, what is \$(.+?)\$\?/).map(parseFormula);
    if (base.kind !== "implies") throw new Error(`Not a conditional: ${p}`);
    const { left: a, right: b } = base;
    const same = (f: Formula, g: Formula) =>
      printFormula(stripDoubles(f), "ascii") === printFormula(stripDoubles(g), "ascii");
    const forms: Array<[string, Formula]> = [
      ["Its contrapositive", implies(not(b), not(a))],
      ["Its converse", implies(b, a)],
      ["Its inverse", implies(not(a), not(b))],
    ];
    const hit = forms.find(([, f]) => same(f, shown));
    if (hit) return picked(hit[0]);
    if (shown.kind !== "implies" && equivalent(shown, not(base))) return picked("Its negation");
    throw new Error(`No form matches: ${p}`);
  },
  "f7.contrapositive.numbers": (p) => {
    const [n, form, a, b] = grab(
      p,
      /from \$1\$ to \$(\d+)\$ is the (\w+)(?: of)? "if \$n\$ is a multiple of \$(\d+)\$, then \$n\$ is a multiple of \$(\d+)\$" false/,
    );
    const A = (k: number) => k % Number(a) === 0;
    const B = (k: number) => k % Number(b) === 0;
    const arrow = (x: boolean, y: boolean) => !x || y;
    const holds: Record<string, (k: number) => boolean> = {
      conditional: (k) => arrow(A(k), B(k)),
      converse: (k) => arrow(B(k), A(k)),
      inverse: (k) => arrow(!A(k), !B(k)),
      contrapositive: (k) => arrow(!B(k), !A(k)),
    };
    return integer(from(1, Number(n)).filter((k) => !holds[form](k)).length);
  },
  "f7.necessary-sufficient.multiples": conditionKind,
  "f7.necessary-sufficient.bounds": conditionKind,
  "f7.predicates.truth-set-count": (p) => {
    const [n, text] = grab(
      p,
      /from \$1\$ to \$(\d+)\$, how many values are in the truth set of "(.+)"\?/,
    );
    const conditional = /^if (.+), then (.+)$/.exec(text);
    let holds: (x: number) => boolean;
    if (conditional) {
      const [a, b] = [predicateOn(conditional[1]), predicateOn(conditional[2])];
      holds = (x) => !a(x) || b(x);
    } else if (text.includes(" and ")) {
      const [a, b] = text.split(" and ").map(predicateOn);
      holds = (x) => a(x) && b(x);
    } else {
      const [a, b] = text.split(" or ").map(predicateOn);
      holds = (x) => a(x) || b(x);
    }
    return integer(from(1, Number(n)).filter(holds).length);
  },
  "f7.predicates.inequality": (p) => {
    const [lo, hi, a, sign, b, op, c] = grab(
      p,
      /from \$(-?\d+)\$ to \$(-?\d+)\$, how many values are in the truth set of \$(-?\d*)x ([+-]) (\d+) (>|<|\\ge|\\le) (-?\d+)\$\?/,
    );
    const k = a === "" ? 1 : a === "-" ? -1 : Number(a);
    const lhs = (x: number) => k * x + (sign === "+" ? 1 : -1) * Number(b);
    return integer(
      from(Number(lo), Number(hi)).filter((x) => compare(op, lhs(x), Number(c))).length,
    );
  },
  "f7.quantifiers.verdict": (p) => {
    const [q, body] = grab(p, /is \$\\(forall|exists) x \\, \((.+)\)\$ true\?/);
    const holds = comparisonOn(body);
    const xs = domainOf(p);
    if (q === "forall")
      return picked(
        xs.every(holds)
          ? "True: no counterexample in the domain"
          : "False: there is a counterexample",
      );
    return picked(xs.some(holds) ? "True: there is a witness" : "False: there is no witness");
  },
  "f7.quantifiers.counterexamples": (p) => {
    const holds = comparisonOn(
      grab(p, /counterexamples are there to \$\\forall x \\, \((.+)\)\$\?/)[0],
    );
    return integer(domainOf(p).filter((x) => !holds(x)).length);
  },
  "f7.nested.verdict": (p) => {
    const [n, first, second] = grab(
      p,
      /from \$1\$ to \$(\d+)\$, is \$(.+?)\$ true\? And with the quantifiers the other way round, \$(.+?)\$\?/,
    );
    const V = from(1, Number(n));
    const [a, b] = [decideTwo(first, V), decideTwo(second, V)];
    const words = [
      ["True, and so is the other order", "True, but the other order is false"],
      ["False, but the other order is true", "False, and so is the other order"],
    ];
    return picked(words[a ? 0 : 1][b ? 0 : 1]);
  },
  "f7.nested.count": (p) => {
    const [n, body] = grab(
      p,
      /from \$1\$ to \$(\d+)\$, for how many values of \$x\$ is \$\\exists y \\, \((.+)\)\$ true\?/,
    );
    const r = relationOn(body);
    const V = from(1, Number(n));
    return integer(V.filter((x) => V.some((y) => r(x, y))).length);
  },
  "f7.negating-quantifiers.check": (p) => {
    const [n, shown, original] = grab(
      p,
      /from \$1\$ to \$(\d+)\$, is \$(.+?)\$ the negation of \$(.+?)\$\?/,
    );
    const [s, o] = [twoQuantifiers(shown), twoQuantifiers(original)];
    if (s.q1 === o.q1 || s.q2 === o.q2) return picked("It is not: a quantifier was not swapped");
    const [rs, ro] = [relationOn(s.body), relationOn(o.body)];
    const wide = from(1, 30);
    const negated = wide.every((x) => wide.every((y) => rs(x, y) === !ro(x, y)));
    if (!negated) return picked("It is not: the predicate was not negated");
    return picked(
      decideTwo(shown, from(1, Number(n)))
        ? "It is the negation, and it is true"
        : "It is the negation, and it is false",
    );
  },
  "f7.negating-quantifiers.count": (p) => {
    const [n, body] = grab(
      p,
      /from \$1\$ to \$(\d+)\$, how many values of \$x\$ are witnesses to the negation of \$\\forall x \\, \\exists y \\, \((.+)\)\$\?/,
    );
    const r = relationOn(body);
    const V = from(1, Number(n));
    return integer(V.filter((x) => !V.some((y) => r(x, y))).length);
  },
  "f8.direct-proof.combination": (p) => {
    const [b, c, r, op, s] = grab(
      p,
      /\$b = (\d+)a\$ and \$c = (\d+)a\$.*\$(\d+)b ([+-]) (\d+)c = ka\$/,
    ).map((x) => (x === "+" || x === "-" ? x : Number(x))) as [
      number,
      number,
      number,
      string,
      number,
    ];
    // Try a = 1 and a = 2: k is the same for both, which is the point.
    const k = (a: number) => (r * b * a + (op === "+" ? 1 : -1) * s * c * a) / a;
    if (k(1) !== k(2)) throw new Error(`k depends on a in: ${p}`);
    return integer(k(1));
  },
  "f8.direct-proof.parity": (p) => {
    const [mp, np, list] = grab(
      p,
      /\$m\$ is (odd|even) and \$n\$ is (odd|even)\. How many of (.+) are always even\?/,
    );
    const exprs = [...list.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
    const ms = from(0, 6).filter((x) => (x % 2 === 1) === (mp === "odd"));
    const ns = from(0, 6).filter((x) => (x % 2 === 1) === (np === "odd"));
    const always = exprs.filter((e) =>
      ms.every((m) => ns.every((n) => evalIn(e, { m, n }) % 2 === 0)),
    );
    return integer(always.length);
  },
  "f8.contrapositive-proof.bound": (p) => {
    const [x, y] = grab(p, /then \$a \\geq (\d+)\$ or \$b \\geq (\d+)\$/).map(Number);
    return integer(smallestTrue((a, b, n) => a + b >= n, x, y));
  },
  "f8.contrapositive-proof.product-bound": (p) => {
    const [x, y] = grab(p, /then \$a \\geq (\d+)\$ or \$b \\geq (\d+)\$/).map(Number);
    return integer(smallestTrue((a, b, n) => a * b >= n, x, y));
  },
  "f8.contradiction.clash": (p) => {
    const [A, B, C] = grab(p, /satisfy \$(\d+)x \+ (\d+)y = (\d+)\$/).map(Number);
    const holds = [2, 3, 5, 7].filter((d) => A % d === 0 && B % d === 0 && C % d !== 0);
    if (holds.length !== 1) throw new Error(`Not one clash in: ${p}`);
    const d = holds[0];
    return picked(
      d === 2
        ? "The left side is even and the right side is odd"
        : `The left side is a multiple of $${d}$ and the right side is not`,
    );
  },
  "f8.contradiction.first-step": (p) => {
    const [method] = grab(
      p,
      /^What does (a direct proof|a proof by contradiction|a proof by contrapositive) of/,
    );
    if (method === "a direct proof") return picked("That the if part holds");
    if (method === "a proof by contrapositive") return picked("That the then part fails");
    return picked("That the if part holds and the then part fails");
  },
  "f8.cases.parity": (p) => {
    const [e] = grab(p, /number \$n\$, is \$(.+?)\$ even, odd/);
    const values = from(0, 40).map((n) => evalIn(e, { n }));
    const odd = values.filter((v) => v % 2 === 1).length;
    if (values.every((v) => v % 4 === 0)) throw new Error(`Two right options in: ${p}`);
    if (odd === 0) return picked("Even for every $n$");
    if (odd === values.length) return picked("Odd for every $n$");
    return picked("Even for some $n$ and odd for others");
  },
  "f8.cases.remainders": (p) => {
    const [m, , e] = grab(
      p,
      /division by \$(\d+)\$\. In how many of the \$(\d+)\$ cases is \$(.+?)\$ a multiple/,
    );
    const d = Number(m);
    // Each case is checked on several numbers in it, so the answer cannot rest on one.
    const cases = from(0, d - 1).filter((r) =>
      from(0, 4).every((q) => evalIn(e, { n: d * q + r }) % d === 0),
    );
    return integer(cases.length);
  },
  "f8.disproof.smallest": (p) => {
    const [e] = grab(p, /number \$n\$, \$(.+?)\$ is prime/);
    const prime = (v: number) =>
      v > 1 && from(2, Math.floor(Math.sqrt(v))).every((k) => v % k !== 0);
    let n = 0;
    while (prime(evalIn(e, { n }))) n++;
    return integer(n);
  },
  "f8.disproof.refute": (p) => {
    const [claim] = grab(p, /the claim "(.+)"\?$/);
    return /^(every|for every|each|all)\b/.test(claim)
      ? picked("A single counterexample, checked")
      : picked("A proof that every case fails");
  },
  "f8.existence.witness": (p) => {
    const [a, r, b] = grab(
      p,
      /multiple of \$(\d+)\$ and leaves remainder \$(\d+)\$ when divided by \$(\d+)\$/,
    ).map(Number);
    return integer(from(1, 1000).find((n) => n % a === 0 && n % b === r)!);
  },
  "f8.existence.count": (p) => {
    const [left, right] = grab(p, /satisfy \$(.+?) = (.+?)\$\?/);
    const found = from(-300, 300).filter((x) => evalIn(left, { x }) === evalIn(right, { x }));
    return picked(
      found.length === 0
        ? "None"
        : found.length === 1
          ? "Exactly one"
          : found.length === 2
            ? "Exactly two"
            : "Infinitely many",
    );
  },
  "f8.constructive.least": (p) => {
    const m = Number(grab(p, /sure (?:of|that) \$(\d+)\$/)[0]);
    const k = /birth month/.test(p)
      ? 12
      : Number(
          grab(p, /(?:in \$(\d+)\$ colours|division by \$(\d+)\$)/).find((x) => x !== undefined),
        );
    // The fewest that cannot be spread over k boxes with fewer than m in each.
    return integer(from(1, 1000).find((n) => Math.ceil(n / k) >= m)!);
  },
  "f8.constructive.fullest": (p) => {
    const n = Number(grab(p, /\$(\d+)\$ (?:letters|books|pupils)/)[0]);
    const k = /birth month/.test(p)
      ? 12
      : Number(grab(p, /into \$(\d+)\$|on \$(\d+)\$/).find((x) => x !== undefined));
    // The most that an even spread still guarantees: deal them out one at a time.
    const boxes = Array<number>(k).fill(0);
    for (let i = 0; i < n; i++) boxes[i % k]++;
    return integer(Math.max(...boxes));
  },
  "f8.induction.reach": (p) => {
    const [b, s, top] = grab(
      p,
      /^\$P\((\d+)\)\$ is true.*\$P\(k \+ (\d+)\)\$.*from \$0\$ to \$(\d+)\$/,
    ).map(Number);
    const reached = new Set<number>();
    for (let n = b; n <= top; n += s) reached.add(n);
    return integer(reached.size);
  },
  "f8.induction.start": (p) => {
    const [left, right] = grab(p, /for which \$(.+?) > (.+?)\$ holds/);
    const fails = from(0, 60).filter((n) => !(evalIn(left, { n }) > evalIn(right, { n })));
    return integer(fails.length ? Math.max(...fails) + 1 : 0);
  },
  "f8.recursive.value": (p) => {
    const [a0, mult, sign, add, k] = grab(
      p,
      /\$a_0 = (\d+)\$ and \$a_\{n \+ 1\} = (\d+)a_n(?: ([+-]) (\d+))?\$\. What is \$a_(\d+)\$/,
    );
    const q = add === undefined ? 0 : (sign === "-" ? -1 : 1) * Number(add);
    let a = Number(a0);
    for (let i = 0; i < Number(k); i++) a = Number(mult) * a + q;
    return integer(a);
  },
  "f8.recursive.fibonacci-like": (p) => {
    const [a1, a2, c, k] = grab(
      p,
      /\$a_1 = (\d+)\$, \$a_2 = (\d+)\$ and \$a_\{n \+ 2\} = a_\{n \+ 1\} \+ (\d*)a_n\$\. What is \$a_(\d+)\$/,
    );
    const seq = [Number(a1), Number(a2)];
    while (seq.length < Number(k)) seq.push(seq.at(-1)! + Number(c || 1) * seq.at(-2)!);
    return integer(seq[Number(k) - 1]);
  },
  "f8.strong-induction.factors": (p) => {
    let n = Number(grab(p, /does \$(\d+)\$ have/)[0]);
    let count = 0;
    for (let d = 2; n > 1; d++)
      while (n % d === 0) {
        n /= d;
        count++;
      }
    return integer(count);
  },
  "f8.strong-induction.coins": (p) => {
    const [a, b] = numbers(p);
    // Mark every amount up to a × b that some number of each coin pays exactly.
    const top = a * b;
    const paid = from(0, top).map((n) =>
      from(0, Math.floor(n / b)).some((j) => (n - j * b) % a === 0),
    );
    return integer(paid.lastIndexOf(false));
  },
  "f8.well-ordering.least": (p) => {
    const [set] = grab(p, /the set of (.+)\?$/);
    const test = membership(set);
    return integer(from(0, 100000).find(test)!);
  },
  "f8.well-ordering.has-least": (p) => {
    const [set] = grab(p, /^Does the set of (.+) have a least member\?$/);
    const interval = /fractions/.exec(set);
    if (interval) {
      const greater = /greater than \$(\d+)\$/.exec(set) ?? /\$(\d+) < x < (\d+)\$/.exec(set);
      const below = /^positive fractions less than \$(\d+)\$$/.exec(set);
      const [lo, hi] = below
        ? [0, Number(below[1])]
        : [Number(greater![1]), greater![2] ? Number(greater![2]) : Infinity];
      if (!(lo < hi)) return picked("No, it is empty");
      // The members are every fraction strictly between lo and hi: above lo, never at it.
      return picked("No, it has a lower bound but no least member");
    }
    const whole = /^(?:whole numbers|multiples|primes)/.test(set);
    const test = membership(set);
    const window = whole ? from(0, 20000) : from(-20000, 20000);
    const members = window.filter(test);
    if (members.length === 0) return picked("No, it is empty");
    // Members still turning up at the very bottom of the window go down without end.
    if (!whole && members[0] < window[0] + 100) return picked("No, it has no lower bound");
    return picked("Yes, it has a least member");
  },
  "f8.induction-errors.reach": (p) => {
    const [b1, b2, s, lo, hi] = grab(
      p,
      /^\$P\((\d+)\)\$(?: and \$P\((\d+)\)\$)? (?:is|are) true, and \$P\(k\)\$ implies \$P\(k \+ 1\)\$ for every \$k \\geq (\d+)\$\. For how many whole numbers \$n\$ from \$(\d+)\$ to \$(\d+)\$/,
    );
    const reached = new Set([b1, b2].filter((b) => b !== undefined).map(Number));
    for (let n = 0; n <= Number(hi); n++) if (reached.has(n) && n >= Number(s)) reached.add(n + 1);
    return integer(from(Number(lo), Number(hi)).filter((n) => reached.has(n)).length);
  },
  "f8.induction-errors.kind": (p) => {
    const lucky =
      /that \$(.+?)\$ is prime for every whole number \$n\$ checks \$n = 0\$ to \$n = (\d+)\$, finds every value prime/.exec(
        p,
      );
    if (lucky) {
      const prime = (v: number) =>
        v > 1 && from(2, Math.floor(Math.sqrt(v))).every((d) => v % d !== 0);
      const at = (n: number) => evalIn(lucky[1], { n });
      if (!from(0, Number(lucky[2])).every((n) => prime(at(n))))
        throw new Error(`Not prime as checked: ${p}`);
      if (from(0, 200).every((n) => prime(at(n)))) throw new Error(`Never fails: ${p}`);
      return picked("It checks a pattern and proves no step");
    }
    if (/supposes the formula for every \$n\$|works backwards to \$0 = 0\$/.test(p))
      return picked("The step supposes what it should prove");
    if (/leaves out the last and then the first/.test(p))
      return picked("The step fails at its first link");
    const multiple = /that \$(\d+)n \+ (\d+)\$ is a multiple of \$(\d+)\$/.exec(p);
    const odd = /that \$n\^2 \+ n \+ (\d+)\$ is odd/.exec(p);
    const baseFails = multiple
      ? Number(multiple[2]) % Number(multiple[3]) !== 0
      : odd
        ? evalIn(`0^2 + 0 + ${odd[1]}`, {}) % 2 === 0
        : false;
    if (!baseFails) throw new Error(`No flaw found in: ${p}`);
    return picked("The base case is missing or false");
  },
  "f8.categorical.form": (p) => {
    const [said] = grab(p, /^Which form is "(.+)" in standard form\?$/);
    return picked(FORM_TEXT[formOf(said)]);
  },
  "f8.categorical.distribution": (p) => {
    const [said] = grab(p, /^Which terms does "(.+)" distribute\?$/);
    const f = formOf(said);
    const subject = f === "A" || f === "E";
    const predicate = f === "E" || f === "O";
    return picked(
      subject && predicate
        ? "Both terms"
        : subject
          ? "The subject only"
          : predicate
            ? "The predicate only"
            : "Neither term",
    );
  },
  "f8.square.relation": (p) => {
    const [x, y] = grab(p, /^What relation do "(.+)" and "(.+)" stand in\?$/).map(formOf);
    const pair = [x, y].sort().join("");
    const name: Record<string, string> = {
      AO: "Contradictories",
      EI: "Contradictories",
      AE: "Contraries",
      IO: "Subcontraries",
      AI: "Subalterns",
      EO: "Subalterns",
    };
    return picked(name[pair]);
  },
  "f8.square.settled": (p) => {
    const [said, given, asked] = grab(
      p,
      /^If "(.+)" is (true|false), which of the other three forms, with the same terms, is sure to be (true|false)\?$/,
    );
    const f = formOf(said);
    // Every way two classes can be filled, with S never empty, as the traditional square assumes.
    const worlds = [
      [true, false],
      [false, true],
      [true, true],
    ].filter(([sp, sNotP]) => truthOf(f, sp, sNotP) === (given === "true"));
    const sure = (["A", "E", "I", "O"] as const).filter(
      (g) => g !== f && worlds.every(([sp, sNotP]) => truthOf(g, sp, sNotP) === (asked === "true")),
    );
    if (sure.length !== 1) throw new Error(`Not one answer in: ${p}`);
    return picked(`The ${sure[0]} form`);
  },
  "f8.syllogisms.figure": (p) => {
    const { major, minor, middle } = readSyllogism(p);
    const first = major.subject === middle;
    const second = minor.subject === middle;
    return picked(
      `Figure ${first && !second ? 1 : !first && !second ? 2 : first && second ? 3 : 4}`,
    );
  },
  "f8.syllogisms.verdict": (p) => {
    const s = readSyllogism(p);
    if (syllogismValid(s)) return picked("Valid");
    const spread = (q: Said, t: string) =>
      (q.subject === t && (q.form === "A" || q.form === "E")) ||
      (q.predicate === t && (q.form === "E" || q.form === "O"));
    const reasons = [
      !spread(s.major, s.middle) && !spread(s.minor, s.middle)
        ? "Invalid, as the middle term is never distributed"
        : null,
      (spread(s.conclusion, s.conclusion.predicate) && !spread(s.major, s.conclusion.predicate)) ||
      (spread(s.conclusion, s.conclusion.subject) && !spread(s.minor, s.conclusion.subject))
        ? "Invalid, as a term is distributed in the conclusion but not in its premise"
        : null,
      ["E", "O"].includes(s.major.form) && ["E", "O"].includes(s.minor.form)
        ? "Invalid, as both premises are negative"
        : null,
    ].filter((r): r is string => r !== null);
    if (reasons.length !== 1) throw new Error(`Not one reason in: ${p}`);
    return picked(reasons[0]);
  },
  "f8.venn.shaded": (p) => {
    const [x, y, z, one, two] = grab(
      p,
      /^Three circles stand for (.+), (.+) and (.+)\. Once "(.+)" and "(.+)" are drawn, how many/,
    );
    const premises = [one, two].map(readProp);
    const empty = (r: Record<string, boolean>) =>
      premises.some(
        (q) =>
          (q.form === "A" && r[q.subject] && !r[q.predicate]) ||
          (q.form === "E" && r[q.subject] && r[q.predicate]),
      );
    return integer(worldsOf([x, y, z]).filter(empty).length);
  },
  "f8.venn.verdict": (p) => {
    const s = readSyllogism(p);
    const terms = [s.conclusion.subject, s.conclusion.predicate, s.middle];
    const regions = worldsOf(terms);
    const key = (r: Record<string, boolean>) => terms.map((t) => (r[t] ? 1 : 0)).join("");
    const holds = (q: Said, r: Record<string, boolean>) =>
      r[q.subject] && r[q.predicate] === (q.form === "E" || q.form === "I");
    const shaded = new Set<string>();
    const crosses: string[][] = [];
    const ordered = [s.major, s.minor].sort(
      (a, b) => Number(/[IO]/.test(a.form)) - Number(/[IO]/.test(b.form)),
    );
    for (const q of ordered) {
      const spots = regions.filter((r) => holds(q, r)).map(key);
      if (q.form === "A" || q.form === "E") spots.forEach((k) => shaded.add(k));
      else crosses.push(spots.filter((k) => !shaded.has(k)));
    }
    const need = regions.filter((r) => holds(s.conclusion, r)).map(key);
    let verdict: string;
    if (s.conclusion.form === "A" || s.conclusion.form === "E")
      verdict = need.every((k) => shaded.has(k)) ? "valid" : "open";
    else if (crosses.some((c) => c.length > 0 && c.every((k) => need.includes(k))))
      verdict = "valid";
    else verdict = crosses.some((c) => c.some((k) => need.includes(k))) ? "on-line" : "no-cross";
    if ((verdict === "valid") !== syllogismValid(s))
      throw new Error(`Diagram and models disagree: ${p}`);
    return picked(
      {
        valid: "Valid, as the conclusion is already drawn",
        open: "Invalid, as a region the conclusion needs shaded is left open",
        "on-line": "Invalid, as the cross the conclusion needs is on a line",
        "no-cross": "Invalid, as no cross is in the region the conclusion needs",
      }[verdict]!,
    );
  },
  // Foundations 9: each set is read from its braces and its members listed.
  "f9.sets.size": (p) => integer(new Set(membersOf(grab(p, /\$\\set\{([^}]*)\}\$/)[0])).size),
  "f9.sets.builder": (p) => {
    const [lo, hi, d] = grab(p, /: (\d+) \\le n \\le (\d+), \\ (\d+) \\mid n\}/).map(Number);
    return integer(from(lo, hi).filter((n) => n % d === 0).length);
  },
  "f9.subsets.relation": (p) => {
    const [A, B] = setsIn(p);
    const aInB = A.every((m) => B.includes(m));
    const bInA = B.every((m) => A.includes(m));
    return picked(subsetRelation(aInB, bInA));
  },
  "f9.subsets.multiples": (p) => {
    const [a, b] = grab(p, /multiples of \$(\d+)\$ and \$B\$ the multiples of \$(\d+)\$/).map(
      Number,
    );
    const A = from(1, 1000).filter((n) => n % a === 0);
    const B = from(1, 1000).filter((n) => n % b === 0);
    // Both lists end below 1000, so look only at members small enough to be in both checks.
    const aInB = A.filter((n) => n <= 500).every((n) => B.includes(n));
    const bInA = B.filter((n) => n <= 500).every((n) => A.includes(n));
    return picked(subsetRelation(aInB, bInA));
  },
  "f9.operations.size": (p) => {
    const [A, B] = setsIn(p);
    const [op] = grab(p, /has \$(A \\cup B|A \\cap B|A \\setminus B|B \\setminus A)\$\?$/);
    const all = [...new Set([...A, ...B])];
    const keep = {
      "A \\cup B": (m: string) => A.includes(m) || B.includes(m),
      "A \\cap B": (m: string) => A.includes(m) && B.includes(m),
      "A \\setminus B": (m: string) => A.includes(m) && !B.includes(m),
      "B \\setminus A": (m: string) => B.includes(m) && !A.includes(m),
    }[op]!;
    return integer(all.filter(keep).length);
  },
  "f9.operations.complement": (p) => {
    const [n, aSays, bSays, form] = grab(
      p,
      /\\ldots, (\d+)\}\$, let \$A\$ be (.+?) and \$B\$ (.+?)\. How many members has \$(.+)\$\?$/,
    );
    const test = (says: string) => {
      if (says === "the even numbers") return (k: number) => k % 2 === 0;
      const d = Number(grab(says, /^the multiples of \$(\d+)\$$/)[0]);
      return (k: number) => k % d === 0;
    };
    const [inA, inB] = [test(aSays), test(bSays)];
    return integer(from(1, Number(n)).filter((k) => setFormula(form, inA(k), inB(k))).length);
  },
  "f9.venn-sets.union": (p) => {
    const given = new Map(
      [...p.matchAll(/\$\|(A|B|A \\cup B|A \\cap B)\| = (\d+)\$/g)].map((m) => [
        m[1],
        Number(m[2]),
      ]),
    );
    const [asked] = grab(p, /What is \$\|(.+?)\|\$\?$/);
    // Build two sets of the sizes given, overlapping as given, and count.
    const union = (a: number, b: number, c: number) =>
      new Set([...from(1, a), ...from(a - c + 1, a - c + b)]).size;
    const a = given.get("A")!;
    if (asked === "A \\cup B") return integer(union(a, given.get("B")!, given.get("A \\cap B")!));
    if (asked === "A \\cap B") {
      const b = given.get("B")!;
      const u = given.get("A \\cup B")!;
      return integer(from(0, Math.min(a, b)).find((c) => union(a, b, c) === u)!);
    }
    const c = given.get("A \\cap B")!;
    const u = given.get("A \\cup B")!;
    return integer(from(c, 500).find((b) => union(a, b, c) === u)!);
  },
  "f9.venn-sets.neither": (p) => {
    const [total, a, b, c] = numbers(p);
    // Number the people: the first a do the first thing, and the b doing the second overlap them in c.
    const first = new Set(from(1, a));
    const second = new Set(from(a - c + 1, a - c + b));
    const people = from(1, total);
    if (/exactly one of the two\?$/.test(p))
      return integer(people.filter((k) => first.has(k) !== second.has(k)).length);
    return integer(people.filter((k) => !first.has(k) && !second.has(k)).length);
  },
  "f9.power-set.count": (p) => {
    const xs = membersOf(grab(p, /\\set\{([^}]*)\}/)[0]);
    const subsets = subsetsOf(xs);
    if (/proper subsets/.test(p))
      return integer(subsets.filter((s) => s.length < xs.length).length);
    if (/non-empty subsets/.test(p)) return integer(subsets.filter((s) => s.length > 0).length);
    const contain = /contain \$(\w+)\$\?$/.exec(p);
    if (contain) return integer(subsets.filter((s) => s.includes(contain[1])).length);
    return integer(subsets.length);
  },
  "f9.power-set.between": (p) => {
    const sets = setsIn(p);
    const B = sets.reduce((x, y) => (y.length > x.length ? y : x));
    const subsets = subsetsOf(B);
    const but = /contain \$(\w+)\$ but not \$(\w+)\$\?$/.exec(p);
    if (but)
      return integer(subsets.filter((s) => s.includes(but[1]) && !s.includes(but[2])).length);
    const A = sets.reduce((x, y) => (y.length < x.length ? y : x));
    return integer(subsets.filter((s) => A.every((m) => s.includes(m))).length);
  },
  "f9.products.size": (p) => {
    const [A, B] = setsIn(p);
    // Named, as in "A \times B", or written out in full.
    const named = /has \$(A|B) \\times (A|B)\$\?$/.exec(p);
    const [left, right] = named ? named.slice(1).map((x) => (x === "A" ? A : B)) : [A, B];
    const pairs = new Set(left.flatMap((x) => right.map((y) => `${x},${y}`)));
    return integer(pairs.size);
  },
  "f9.products.condition": (p) => {
    const [m, n] = grab(p, /\\ldots, (\d+)\} \\times \\set\{1, \\ldots, (\d+)\}/).map(Number);
    const [cond] = grab(p, /have \$(.+)\$\?$/);
    const sum = /^a \+ b = (\d+)$/.exec(cond);
    const holds = (a: number, b: number) =>
      sum
        ? a + b === Number(sum[1])
        : { "a < b": a < b, "a > b": a > b, "a = b": a === b, "a \\mid b": b % a === 0 }[cond];
    if (!sum && !["a < b", "a > b", "a = b", "a \\mid b"].includes(cond))
      throw new Error(`Unknown condition in: ${p}`);
    return integer(from(1, m).flatMap((a) => from(1, n).filter((b) => holds(a, b))).length);
  },
  "f9.russell.outsiders": (p) => {
    const ls = listsIn(p);
    return integer([...ls].filter(([k, l]) => !l.includes(k)).length);
  },
  "f9.russell.on-list": (p) => {
    const ls = listsIn(p);
    const k = grab(p, /Is member \$(\d+)\$ on the outsider list/)[0];
    return picked(
      ls.get(k)!.includes(k)
        ? "No, since the member is on their own list"
        : "Yes, since the member is not on their own list",
    );
  },
  // Foundations 9, relations: every relation is built pair by pair and checked by brute force.
  "f9.relations.count": (p) => {
    const [n, says] = grab(
      p,
      /\\ldots, (\d+)\}\$, let \$a \\mathrel\{R\} b\$ mean (.+)\. How many/,
    );
    const holds = ruleIn(says);
    return integer(pairsOn(Number(n)).filter(([a, b]) => holds(a, b)).length);
  },
  "f9.relations.where": (p) => {
    const [inside, asked] = grab(p, /R = \\set\{(.+)\}\$\. Where is the pair \$(\(\d+, \d+\))\$/);
    const R = pairsIn(inside);
    const converse = R.map(([a, b]) => `(${b}, ${a})`);
    const listed = R.map(([a, b]) => `(${a}, ${b})`);
    const inR = listed.includes(asked);
    const inC = converse.includes(asked);
    return picked(
      inR && inC
        ? "In both $R$ and $R^{-1}$"
        : inR
          ? "In $R$ only"
          : inC
            ? "In $R^{-1}$ only"
            : "In neither",
    );
  },
  "f9.properties.profile": (p) => {
    const R = relationOnFour(p);
    const { reflexive, symmetric, transitive } = threeProperties(R);
    const option =
      reflexive && symmetric && transitive
        ? "Reflexive, symmetric and transitive"
        : reflexive && symmetric
          ? "Reflexive and symmetric, but not transitive"
          : reflexive && transitive
            ? "Reflexive and transitive, but not symmetric"
            : symmetric && transitive
              ? "Symmetric and transitive, but not reflexive"
              : undefined;
    if (!option) throw new Error(`No option fits: ${p}`);
    return picked(option);
  },
  "f9.properties.closure": (p) => {
    const R = relationOnFour(p);
    const [property] = grab(p, /to make \$R\$ (reflexive|symmetric|transitive)\?$/);
    // As a 4 by 4 table of true and false.
    const m = from(1, 4).map((a) => from(1, 4).map((b) => R.has(`${a},${b}`)));
    if (property === "reflexive") from(0, 3).forEach((i) => (m[i][i] = true));
    if (property === "symmetric")
      for (const i of from(0, 3)) for (const j of from(0, 3)) if (m[j][i]) m[i][j] = true;
    // Warshall's algorithm: the least transitive table containing R.
    if (property === "transitive")
      for (const k of from(0, 3))
        for (const i of from(0, 3))
          for (const j of from(0, 3)) if (m[i][k] && m[k][j]) m[i][j] = true;
    return integer(m.flat().filter(Boolean).length - R.size);
  },
  "f9.equivalence.class-size": (p) => {
    const [N, says, x] = grab(
      p,
      /\\ldots, (\d+)\}\$, let \$a \\sim b\$ mean \$a\$ and \$b\$ (.+)\. How many members has \$\[(\d+)\]\$\?$/,
    );
    const digits = (k: number) => [...String(k)].map(Number);
    const same: (a: number, b: number) => boolean =
      says === "have the same last digit"
        ? (a, b) => a % 10 === b % 10
        : says === "have the same number of digits"
          ? (a, b) => digits(a).length === digits(b).length
          : says === "have the same sum of digits"
            ? (a, b) =>
                digits(a).reduce((s, d) => s + d, 0) === digits(b).reduce((s, d) => s + d, 0)
            : (() => {
                const d = Number(
                  grab(says, /^leave the same remainder on division by \$(\d+)\$$/)[0],
                );
                return (a: number, b: number) => (a - b) % d === 0;
              })();
    return integer(from(1, Number(N)).filter((y) => same(Number(x), y)).length);
  },
  "f9.equivalence.fractions": (p) => {
    const [top, bottom] = grab(p, /\\frac\{(\d+)\}\{(\d+)\}/).map(Number);
    // a/b equals top/bottom exactly when a times bottom equals top times b.
    const equal = (a: number, b: number) => a * bottom === top * b;
    const given = /with denominator \$(\d+)\$\. What is its numerator\?$/.exec(p);
    if (given) {
      const d = Number(given[1]);
      return integer(from(0, top * d).find((a) => equal(a, d))!);
    }
    const [D] = grab(p, /denominator from \$1\$ to \$(\d+)\$\?$/).map(Number);
    return integer(from(1, D).filter((b) => from(0, top * b).some((a) => equal(a, b))).length);
  },
  "f9.partitions.check": (p) => {
    const sets = setsIn(p);
    const whole = sets.at(-1)!;
    const blocks = sets.slice(0, -1);
    const times = (m: string) => blocks.filter((b) => b.includes(m)).length;
    const faults = [
      blocks.some((b) => b.length === 0) && "No, a block is empty",
      whole.some((m) => times(m) > 1) && "No, two blocks overlap",
      whole.some((m) => times(m) === 0) && "No, a member is in no block",
    ].filter((f): f is string => Boolean(f));
    if (faults.length > 1) throw new Error(`More than one fault: ${p}`);
    return picked(faults[0] ?? "Yes, they form a partition");
  },
  "f9.partitions.pairs": (p) => {
    let blocks: string[][];
    if (/^The blocks/.test(p)) {
      const sets = setsIn(p);
      blocks = sets.slice(0, -1);
    } else {
      const [N, ...sizes] = numbers(p);
      // Number the members and cut them into blocks of the sizes given.
      let next = 1;
      blocks = sizes.map((k) => from(next, (next += k) - 1).map(String));
      if (next - 1 !== N) throw new Error(`Sizes do not add up: ${p}`);
    }
    const members = blocks.flat();
    const together = (x: string, y: string) => blocks.some((b) => b.includes(x) && b.includes(y));
    return integer(members.flatMap((x) => members.filter((y) => together(x, y))).length);
  },
  "f9.congruence.reduce": (p) => {
    const [tex, n] = grab(p, /is \$(.+?)\$ congruent to modulo \$(\d+)\$\?$/);
    const m = Number(n);
    const parts = /^(-?\d+)(?: (\+|-|\\times) (\d+))?$/.exec(tex);
    if (!parts) throw new Error(`Unknown number in: ${p}`);
    const [a, b] = [BigInt(parts[1]), BigInt(parts[3] ?? 0)];
    const value = parts[2] === "+" ? a + b : parts[2] === "-" ? a - b : parts[2] ? a * b : a;
    return integer(from(0, m - 1).find((r) => (value - BigInt(r)) % BigInt(m) === BigInt(0))!);
  },
  "f9.congruence.power": (p) => {
    const [a, k] = grab(p, /\$(\d+)\^\{(\d+)\}\$/).map((x) => BigInt(x));
    const value = a ** k;
    if (/last digit/.test(p)) return integer(Number(String(value).at(-1)));
    const [m] = grab(p, /on division by \$(\d+)\$\?$/).map((x) => BigInt(x));
    return integer(Number(value % m));
  },
  "f9.orders.incomparable": (p) => {
    const [n, x] = grab(p, /\\ldots, (\d+)\}\$ are incomparable with \$(\d+)\$\?$/).map(Number);
    return integer(from(1, n).filter((y) => x % y !== 0 && y % x !== 0).length);
  },
  "f9.orders.hasse-lines": (p) => {
    // The members and the order, then every pair with nothing strictly between.
    let members: number[];
    let below: (a: number, b: number) => boolean;
    const divisors = /divisors of \$(\d+)\$, ordered by divides\?$/.exec(p);
    if (divisors) {
      const N = Number(divisors[1]);
      members = from(1, N).filter((d) => N % d === 0);
      below = (a, b) => a !== b && b % a === 0;
    } else {
      const [n] = grab(p, /subsets of a set of \$(\d+)\$ members, ordered by \$\\subseteq\$\?$/);
      // Each subset as a bit mask.
      members = from(0, 2 ** Number(n) - 1);
      below = (a, b) => a !== b && (a & b) === a;
    }
    const lines = members.flatMap((a) =>
      members.filter((b) => below(a, b) && !members.some((c) => below(a, c) && below(c, b))),
    );
    return integer(lines.length);
  },
  // Foundations 10, functions: each function is run input by input, or every function tried one by one.
  "f10.functions.count": (p) => {
    const [A, B] = setsIn(p);
    return integer(countFunctions(A.length, B.length, () => true));
  },
  "f10.functions.is-function": (p) => {
    const pairs = [...p.matchAll(/\$\((\d+), ([a-z])\)\$/g)].map((m) => m[1]);
    const [A] = setsIn(p);
    const outputs = A.map((a) => pairs.filter((x) => x === a).length);
    if (outputs.some((c) => c === 0)) return picked("No, as an input has no output");
    if (outputs.some((c) => c > 1)) return picked("No, as an input has two outputs");
    return picked("Yes");
  },
  "f10.domain-range.range-size": (p) => {
    const [lo, hi, rule] = grab(
      p,
      /\\set\{(-?\d+), \\ldots, (-?\d+)\} \\to \\Z\$ be \$f\(x\) = (.+?)\$/,
    );
    return integer(new Set(from(Number(lo), Number(hi)).map((x) => evalIn(rule, { x }))).size);
  },
  "f10.domain-range.window": (p) => {
    const [N] = grab(p, /from \$1\$ to \$(\d+)\$/).map(Number);
    const [rule] = grab(p, /f\(n\) = (.+?)\$\?$/);
    const values = from(-300, 300).map((n) => evalIn(rule, { n }));
    return integer(new Set(values.filter((v) => v >= 1 && v <= N)).size);
  },
  "f10.injective.count": (p) => {
    const [A, B] = setsIn(p);
    return integer(countFunctions(A.length, B.length, (out) => new Set(out).size === out.length));
  },
  "f10.injective.remove": (p) => {
    const [rule, lo, hi] = grab(
      p,
      /f\(x\) = (.+?)\$ on the domain \$\\set\{(-?\d+), \\ldots, (-?\d+)\}\$/,
    );
    const xs = from(Number(lo), Number(hi));
    return integer(xs.length - new Set(xs.map((x) => evalIn(rule, { x }))).size);
  },
  "f10.surjective.count": (p) => {
    const [A, B] = setsIn(p);
    return integer(countFunctions(A.length, B.length, (out) => new Set(out).size === B.length));
  },
  "f10.surjective.missed": (p) => {
    const [top, a, N] = grab(
      p,
      /\\ldots, (\d+)\}\$ to the remainder of \$(\d+)n\$ on division by \$(\d+)\$/,
    ).map(Number);
    const outputs = new Set(from(0, top).map((n) => (a * n) % N));
    return integer(from(0, top).filter((v) => !outputs.has(v)).length);
  },
  "f10.bijective.count": (p) => {
    const [A, B] = setsIn(p);
    return integer(
      countFunctions(
        A.length,
        B.length,
        (out) => new Set(out).size === out.length && new Set(out).size === B.length,
      ),
    );
  },
  "f10.bijective.shuffle": (p) => {
    const [top, rule, N] = grab(
      p,
      /\\ldots, (\d+)\}\$ to the remainder of \$(.+?)\$ on division by \$(\d+)\$/,
    );
    const xs = from(0, Number(top));
    const outputs = xs.map((x) => evalIn(rule, { x }) % Number(N));
    const injective = new Set(outputs).size === xs.length;
    const surjective = xs.every((v) => outputs.includes(v));
    return picked(
      injective && surjective
        ? "It is a bijection"
        : injective
          ? "It is injective but not surjective"
          : surjective
            ? "It is surjective but not injective"
            : "It is neither injective nor surjective",
    );
  },
  "f10.composition.value": (p) => {
    const [f, g] = grab(p, /f\(x\) = (.+?)\$ and \$g\(x\) = (.+?)\$/);
    const [outer, inner, k] = grab(p, /\$\((f|g) \\circ (f|g)\)\((-?\d+)\)\$\?$/);
    const rules: Record<string, string> = { f, g };
    const first = evalIn(rules[inner], { x: Number(k) });
    return integer(evalIn(rules[outer], { x: first }));
  },
  "f10.composition.agree": (p) => {
    const [f, g] = grab(
      p,
      /in turn to \$([\d, ]+)\$ under \$f\$ and to \$([\d, ]+)\$ under \$g\$/,
    ).map((list) => list.split(", ").map(Number));
    const at = (h: number[], n: number) => h[n - 1];
    return integer(from(1, 5).filter((n) => at(g, at(f, n)) === at(f, at(g, n))).length);
  },
  "f10.inverses.value": (p) => {
    const [rule, y] = grab(p, /f\(x\) = (.+?)\$\. What is \$f\^\{-1\}\((-?\d+)\)\$\?$/);
    return integer(from(-300, 300).find((x) => evalIn(rule, { x }) === Number(y))!);
  },
  "f10.inverses.table": (p) => {
    const f = grab(p, /in turn to \$([\d, ]+)\$/)[0]
      .split(", ")
      .map(Number);
    const back = (v: number) => from(1, f.length).find((i) => f[i - 1] === v)!;
    const twice = /f\^\{-1\}\(f\^\{-1\}\((\d+)\)\)/.exec(p);
    if (twice) return integer(back(back(Number(twice[1]))));
    const [k] = grab(p, /What is \$f\^\{-1\}\((\d+)\)\$\?$/);
    return integer(back(Number(k)));
  },
  "f10.images.image": (p) => {
    const [rule] = grab(p, /f\(n\) = (.+?)\$, and let/);
    const [S] = setsIn(p);
    return integer(new Set(S.map((s) => evalIn(rule, { n: Number(s) }))).size);
  },
  "f10.images.preimage": (p) => {
    const [N, m] = grab(
      p,
      /\\set\{1, \\ldots, (\d+)\}\$ to its remainder on division by \$(\d+)\$/,
    ).map(Number);
    const T = setsIn(p).at(-1)!.map(Number);
    return integer(from(1, N).filter((n) => T.includes(n % m)).length);
  },

  // Foundations 10: size.
  "f10.finite.divisors": (p) => {
    const n = arith(grab(p, /divisors has \$([^$]+)\$/)[0]);
    let count = 0;
    for (let d = 1; d * d <= n; d++) if (n % d === 0) count += d * d === n ? 1 : 2;
    return integer(count);
  },
  "f10.finite.list-count": (p) => {
    const [first, second, , last] = grab(p, /list \$(\d+), (\d+), (\d+), \\ldots, (\d+)\$/).map(
      Number,
    );
    let count = 0;
    for (let t = first; t <= last; t += second - first) count++;
    return integer(count);
  },
  "f10.countable.pair-place": (p) => {
    const [a, b] = grab(p, /At which place is \$\((\d+), (\d+)\)\$/).map(Number);
    let place = 0;
    for (let s = 0; ; s++) {
      for (let x = 0; x <= s; x++) {
        place++;
        if (x === a && s - x === b) return integer(place);
      }
    }
  },
  "f10.countable.integer-place": (p) => {
    const k = Number(grab(p, /At which place is \$(-?\d+)\$/)[0]);
    const list = [0];
    for (let n = 1; list.length < 200; n++) list.push(n, -n);
    return integer(list.indexOf(k) + 1);
  },
  "f10.diagonal.flip": (p) => {
    const rows = [...p.matchAll(/s_(\d) = ([01]+)\\ldots/g)].map((m) => m[2]);
    return integer(rows.filter((row, n) => row[n] === "0").length);
  },
  "f10.diagonal.rule": (p) => {
    const [expr, m] = grab(p, /when \$([^$]+)\$ is divisible by \$(\d+)\$/);
    const N = Number(grab(p, /first \$(\d+)\$ digits/)[0]);
    const s = (n: number, k: number) => (evalIn(expr, { n, k }) % Number(m) === 0 ? 1 : 0);
    return integer(from(1, N).filter((n) => s(n, n) === 0).length);
  },
  "f10.reals.build": (p) => {
    const rows = [...p.matchAll(/x_(\d) = 0\.(\d+)\\ldots/g)].map((m) => m[2]);
    return integer(Number(rows.map((row, n) => (row[n] === "5" ? "4" : "5")).join("")));
  },
  "f10.reals.two": (p) => {
    const fractions = [...p.matchAll(/\\frac\{(\d+)\}\{(\d+)\}/g)].map((m) => [
      Number(m[1]),
      Number(m[2]),
    ]);
    // Long division: the decimal stops when a remainder of 0 turns up.
    const stops = ([num, den]: number[]) => {
      let r = num % den;
      for (let step = 0; step <= den; step++) {
        if (r === 0) return true;
        r = (r * 10) % den;
      }
      return false;
    };
    return integer(fractions.filter(stops).length);
  },
};

/**
 * Works out an expression in TeX with letters for whole numbers, such as
 * 3m + 5, (x - 3)(x + 4) or 2^n, at the values given: +, -, \times,
 * multiplication by juxtaposition, powers and brackets. Its own small
 * parser, so it shares nothing with the generators.
 */
function evalIn(tex: string, vars: Record<string, number>): number {
  const src = tex
    .replace(/\\times|\\cdot/g, "*")
    .replace(/−/g, "-")
    .replace(/\{/g, "(")
    .replace(/\}/g, ")")
    .replace(/\s+/g, "");
  let i = 0;
  const atom = (): number => {
    const c = src[i];
    if (c === "(") {
      i++;
      const v = sum();
      if (src[i++] !== ")") throw new Error(`Unclosed bracket in ${tex}`);
      return v;
    }
    if (c === "-") {
      i++;
      return -power();
    }
    const digits = /^\d+/.exec(src.slice(i));
    if (digits) {
      i += digits[0].length;
      return Number(digits[0]);
    }
    if (/[a-z]/.test(c ?? "")) {
      i++;
      if (!(c in vars)) throw new Error(`No value for ${c} in ${tex}`);
      return vars[c];
    }
    throw new Error(`Unexpected ${c} at ${i} in ${tex}`);
  };
  const power = (): number => {
    const base = atom();
    if (src[i] !== "^") return base;
    i++;
    return base ** power();
  };
  // A product: factors written side by side or with *.
  const product = (): number => {
    let v = power();
    while (i < src.length && (src[i] === "*" || /[\da-z(]/.test(src[i]))) {
      if (src[i] === "*") i++;
      v *= power();
    }
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (src[i] === "+" || src[i] === "-") {
      const op = src[i++];
      const w = product();
      v = op === "+" ? v + w : v - w;
    }
    return v;
  };
  const v = sum();
  if (i !== src.length) throw new Error(`Could not read ${tex} past ${i}`);
  return v;
}

/**
 * The smallest N for which "if big(a, b, N), then a ≥ x or b ≥ y" holds for
 * every pair of whole numbers, found by testing pairs up to 60.
 */
function smallestTrue(big: (a: number, b: number, n: number) => boolean, x: number, y: number) {
  const pairs = from(0, 60).flatMap((a) => from(0, 60).map((b) => [a, b] as const));
  return from(0, 500).find((n) => pairs.every(([a, b]) => !big(a, b, n) || a >= x || b >= y))!;
}

/** The option, by its text, that the solver works out is right. */
const picked = (option: string): Solution => ({ kind: "choice", options: [option] });

/** A sentence with every double negation removed, so ¬¬Q and Q read the same. */
function stripDoubles(f: Formula): Formula {
  if (f.kind === "atom" || f.kind === "bottom") return f;
  if (f.kind === "not") {
    const g = f.arg;
    return g.kind === "not" ? stripDoubles(g.arg) : not(stripDoubles(g));
  }
  return { ...f, left: stripDoubles(f.left), right: stripDoubles(f.right) };
}

/** A comparison, by its TeX symbol. */
function compare(op: string, a: number, b: number): boolean {
  switch (op) {
    case ">":
      return a > b;
    case "<":
      return a < b;
    case "\\ge":
      return a >= b;
    case "\\le":
      return a <= b;
    case "=":
      return a === b;
    case "\\ne":
      return a !== b;
  }
  throw new Error(`Unknown comparison ${op}`);
}

/** A condition on a whole number n, as the questions on necessary and sufficient conditions word it. */
function conditionOn(text: string): (n: number) => boolean {
  const both = /^\$n\$ is a multiple of both \$(\d+)\$ and \$(\d+)\$$/.exec(text);
  if (both) return (n) => n % Number(both[1]) === 0 && n % Number(both[2]) === 0;
  const one = /^\$n\$ is a multiple of \$(\d+)\$$/.exec(text);
  if (one) return (n) => n % Number(one[1]) === 0;
  const bound = /^\$n (>|<|\\ge|\\le) (\d+)\$$/.exec(text);
  if (bound) return (n) => compare(bound[1], n, Number(bound[2]));
  throw new Error(`Unknown condition: ${text}`);
}

/** Whether the first condition is sufficient or necessary for the second, over the whole numbers. */
function conditionKind(prompt: string): Solution {
  const [a, b] = grab(prompt, /condition is "(.+?)" for "(.+?)"\?/).map(conditionOn);
  const ns = from(0, 1000);
  const sufficient = ns.every((n) => !a(n) || b(n));
  const necessary = ns.every((n) => !b(n) || a(n));
  if (sufficient && necessary) return picked("Both necessary and sufficient");
  if (sufficient) return picked("Sufficient, not necessary");
  if (necessary) return picked("Necessary, not sufficient");
  return picked("Neither necessary nor sufficient");
}

/** A predicate of one whole number x, as the questions on truth sets word it. */
function predicateOn(text: string): (x: number) => boolean {
  const multiple = /^\$x\$ is (not )?a multiple of \$(\d+)\$$/.exec(text);
  if (multiple) return (x) => (x % Number(multiple[2]) === 0) !== Boolean(multiple[1]);
  const above = /^\$x > (\d+)\$$/.exec(text);
  if (above) return (x) => x > Number(above[1]);
  if (text === "$x$ is odd") return (x) => x % 2 === 1;
  if (text === "$x$ is even") return (x) => x % 2 === 0;
  if (text === "$x$ is prime")
    return (x) => x > 1 && from(2, Math.floor(Math.sqrt(x))).every((d) => x % d !== 0);
  throw new Error(`Unknown predicate: ${text}`);
}

/** A sum of terms in x, such as x^2 + 6 or -3x, as a function. */
function polynomial(source: string): (x: number) => number {
  const terms = [...source.replace(/\s+/g, "").matchAll(/([+-]?)(\d*)(x\^2|x)?/g)].filter(
    (m) => m[0] !== "",
  );
  return (x) =>
    terms.reduce((sum, [, sign, digits, power]) => {
      const k = (sign === "-" ? -1 : 1) * (digits === "" ? 1 : Number(digits));
      return sum + k * (power === "x^2" ? x * x : power === "x" ? x : 1);
    }, 0);
}

/** A comparison of two sums in x, such as x^2 + 6 > 5x. */
function comparisonOn(tex: string): (x: number) => boolean {
  const [left, op, right] = grab(tex, /^(.+?) (>|<|\\ge|\\le) (.+)$/);
  const [l, r] = [polynomial(left), polynomial(right)];
  return (x) => compare(op, l(x), r(x));
}

/** The values of the domain the question names. */
function domainOf(prompt: string): number[] {
  const [lo, hi] = grab(
    prompt,
    /domain the (?:whole numbers|integers) from \$(-?\d+)\$ to \$(-?\d+)\$/,
  );
  return from(Number(lo), Number(hi));
}

/** A predicate of two places, x and y, as the questions on quantifiers write it. */
function relationOn(tex: string): (x: number, y: number) => boolean {
  const order = /^x (<|\\le|>|\\ge|\\ne) y$/.exec(tex);
  if (order) return (x, y) => compare(order[1], x, y);
  if (tex === "x \\mid y") return (x, y) => y % x === 0;
  if (tex === "x \\nmid y") return (x, y) => y % x !== 0;
  if (tex === "y \\mid x") return (x, y) => x % y === 0;
  const sum = /^x \+ y (=|\\le|\\ge|\\ne) (\d+)$/.exec(tex);
  if (sum) return (x, y) => compare(sum[1], x + y, Number(sum[2]));
  const fn = /^y (=|\\ne) (.+)$/.exec(tex);
  if (fn) {
    const f = polynomial(fn[2]);
    return (x, y) => compare(fn[1], y, f(x));
  }
  throw new Error(`Unknown relation: ${tex}`);
}

/** The two quantifiers and the body of a statement such as \forall x \, \exists y \, (x < y). */
function twoQuantifiers(tex: string) {
  const [q1, v1, q2, v2, body] = grab(
    tex,
    /^\\(forall|exists) ([xy]) \\, \\(forall|exists) ([xy]) \\, \((.+)\)$/,
  );
  return { q1, v1, q2, v2, body };
}

/** The truth of a statement with two quantifiers over the given values. */
function decideTwo(tex: string, V: number[]): boolean {
  const { q1, v1, q2, body } = twoQuantifiers(tex);
  const r = relationOn(body);
  const test = (a: number, b: number) => (v1 === "x" ? r(a, b) : r(b, a));
  const inner = (a: number) =>
    q2 === "forall" ? V.every((b) => test(a, b)) : V.some((b) => test(a, b));
  return q1 === "forall" ? V.every(inner) : V.some(inner);
}

/** The rows of its table in which the question's formula has the truth value it asks about. */
function rowsWith(prompt: string): Solution {
  const [text, value] = grab(prompt, /rows is \$(.+)\$ (true|false)\?/);
  const f = parseFormula(text);
  return integer(rows(letters(f)).filter((v) => evaluate(f, v) === (value === "true")).length);
}

/** The formulas of a numbered list, one to a line. */
const listed = (prompt: string) =>
  [...prompt.matchAll(/^\d+\. \$(.+)\$$/gm)].map((m) => parseFormula(m[1]));

/** An argument's two premises and its conclusion, as the question gives them. */
const argumentIn = (prompt: string) =>
  grab(prompt, /premises \$(.+?)\$ and \$(.+?)\$ and conclusion \$(.+?)\$/).map(parseFormula);

/** How many sentences of the list are equivalent to the one the question names. */
function equivalentCount(prompt: string): Solution {
  const target = parseFormula(grab(prompt, /equivalent to \$(.+?)\$\?/)[0]);
  return integer(listed(prompt).filter((f) => equivalent(f, target)).length);
}

/** The truth value of the formula in the world the question gives. */
function truthValue(prompt: string): Solution {
  const [P, Q, f] = grab(
    prompt,
    /\$P\$ is (true|false) and \$Q\$ is (true|false)\. What is the truth value of \$(.+)\$\?/,
  );
  const value = evaluate(parseFormula(f), { P: P === "true", Q: Q === "true" });
  return { kind: "choice", options: [value ? "True" : "False"] };
}

// ---------------------------------------------------------------------------
// Foundations 8: sets of numbers and traditional logic, read back from the question

/** Whether a whole number or integer is in a set described in words. */
function membership(set: string): (n: number) => boolean {
  const num = (s: string) => Number(s.replace("−", "-"));
  const cases: Array<[RegExp, (m: string[]) => (n: number) => boolean]> = [
    [
      /^whole numbers \$n\$ with \$n\^2 > (\d+)\$$/,
      ([c]) =>
        (n) =>
          n >= 0 && n * n > num(c),
    ],
    [
      /^whole numbers \$n\$ with \$n\^2 < -(\d+)\$$/,
      ([c]) =>
        (n) =>
          n >= 0 && n * n < -num(c),
    ],
    [
      /^whole numbers \$n\$ with \$2\^n > (\d+)\$$/,
      ([c]) =>
        (n) =>
          n >= 0 && 2 ** n > num(c),
    ],
    [
      /^whole numbers \$n\$ with \$(\d+)n > (\d+)\$$/,
      ([a, c]) =>
        (n) =>
          n >= 0 && num(a) * n > num(c),
    ],
    [
      /^whole numbers \$n\$ with \$(\d+)n = (\d+)\$$/,
      ([a, b]) =>
        (n) =>
          n >= 0 && num(a) * n === num(b),
    ],
    [
      /^multiples of \$(\d+)\$ greater than \$(\d+)\$$/,
      ([a, c]) =>
        (n) =>
          n > num(c) && n % num(a) === 0,
    ],
    [
      /^whole numbers greater than \$(\d+)\$ that leave remainder \$(\d+)\$ on division by \$(\d+)\$$/,
      ([c, r, m]) =>
        (n) =>
          n > num(c) && n % num(m) === num(r),
    ],
    [
      /^whole numbers strictly between \$(\d+)\$ and \$(\d+)\$$/,
      ([a, b]) =>
        (n) =>
          n > num(a) && n < num(b),
    ],
    [
      /^primes greater than \$(\d+)\$$/,
      ([c]) =>
        (n) =>
          n > num(c) && n > 1 && from(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0),
    ],
    [
      /^integers greater than \$(-?\d+)\$$/,
      ([c]) =>
        (n) =>
          n > num(c),
    ],
    [
      /^integers less than \$(-?\d+)\$$/,
      ([c]) =>
        (n) =>
          n < num(c),
    ],
    [
      /^integers \$n\$ with \$n < -(\d+)\$$/,
      ([c]) =>
        (n) =>
          n < -num(c),
    ],
    [
      /^negative multiples of \$(\d+)\$$/,
      ([a]) =>
        (n) =>
          n < 0 && n % num(a) === 0,
    ],
  ];
  for (const [re, make] of cases) {
    const m = re.exec(set);
    if (m) return make(m.slice(1));
  }
  throw new Error(`Cannot read the set: ${set}`);
}

type CategoricalForm = "A" | "E" | "I" | "O";

const FORM_TEXT: Record<CategoricalForm, string> = {
  A: "A: all $S$ are $P$",
  E: "E: no $S$ are $P$",
  I: "I: some $S$ are $P$",
  O: "O: some $S$ are not $P$",
};

/** The form an ordinary English sentence says, read from its opening words. */
function formOf(said: string): CategoricalForm {
  if (/^Not (every|all) /.test(said)) return "O";
  if (/^(Some|There are) .+ (are|who are) not /.test(said)) return "O";
  if (/^(No|Nothing that is) /.test(said)) return "E";
  if (/^(Some|There are|At least one) /.test(said)) return "I";
  if (/^(All|Every|Each|Only) /.test(said)) return "A";
  throw new Error(`Cannot read the form of: ${said}`);
}

/** Whether a form is true of S and P, given whether S-and-P and S-not-P have members. */
function truthOf(f: CategoricalForm, sp: boolean, sNotP: boolean) {
  return { A: !sNotP, E: !sp, I: sp, O: sNotP }[f];
}

type Said = { form: CategoricalForm; subject: string; predicate: string };

/** A standard-form proposition, such as "some poets are not bankers". */
function readProp(text: string): Said {
  const m = /^(all|no|some) (.+?) are (not )?(.+)$/i.exec(text.trim());
  if (!m) throw new Error(`Not in standard form: ${text}`);
  const q = m[1].toLowerCase();
  const form: CategoricalForm = q === "all" ? "A" : q === "no" ? "E" : m[3] ? "O" : "I";
  return { form, subject: m[2], predicate: m[4] };
}

/** A syllogism as served: "Major. Minor. So conclusion." */
function readSyllogism(prompt: string) {
  const [a, b, c] = grab(prompt, /^"(.+?)\. (.+?)\. So (.+?)\."/);
  const [major, minor, conclusion] = [a, b, c].map(readProp);
  const middle = [major.subject, major.predicate].find((t) => t !== conclusion.predicate)!;
  if (major.subject !== conclusion.predicate && major.predicate !== conclusion.predicate)
    throw new Error(`The major premise lacks the major term: ${prompt}`);
  return { major, minor, conclusion, middle };
}

/** Every combination of being in or out of each class: one region of the diagram each. */
function worldsOf(terms: string[]) {
  return from(0, 2 ** terms.length - 1).map((bits) =>
    Object.fromEntries(terms.map((t, i) => [t, (bits & (1 << i)) !== 0])),
  );
}

/** Valid when no way of filling the regions makes the premises true and the conclusion false. */
function syllogismValid(s: ReturnType<typeof readSyllogism>) {
  const terms = [s.conclusion.subject, s.conclusion.predicate, s.middle];
  const regions = worldsOf(terms);
  const truth = (q: Said, filled: Array<Record<string, boolean>>) => {
    const some = (pred: boolean) => filled.some((r) => r[q.subject] && r[q.predicate] === pred);
    return { A: !some(false), E: !some(true), I: some(true), O: some(false) }[q.form];
  };
  return from(0, 255).every((mask) => {
    const filled = regions.filter((_, i) => (mask & (1 << i)) !== 0);
    return !(truth(s.major, filled) && truth(s.minor, filled)) || truth(s.conclusion, filled);
  });
}

export const hasSolver = (templateId: string) => templateId in SOLVERS;

export function solve(templateId: string, prompt: string): Solution {
  const solver = SOLVERS[templateId];
  if (!solver) throw new Error(`No independent solver for ${templateId}`);
  return solver(prompt);
}

/** The solution as an answer to a given question, matching option texts to their places. */
export function asAnswer(spec: AnswerSpec, solution: Solution): Answer {
  if (solution.kind === "expression") return { kind: "expression", latex: solution.latex };
  if (spec.kind !== "choice") throw new Error("A choice solution for a question without options");
  return {
    kind: "choice",
    selected: solution.options.map((text) => spec.options.indexOf(text)),
  };
}

/** The members written between a set's braces, as text. */
function membersOf(inside: string): string[] {
  return inside
    .split(",")
    .map((m) => m.trim())
    .filter((m) => m !== "");
}

/** Every set written out in the question, in order, the empty set included. */
function setsIn(prompt: string): string[][] {
  return [...prompt.matchAll(/\\set\{([^}]*)\}|\\varnothing/g)].map((m) =>
    m[1] === undefined ? [] : membersOf(m[1]),
  );
}

/** Every subset of a list of members, each once. */
function subsetsOf(xs: string[]): string[][] {
  const members = [...new Set(xs)];
  return from(0, 2 ** members.length - 1).map((mask) =>
    members.filter((_, i) => (mask & (1 << i)) !== 0),
  );
}

function subsetRelation(aInB: boolean, bInA: boolean): string {
  if (aInB && bInA) return "Both, so $A = B$";
  if (aInB) return "$A \\subseteq B$ only";
  if (bInA) return "$B \\subseteq A$ only";
  return "Neither";
}

/** Each member's list, L_1 to L_k, read from the question. */
function listsIn(prompt: string): Map<string, string[]> {
  return new Map(
    [...prompt.matchAll(/L_(\d+) = (?:\\set\{([^}]*)\}|\\varnothing)/g)].map((m) => [
      m[1],
      m[2] === undefined ? [] : membersOf(m[2]),
    ]),
  );
}

/**
 * Whether a member is in a set built from A and B by union, intersection and
 * complement, as written in TeX, given whether it is in A and in B.
 */
function setFormula(tex: string, inA: boolean, inB: boolean): boolean {
  const tokens = tex.match(/\\cup|\\cap|\^c|[AB()]/g) ?? [];
  let at = 0;
  const atom = (): boolean => {
    const t = tokens[at++];
    let value: boolean;
    if (t === "(") {
      value = expr();
      if (tokens[at++] !== ")") throw new Error(`Unbalanced: ${tex}`);
    } else if (t === "A" || t === "B") value = t === "A" ? inA : inB;
    else throw new Error(`Unexpected ${t} in: ${tex}`);
    while (tokens[at] === "^c") {
      at++;
      value = !value;
    }
    return value;
  };
  const expr = (): boolean => {
    let value = atom();
    while (tokens[at] === "\\cup" || tokens[at] === "\\cap") {
      const op = tokens[at++];
      const next = atom();
      value = op === "\\cup" ? value || next : value && next;
    }
    return value;
  };
  const value = expr();
  if (at !== tokens.length) throw new Error(`Left over in: ${tex}`);
  return value;
}

/** Every pair (a, b) with a and b from 1 to n. */
function pairsOn(n: number): Array<[number, number]> {
  return from(1, n).flatMap((a) => from(1, n).map((b): [number, number] => [a, b]));
}

/** The pairs written out in a stretch of TeX, such as (1, 2), (2, 3), in order. */
function pairsIn(tex: string): Array<[number, number]> {
  return [...tex.matchAll(/\((\d+), (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
}

/** What "a R b" means, read from the words of the question. */
function ruleIn(says: string): (a: number, b: number) => boolean {
  const sum = /^\$a \+ b = (\d+)\$$/.exec(says);
  if (sum) return (a, b) => a + b === Number(sum[1]);
  const rules: Record<string, (a: number, b: number) => boolean> = {
    "$a \\mid b$": (a, b) => b % a === 0,
    "$a < b$": (a, b) => a < b,
    "$a \\le b$": (a, b) => a <= b,
    "$a + b$ is even": (a, b) => (a + b) % 2 === 0,
    "$|a - b| = 1$": (a, b) => a - b === 1 || b - a === 1,
    "$b = 2a$": (a, b) => b === a + a,
  };
  if (!(says in rules)) throw new Error(`Unknown relation: ${says}`);
  return rules[says];
}

/** A relation on 1 to 4 as the set of its pairs "a,b", the whole diagonal included where it says so. */
function relationOnFour(prompt: string): Set<string> {
  const R = new Set(pairsIn(prompt).map(([a, b]) => `${a},${b}`));
  if (/every pair \$\(a, a\)\$/.test(prompt)) for (const a of from(1, 4)) R.add(`${a},${a}`);
  return R;
}

/** Whether a relation on 1 to 4 is reflexive, symmetric and transitive, checked pair by pair. */
function threeProperties(R: Set<string>) {
  const four = from(1, 4);
  const has = (a: number, b: number) => R.has(`${a},${b}`);
  return {
    reflexive: four.every((a) => has(a, a)),
    symmetric: four.every((a) => four.every((b) => !has(a, b) || has(b, a))),
    transitive: four.every((a) =>
      four.every((b) => four.every((c) => !(has(a, b) && has(b, c)) || has(a, c))),
    ),
  };
}

/** How many functions from m inputs to n outputs pass a test, each tried in turn as the list of its outputs. */
function countFunctions(m: number, n: number, keep: (outputs: number[]) => boolean): number {
  const outputs = new Array<number>(m).fill(0);
  let count = 0;
  const visit = (i: number) => {
    if (i === m) {
      if (keep(outputs)) count++;
      return;
    }
    for (let v = 0; v < n; v++) {
      outputs[i] = v;
      visit(i + 1);
    }
  };
  visit(0);
  return count;
}
