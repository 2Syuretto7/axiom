/**
 * Generators for Foundations 7: truth tables, the conditional and the
 * biconditional, tautologies, the table test of validity, equivalence and
 * negation. Each builds its sentences with their own truth functions
 * (./sentences) and counts rows itself, so the independent solvers, which
 * parse the question and use the library's truth tables, check it from
 * outside.
 *
 * Symbolising has none: every quick question there turns English into
 * symbols or reads symbols back into English (FEWER_GENERATORS).
 */
import type { Rng } from "../random";
import type { Generator } from "../types";
import { choose, each, integer } from "../foundations-1/shared";
import {
  and,
  draw,
  iff,
  implies,
  kindOf,
  letter,
  lettersOf,
  literal,
  NAMES,
  neg,
  or,
  rowWords,
  sameColumn,
  sentence,
  visible,
  worldWords,
  worlds,
  type Name,
  type Sentence,
  type World,
} from "./sentences";

/** The widest a formula may be and still fit one line of a phone. */
const WIDE = 30;
const fits = (...ss: Sentence[]) => ss.every((s) => visible(s.tex) <= WIDE);

const tex = (s: Sentence) => `$${s.tex}$`;

/** Its negation, without a double negation: the opposite of $\neg P$ is $P$. */
const opposite = (s: Sentence) => (s.top === "not" ? s.parts[0] : neg(s));

/** Letters, some negated, one for each name. */
const literals = (rng: Rng, names: readonly Name[], chance = 0.3) =>
  names.map((n) => literal(n, rng.next() < chance));

/** Some of the five letters, in alphabetical order. */
const someNames = (rng: Rng, k: number) => (rng.shuffle(NAMES).slice(0, k) as Name[]).sort();

/** "in no row", "in every row", "in row $3$", "in rows $2$ and $6$". */
function inRows(ns: number[], total: number): string {
  if (ns.length === 0) return "in no row";
  if (ns.length === total) return "in every row";
  return `in ${rowWords(ns)}`;
}

const rowsOf = (s: Sentence, names: readonly Name[], want = true) =>
  worlds(names).flatMap((w, i) => (s.value(w) === want ? [i + 1] : []));

const ORDINAL = ["first", "second", "third", "fourth"] as const;

/** "first", "first and third", "first, second and fourth". */
function ordinals(is: number[]): string {
  const words = is.map((i) => ORDINAL[i]);
  return words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

const numbered = (ss: Sentence[]) => ss.map((s, i) => `${i + 1}. ${tex(s)}`).join("\n");

/** A row, over the given letters, where a test holds. */
const rowWhere = (names: readonly Name[], test: (w: World) => boolean) => worlds(names).find(test)!;

/** A literal, or two literals of different letters joined by "and" or "or". */
function side(rng: Rng, names: readonly Name[]): Sentence {
  if (rng.next() < 0.45) return literal(rng.pick(names), rng.next() < 0.3);
  const [x, y] = rng.shuffle(names).slice(0, 2);
  return (rng.next() < 0.5 ? and : or)(literal(x, rng.next() < 0.3), literal(y, rng.next() < 0.3));
}

const PQR: readonly Name[] = ["P", "Q", "R"];
const NUMBER_WORDS = ["", "one", "two", "three", "four", "five"] as const;

// ---------------------------------------------------------------------------
// Truth tables

const MAIN: Record<"not" | "and" | "or" | "implies", string> = {
  not: "$\\neg$",
  and: "$\\land$",
  or: "$\\lor$",
  implies: "$\\to$",
};
const MAIN_OPTIONS = ["$\\neg$", "$\\land$", "$\\lor$", "$\\to$"];
const INNER = ["and", "or", "implies"] as const;

/** A literal, or a negated or bare bracket of two literals. */
function part(rng: Rng, names: readonly Name[]): Sentence {
  if (rng.next() < 0.4) return literal(rng.pick(names), rng.next() < 0.3);
  const [x, y] = rng.shuffle(names).slice(0, 2);
  const s = (
    { and, or, implies } as Record<(typeof INNER)[number], (a: Sentence, b: Sentence) => Sentence>
  )[rng.pick(INNER)](literal(x, rng.next() < 0.25), literal(y, rng.next() < 0.25));
  return rng.next() < 0.35 ? neg(s) : s;
}

const bracketed = (s: Sentence) => s.top === "not" && s.parts[0].binary;

export const TRUTH_TABLES: Record<string, Generator> = {
  "f7.truth-tables.main": {
    version: "1",
    make(rng) {
      const top = rng.pick(["not", "and", "or", "implies"] as const);
      const names = someNames(rng, rng.int(2, 3));
      const joinWith = (k: (typeof INNER)[number]) => ({ and, or, implies })[k];
      const s = draw(
        () => {
          if (top === "not") {
            const inner = joinWith(rng.pick(INNER))(part(rng, names), part(rng, names));
            return neg(inner);
          }
          return joinWith(top)(part(rng, names), part(rng, names));
        },
        (s) => {
          const core = s.top === "not" ? s.parts[0] : s;
          return (
            fits(s) &&
            core.parts[0].tex !== core.parts[1].tex &&
            core.parts.some((p) => p.top !== "letter")
          );
        },
      );
      const symbol = MAIN[top];
      let solution: string;
      if (top === "not") {
        solution = `**${symbol}.** The $\\neg$ stands before a bracket that holds all the rest, $${s.parts[0].tex}$, so negating that is the last step.`;
      } else {
        const [a, b] = s.parts;
        solution = `**${symbol}.** The sentence joins ${tex(a)} and ${tex(b)} with ${symbol}, and that is the last step.`;
        if (bracketed(a) || bracketed(b)) {
          solution += " A $\\neg$ reaches only as far as the bracket after it.";
        }
      }
      return {
        prompt: `What is the main connective of ${tex(s)}?`,
        answer: choose(MAIN_OPTIONS, symbol),
        hints: [
          "Which connective was added in the last step of building the sentence?",
          "A $\\neg$ applies only to what comes straight after it: a letter, or a whole bracket.",
        ],
        solution,
        params: { s: s.tex },
      };
    },
  },

  "f7.truth-tables.rows": {
    version: "1",
    make(rng) {
      const k = rng.int(2, 5);
      const names = someNames(rng, k);
      const size = k - 1 + rng.int(0, 1);
      const s = draw(
        () => sentence(rng, names, size),
        (s) => s.letters.length === k && fits(s),
      );
      const rows = 2 ** k;
      const twice = names.filter((n) => (s.tex.match(new RegExp(n, "g")) ?? []).length > 1);
      const repeat =
        twice.length === 0
          ? ""
          : twice.length === 1
            ? ` That $${twice[0]}$ appears more than once makes no difference.`
            : ` That ${each(twice)} appear more than once makes no difference.`;
      return {
        prompt: `How many rows does the truth table of ${tex(s)} have?`,
        answer: integer(rows),
        hints: [
          "Count the different letters, not how often they appear.",
          "Each new letter doubles the number of rows.",
        ],
        solution: `The sentence has ${NUMBER_WORDS[k]} different letters, ${each(names)}, so its table has $2^${k} = ${rows}$ rows.${repeat}`,
        params: { s: s.tex },
      };
    },
  },

  "f7.truth-tables.row-number": {
    version: "1",
    make(rng) {
      const m = rng.int(2, 4);
      const names = someNames(rng, m);
      const w: World = {};
      for (const n of names) w[n] = rng.next() < 0.5;
      const span = (lo: number, hi: number) =>
        lo === hi
          ? `row $${lo}$`
          : hi === lo + 1
            ? `rows $${lo}$ and $${hi}$`
            : `rows $${lo}$ to $${hi}$`;
      let [lo, hi] = [1, 2 ** m];
      const steps = names.map((n, i) => {
        const half = (hi - lo + 1) / 2;
        if (w[n]) hi = lo + half - 1;
        else lo = lo + half;
        const said = `$${n}$ is ${w[n] ? "true" : "false"} in ${span(lo, hi)}.`;
        return i === 0 ? said : `Among those, ${said}`;
      });
      const half = 2 ** (m - 1);
      return {
        prompt: `In the standard order for ${each(names)}, which row makes ${worldWords(w, names)}?`,
        answer: integer(lo),
        hints: [
          `$${names[0]}$ is true in ${span(1, half)} and false in ${span(half + 1, 2 * half)}. Within each half, the next letter does the same.`,
        ],
        solution: `${steps.join(" ")} So it is row $${lo}$.`,
        params: { names: names.join(""), row: lo },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// The conditional and the biconditional

/** A sentence of two sides over P, Q and R that mentions all three. */
function overThree(rng: Rng, joinWith: (a: Sentence, b: Sentence) => Sentence) {
  return draw(
    () => {
      const a = side(rng, PQR);
      const b = side(rng, PQR);
      return { a, b, f: joinWith(a, b) };
    },
    ({ a, b, f }) => a.tex !== b.tex && f.letters.length === 3 && fits(f),
  );
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const UP_TO = [20, 24, 30, 36, 40, 48, 50, 60] as const;

/** Two different divisors and a limit, with a handful of multiples of each. */
function multiples(rng: Rng, both: boolean) {
  return draw(
    () => ({ a: rng.int(2, 9), b: rng.int(2, 9), n: rng.pick(UP_TO) }),
    ({ a, b, n }) =>
      a !== b &&
      Math.floor(n / a) >= 2 &&
      Math.floor(n / a) <= 12 &&
      (!both || (Math.floor(n / b) >= 2 && Math.floor(n / b) <= 12)),
  );
}

export const CONDITIONAL: Record<string, Generator> = {
  "f7.conditional.false-rows": {
    version: "1",
    make(rng) {
      const { a, b, f } = overThree(rng, implies);
      const at = rowsOf(a, PQR);
      const bf = rowsOf(b, PQR, false);
      const both = at.filter((r) => bf.includes(r));
      const k = both.length;
      const end =
        k === 0
          ? `They never happen in the same row, so it is false in $0$ rows.`
          : `Both happen ${inRows(both, 8)}, so it is false in $${k}$ ${plural(k, "row", "rows")}.`;
      return {
        prompt: `In how many of its eight rows is ${tex(f)} false?`,
        answer: integer(k),
        hints: [
          "A conditional is false only when its antecedent is true and its consequent false.",
        ],
        solution: `It is false where ${tex(a)} is true and ${tex(b)} is false. ${tex(a)} is true ${inRows(at, 8)}, and ${tex(b)} is false ${inRows(bf, 8)}. ${end}`,
        params: { f: f.tex },
      };
    },
  },

  "f7.conditional.numbers": {
    version: "1",
    make(rng) {
      const { a, b, n } = multiples(rng, false);
      const many = Math.floor(n / a);
      const l = lcm(a, b);
      const shared = Math.floor(n / l);
      const k = many - shared;
      let solution: string;
      if (l === a) {
        solution = `Every multiple of $${a}$ is a multiple of $${b}$, so no number from $1$ to $${n}$ makes it false: the answer is $0$. Each number either keeps the promise or never tests it.`;
      } else if (shared === 0) {
        solution = `Only a multiple of $${a}$ that is not a multiple of $${b}$ makes it false. Up to $${n}$ there are $${many}$ multiples of $${a}$, and none of them is a multiple of $${b}$, since the first number that is both is $${l}$. So all $${k}$ make it false.`;
      } else {
        solution = `Only a multiple of $${a}$ that is not a multiple of $${b}$ makes it false. Up to $${n}$ there are $${many}$ multiples of $${a}$. Those that are multiples of $${b}$ too are the multiples of $${l}$, and there ${shared === 1 ? "is just $1$" : `are $${shared}$`}. So $${many} - ${shared} = ${k}$ numbers make the conditional false.`;
      }
      return {
        prompt: `For how many whole numbers $n$ from $1$ to $${n}$ is "if $n$ is a multiple of $${a}$, then $n$ is a multiple of $${b}$" false?`,
        answer: integer(k),
        hints: [
          `Only a multiple of $${a}$ that is not a multiple of $${b}$ makes it false. Every other number keeps it.`,
        ],
        solution,
        params: { a, b, n },
      };
    },
  },
};

export const BICONDITIONAL: Record<string, Generator> = {
  "f7.biconditional.numbers": {
    version: "1",
    make(rng) {
      const { a, b, n } = multiples(rng, true);
      const [x, y] = [Math.floor(n / a), Math.floor(n / b)];
      const l = lcm(a, b);
      const z = Math.floor(n / l);
      const [p, q] = [x - z, y - z];
      return {
        prompt: `For how many whole numbers $n$ from $1$ to $${n}$ is "$n$ is a multiple of $${a}$ if and only if $n$ is a multiple of $${b}$" false?`,
        answer: integer(p + q),
        hints: [
          `It is false when exactly one side is true. Count the multiples of $${a}$ that are not multiples of $${b}$, and the other way round.`,
        ],
        solution: `Up to $${n}$ there are $${x}$ multiples of $${a}$, $${y}$ multiples of $${b}$, and $${z}$ multiples of both, the multiples of $${l}$. So $${x} - ${z} = ${p}$ ${plural(p, "number is a multiple", "numbers are multiples")} of $${a}$ only and $${y} - ${z} = ${q}$ ${plural(q, "is a multiple", "are multiples")} of $${b}$ only. The biconditional is false for those $${p} + ${q} = ${p + q}$.`,
        params: { a, b, n },
      };
    },
  },

  "f7.biconditional.true-rows": {
    version: "1",
    make(rng) {
      const { a, b, f } = overThree(rng, iff);
      const at = rowsOf(a, PQR);
      const bt = rowsOf(b, PQR);
      const tt = at.filter((r) => bt.includes(r));
      const ff = rowsOf(a, PQR, false).filter((r) => !bt.includes(r));
      const k = tt.length + ff.length;
      return {
        prompt: `In how many of its eight rows is ${tex(f)} true?`,
        answer: integer(k),
        hints: [`It is true where ${tex(a)} and ${tex(b)} agree.`],
        solution: `It is true where its two sides agree. ${tex(a)} is true ${inRows(at, 8)}, and ${tex(b)} is true ${inRows(bt, 8)}. Both are true ${inRows(tt, 8)}, and both are false ${inRows(ff, 8)}. That is $${k}$ ${plural(k, "row", "rows")}.`,
        params: { f: f.tex },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Tautologies

type Schema = (a: Sentence, b: Sentence) => Sentence;

const TAUTOLOGY: Schema[] = [
  (a) => or(a, opposite(a)),
  (a) => implies(a, a),
  (a, b) => implies(and(a, b), a),
  (a, b) => implies(a, or(a, b)),
  (a, b) => implies(a, implies(b, a)),
  (a, b) => or(implies(a, b), implies(b, a)),
  (a) => neg(and(a, opposite(a))),
  (a, b) => implies(and(a, implies(a, b)), b),
  (a, b) => iff(and(a, b), and(b, a)),
  (a, b) => or(a, implies(a, b)),
];

const CONTRADICTION: Schema[] = [
  (a) => and(a, opposite(a)),
  (a) => iff(a, opposite(a)),
  (a) => neg(or(a, opposite(a))),
  (a, b) => and(and(a, b), opposite(a)),
  (a, b) => neg(implies(a, or(a, b))),
  (a, b) => and(implies(a, b), and(a, opposite(b))),
];

/** Contingent sentences that look like the tautologies above. */
const NEAR_MISS: Schema[] = [
  (a, b) => implies(or(a, b), a),
  (a, b) => implies(a, and(a, b)),
  (a, b) => implies(implies(a, b), implies(b, a)),
  (a, b) => or(a, opposite(b)),
  (a, b) => iff(a, b),
  (a, b) => implies(and(implies(a, b), b), a),
  (a, b) => implies(and(implies(a, b), opposite(a)), opposite(b)),
  (a, b) => and(a, implies(a, b)),
];

const KIND_OPTIONS = [
  "A tautology",
  "A contradiction",
  "Contingent",
  "It depends on what the letters say",
];

/** Two literals of different letters. */
function pair(rng: Rng): [Sentence, Sentence] {
  const [x, y] = someNames(rng, 2);
  const [a, b] = rng.next() < 0.5 ? [x, y] : [y, x];
  return [literal(a, rng.next() < 0.25), literal(b, rng.next() < 0.25)];
}

function fromSchemas(rng: Rng, schemas: Schema[]): Sentence {
  return draw(
    () => rng.pick(schemas)(...pair(rng)),
    (s) => fits(s),
  );
}

/** Why a sentence is the kind it is, from its own rows. */
function kindReason(s: Sentence): string {
  const names = s.letters;
  const n = 2 ** names.length;
  const kind = kindOf(s);
  if (kind === "tautology") {
    return `No row of its table makes it false: it is true in all $${n}$ rows, whatever the letters say.`;
  }
  if (kind === "contradiction") {
    return `No row of its table makes it true: it is false in all $${n}$ rows, whatever the letters say.`;
  }
  const yes = rowWhere(names, (w) => s.value(w));
  const no = rowWhere(names, (w) => !s.value(w));
  return `It is true in the row with ${worldWords(yes, names)}, and false in the row with ${worldWords(no, names)}.`;
}

export const TAUTOLOGIES: Record<string, Generator> = {
  "f7.tautologies.kind": {
    version: "1",
    make(rng) {
      const pool = rng.pick([TAUTOLOGY, CONTRADICTION, NEAR_MISS]);
      const s = fromSchemas(rng, pool);
      const kind = kindOf(s);
      const right =
        kind === "tautology"
          ? "A tautology"
          : kind === "contradiction"
            ? "A contradiction"
            : "Contingent";
      return {
        prompt: `Is ${tex(s)} a tautology, a contradiction, or contingent?`,
        answer: choose(KIND_OPTIONS, right),
        hints: ["Look for a row that makes it false, and for one that makes it true."],
        solution: `**${right}.** ${kindReason(s)}`,
        params: { s: s.tex },
      };
    },
  },

  "f7.tautologies.count": {
    version: "1",
    make(rng) {
      const ss = draw(
        () =>
          Array.from({ length: 4 }, () => {
            const r = rng.next();
            return fromSchemas(rng, r < 0.55 ? TAUTOLOGY : r < 0.85 ? NEAR_MISS : CONTRADICTION);
          }),
        (ss) => new Set(ss.map((s) => s.tex)).size === 4,
      );
      const yes = ss.flatMap((s, i) => (kindOf(s) === "tautology" ? [i] : []));
      const k = yes.length;
      const parts: string[] = [];
      if (k > 0) {
        parts.push(
          `The ${ordinals(yes)} ${plural(k, "is a tautology", "are tautologies")}: no row makes ${plural(k, "it", "them")} false.`,
        );
      }
      ss.forEach((s, i) => {
        if (yes.includes(i)) return;
        const w = rowWhere(s.letters, (w) => !s.value(w));
        parts.push(`The ${ORDINAL[i]} is false in the row with ${worldWords(w, s.letters)}.`);
      });
      parts.push(`So $${k}$ ${plural(k, "is a tautology", "are tautologies")}.`);
      return {
        prompt: `How many of these four sentences are tautologies?\n\n${numbered(ss)}`,
        answer: integer(k),
        hints: ["For each, hunt for a row that makes it false."],
        solution: parts.join(" "),
        params: { ss: ss.map((s) => s.tex).join(" ; ") },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// The table test

type Form = {
  make(x: Sentence, y: Sentence, z: Sentence): [Sentence, Sentence, Sentence];
  /** How many of x, y and z it uses. */
  uses: 2 | 3;
  valid: boolean;
  name?: string;
};

const FORMS: Form[] = [
  { uses: 2, valid: true, make: (x, y) => [implies(x, y), x, y] },
  { uses: 2, valid: true, make: (x, y) => [implies(x, y), opposite(y), opposite(x)] },
  {
    uses: 2,
    valid: false,
    name: "affirming the consequent",
    make: (x, y) => [implies(x, y), y, x],
  },
  {
    uses: 2,
    valid: false,
    name: "denying the antecedent",
    make: (x, y) => [implies(x, y), opposite(x), opposite(y)],
  },
  { uses: 2, valid: true, make: (x, y) => [or(x, y), opposite(x), y] },
  { uses: 2, valid: false, make: (x, y) => [or(x, y), x, opposite(y)] },
  { uses: 2, valid: true, make: (x, y) => [iff(x, y), y, x] },
  { uses: 2, valid: false, make: (x, y) => [iff(x, y), opposite(x), y] },
  { uses: 2, valid: true, make: (x, y) => [neg(and(x, y)), x, opposite(y)] },
  { uses: 2, valid: false, make: (x, y) => [neg(and(x, y)), opposite(x), y] },
  { uses: 3, valid: true, make: (x, y, z) => [implies(x, y), implies(y, z), implies(x, z)] },
  { uses: 3, valid: false, make: (x, y, z) => [implies(x, y), implies(y, z), implies(z, x)] },
  { uses: 3, valid: true, make: (x, y, z) => [or(x, y), implies(y, z), or(x, z)] },
  { uses: 3, valid: false, make: (x, y, z) => [or(x, y), implies(x, z), z] },
];

const VERDICTS = [
  "Valid: no row has true premises and a false conclusion",
  "Invalid: some row has true premises and a false conclusion",
  "Valid, because the conclusion is true in some row",
  "Invalid, because a premise is false in some row",
];

type Argument = { premises: [Sentence, Sentence]; conclusion: Sentence; form: Form };

const argumentWords = ({ premises: [p, q], conclusion: c }: Argument) =>
  `premises ${tex(p)} and ${tex(q)} and conclusion ${tex(c)}`;

/** The rows, over the argument's letters, with both premises true, and the counterexamples among them. */
function tableOf({ premises: [p, q], conclusion: c }: Argument) {
  const names = lettersOf(p, q, c);
  const all = worlds(names);
  const premised = all.flatMap((w, i) => (p.value(w) && q.value(w) ? [i + 1] : []));
  const counter = premised.filter((r) => !c.value(all[r - 1]));
  return { names, all, premised, counter };
}

/** An argument of one of the forms, over literals of different letters. */
function argument(rng: Rng, form: Form, names: readonly Name[]): Argument {
  return draw(
    () => {
      const [x, y, z] = literals(rng, rng.shuffle(names).slice(0, 3), 0.25);
      const [p, q, c] = form.make(x, y, z);
      return { premises: [p, q] as [Sentence, Sentence], conclusion: c, form };
    },
    ({ premises: [p, q], conclusion: c }) => fits(p, q, c),
  );
}

/** As above, but one of x and y may be two literals joined, so that all of P, Q and R appear. */
function argumentOverThree(rng: Rng, form: Form): Argument {
  if (form.uses === 3) return argument(rng, form, PQR);
  return draw(
    () => {
      const [m, n, o] = rng.shuffle(PQR);
      const joined = (rng.next() < 0.5 ? and : or)(
        literal(n, rng.next() < 0.25),
        literal(o, rng.next() < 0.25),
      );
      const single = literal(m, rng.next() < 0.25);
      const [x, y] = rng.next() < 0.5 ? [single, joined] : [joined, single];
      const [p, q, c] = form.make(x, y, letter("P"));
      return { premises: [p, q] as [Sentence, Sentence], conclusion: c, form };
    },
    ({ premises: [p, q], conclusion: c }) => fits(p, q, c) && lettersOf(p, q, c).length === 3,
  );
}

export const TABLE_TEST: Record<string, Generator> = {
  "f7.table-test.verdict": {
    version: "1",
    make(rng) {
      const form = rng.pick(FORMS);
      const names = someNames(rng, form.uses === 3 ? 3 : rng.int(2, 3));
      const arg = argument(rng, form, names);
      const { names: used, all, premised, counter } = tableOf(arg);
      const c = arg.conclusion;
      let solution: string;
      if (counter.length > 0) {
        const w = all[counter[0] - 1];
        solution = `**Invalid.** In the row with ${worldWords(w, used)}, both premises are true and the conclusion ${tex(c)} is false, so that row is a counterexample.`;
        if (form.name) solution += ` This is ${form.name}.`;
      } else {
        solution = `**Valid.** In the table for ${each(used)}, both premises are true only ${inRows(premised, all.length)}, and ${tex(c)} is true there too. No row is a counterexample.`;
      }
      return {
        prompt: `Test the argument with ${argumentWords(arg)} by truth table. What is the verdict?`,
        answer: choose(VERDICTS, counter.length > 0 ? VERDICTS[1] : VERDICTS[0]),
        hints: [
          "Look only at the rows where both premises are true. Is the conclusion false in any of them?",
        ],
        solution,
        params: { argument: argumentWords(arg) },
      };
    },
  },

  "f7.table-test.counter-rows": {
    version: "1",
    make(rng) {
      // Lean towards the invalid forms, so that most answers are not zero.
      const invalid = FORMS.filter((f) => !f.valid);
      const form = rng.next() < 0.65 ? rng.pick(invalid) : rng.pick(FORMS);
      const arg = argumentOverThree(rng, form);
      const { all, counter } = tableOf(arg);
      const c = arg.conclusion;
      const cf = all.flatMap((w, i) => (c.value(w) ? [] : [i + 1]));
      const k = counter.length;
      const end =
        k === 0
          ? `So $0$ rows are counterexamples, and the argument is valid.`
          : `So $${k}$ ${plural(k, "row is a counterexample", "rows are counterexamples")}.`;
      return {
        prompt: `How many rows of the table are counterexamples to the argument with ${argumentWords(arg)}?`,
        answer: integer(k),
        hints: [
          "A counterexample makes both premises true and the conclusion false. Start with the rows where the conclusion is false.",
        ],
        solution: `A counterexample makes both premises true and the conclusion false. In the table for $P$, $Q$ and $R$, ${tex(c)} is false ${inRows(cf, 8)}. Of those, both premises are true ${inRows(counter, 8)}. ${end}`,
        params: { argument: argumentWords(arg) },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Equivalence and negation

type Rewrite = (x: Sentence, y: Sentence, z: Sentence) => [Sentence, Sentence];

/** Pairs of sentences, equivalent by a law or not by a common slip. */
const PAIRS: Rewrite[] = [
  (x, y) => [implies(x, y), implies(y, x)],
  (x, y) => [implies(x, y), implies(opposite(y), opposite(x))],
  (x, y) => [implies(x, y), implies(opposite(x), opposite(y))],
  (x, y) => [implies(x, y), or(opposite(x), y)],
  (x, y) => [implies(x, y), or(x, opposite(y))],
  (x, y) => [neg(and(x, y)), and(opposite(x), opposite(y))],
  (x, y) => [neg(and(x, y)), or(opposite(x), opposite(y))],
  (x, y) => [neg(or(x, y)), or(opposite(x), opposite(y))],
  (x, y) => [neg(or(x, y)), and(opposite(x), opposite(y))],
  (x, y) => [iff(x, y), implies(x, y)],
  (x, y) => [iff(x, y), and(implies(x, y), implies(y, x))],
  (x, y) => [neg(implies(x, y)), implies(opposite(x), opposite(y))],
  (x, y) => [neg(implies(x, y)), and(x, opposite(y))],
  (x, y, z) => [and(x, or(y, z)), or(and(x, y), z)],
  (x, y, z) => [and(x, or(y, z)), or(and(x, y), and(x, z))],
  (x, y, z) => [or(x, and(y, z)), and(or(x, y), z)],
  (x, y, z) => [implies(x, implies(y, z)), implies(implies(x, y), z)],
  (x, y, z) => [implies(x, implies(y, z)), implies(and(x, y), z)],
  (x, y, z) => [implies(and(x, y), z), and(implies(x, z), implies(y, z))],
];

type Family = {
  target: (x: Sentence, y: Sentence, z: Sentence) => Sentence;
  candidates: Array<(x: Sentence, y: Sentence, z: Sentence) => Sentence>;
};

const flip = opposite;

/** Sentences to compare with a target: some equivalent to it by a law, some only alike. */
const EQUIVALENCE_FAMILIES: Family[] = [
  {
    target: (x, y) => implies(x, y),
    candidates: [
      (x, y) => or(flip(x), y),
      (x, y) => implies(flip(y), flip(x)),
      (x, y) => neg(and(x, flip(y))),
      (x, y) => implies(y, x),
      (x, y) => implies(flip(x), flip(y)),
      (x, y) => or(x, flip(y)),
      (x, y) => neg(and(flip(x), y)),
    ],
  },
  {
    target: (x, y) => neg(and(x, y)),
    candidates: [
      (x, y) => or(flip(x), flip(y)),
      (x, y) => implies(x, flip(y)),
      (x, y) => implies(y, flip(x)),
      (x, y) => and(flip(x), flip(y)),
      (x, y) => implies(flip(x), y),
      (x, y) => neg(or(x, y)),
    ],
  },
  {
    target: (x, y) => neg(or(x, y)),
    candidates: [
      (x, y) => and(flip(x), flip(y)),
      (x, y) => neg(or(y, x)),
      (x, y) => neg(implies(flip(x), y)),
      (x, y) => or(flip(x), flip(y)),
      (x, y) => neg(and(x, y)),
      (x, y) => and(flip(x), y),
    ],
  },
  {
    target: (x, y) => iff(x, y),
    candidates: [
      (x, y) => and(implies(x, y), implies(y, x)),
      (x, y) => iff(flip(x), flip(y)),
      (x, y) => iff(y, x),
      (x, y) => implies(x, y),
      (x, y) => iff(x, flip(y)),
      (x, y) => and(implies(x, y), implies(flip(x), y)),
    ],
  },
  {
    target: (x, y, z) => and(x, or(y, z)),
    candidates: [
      (x, y, z) => or(and(x, y), and(x, z)),
      (x, y, z) => and(or(y, z), x),
      (x, y, z) => or(and(x, y), z),
      (x, y, z) => and(or(x, y), or(x, z)),
      (x, y, z) => or(x, and(y, z)),
    ],
  },
  {
    target: (x, y, z) => implies(and(x, y), z),
    candidates: [
      (x, y, z) => implies(x, implies(y, z)),
      (x, y, z) => implies(y, implies(x, z)),
      (x, y, z) => implies(implies(x, y), z),
      (x, y, z) => and(implies(x, z), implies(y, z)),
      (x, y, z) => or(implies(x, z), implies(y, z)),
    ],
  },
];

/** The same for the negations of sentences, as the negation lesson pushes them in. */
const NEGATION_FAMILIES: Family[] = [
  {
    target: (x, y) => neg(implies(x, y)),
    candidates: [
      (x, y) => and(x, flip(y)),
      (x, y) => neg(or(flip(x), y)),
      (x, y) => implies(flip(x), flip(y)),
      (x, y) => implies(x, flip(y)),
      (x, y) => and(flip(x), y),
      (x, y) => and(flip(y), x),
    ],
  },
  {
    target: (x, y) => neg(and(x, y)),
    candidates: [
      (x, y) => or(flip(x), flip(y)),
      (x, y) => and(flip(x), flip(y)),
      (x, y) => implies(x, flip(y)),
      (x, y) => implies(flip(x), flip(y)),
      (x, y) => or(flip(x), y),
    ],
  },
  {
    target: (x, y) => neg(or(x, y)),
    candidates: [
      (x, y) => and(flip(x), flip(y)),
      (x, y) => or(flip(x), flip(y)),
      (x, y) => neg(implies(flip(x), y)),
      (x, y) => and(flip(x), y),
      (x, y) => implies(x, flip(y)),
    ],
  },
  {
    target: (x, y) => neg(iff(x, y)),
    candidates: [
      (x, y) => iff(x, flip(y)),
      (x, y) => iff(flip(x), y),
      (x, y) => iff(flip(x), flip(y)),
      (x, y) => or(and(x, flip(y)), and(flip(x), y)),
      (x, y) => and(or(x, y), neg(and(x, y))),
      (x, y) => and(x, flip(y)),
    ],
  },
  {
    target: (x, y, z) => neg(and(x, or(y, z))),
    candidates: [
      (x, y, z) => or(flip(x), and(flip(y), flip(z))),
      (x, y, z) => implies(x, and(flip(y), flip(z))),
      (x, y, z) => and(flip(x), or(flip(y), flip(z))),
      (x, y, z) => or(flip(x), or(flip(y), flip(z))),
      (x, y, z) => and(flip(x), and(flip(y), flip(z))),
    ],
  },
];

/** Three literals of different letters. */
const three = (rng: Rng) =>
  literals(rng, someNames(rng, 3), 0.25) as [Sentence, Sentence, Sentence];

/** A target and four different sentences from its family, with how many match it. */
function compareFour(rng: Rng, families: Family[]) {
  return draw(
    () => {
      const family = rng.pick(families);
      const [x, y, z] = three(rng);
      const target = family.target(x, y, z);
      const four = rng
        .shuffle(family.candidates)
        .slice(0, 4)
        .map((c) => c(x, y, z));
      return { target, four };
    },
    ({ target, four }) =>
      fits(target, ...four) &&
      new Set(four.map((s) => s.tex)).size === 4 &&
      four.every((s) => s.tex !== target.tex),
  );
}

function countSolution(target: Sentence, four: Sentence[]) {
  const same = four.flatMap((s, i) => (sameColumn(s, target) ? [i] : []));
  const k = same.length;
  const parts: string[] = [];
  parts.push(
    k === 0
      ? `None of them agrees with ${tex(target)} in every row.`
      : `The ${ordinals(same)} ${plural(k, "agrees", "agree")} with ${tex(target)} in every row.`,
  );
  four.forEach((s, i) => {
    if (same.includes(i)) return;
    const names = lettersOf(s, target);
    const w = rowWhere(names, (w) => s.value(w) !== target.value(w));
    parts.push(`The ${ORDINAL[i]} differs from it in the row with ${worldWords(w, names)}.`);
  });
  parts.push(`So $${k}$ ${plural(k, "is", "are")} equivalent.`);
  return { k, solution: parts.join(" ") };
}

export const EQUIVALENCE: Record<string, Generator> = {
  "f7.equivalence.differ": {
    version: "1",
    make(rng) {
      const [a, b] = draw(
        () => {
          const [x, y, z] = three(rng);
          const pair = rng.pick(PAIRS)(x, y, z);
          return rng.next() < 0.5 ? pair : ([pair[1], pair[0]] as [Sentence, Sentence]);
        },
        ([a, b]) => fits(a, b) && a.tex !== b.tex,
      );
      const names = lettersOf(a, b);
      const total = 2 ** names.length;
      const all = worlds(names);
      const differ = all.flatMap((w, i) => (a.value(w) !== b.value(w) ? [i + 1] : []));
      const k = differ.length;
      const end =
        k === 0
          ? `So they agree in every row and differ in $0$: they are equivalent.`
          : `They differ ${inRows(differ, total)}, so in $${k}$ ${plural(k, "row", "rows")}.`;
      return {
        prompt: `In how many rows of their table do ${tex(a)} and ${tex(b)} differ?`,
        answer: integer(k),
        hints: ["Find the rows where each is false, then compare."],
        solution: `Over ${each(names)} the table has $${total}$ rows. ${tex(a)} is true ${inRows(rowsOf(a, names), total)}, and ${tex(b)} is true ${inRows(rowsOf(b, names), total)}. ${end}`,
        params: { a: a.tex, b: b.tex },
      };
    },
  },

  "f7.equivalence.count": {
    version: "1",
    make(rng) {
      const { target, four } = compareFour(rng, EQUIVALENCE_FAMILIES);
      const { k, solution } = countSolution(target, four);
      return {
        prompt: `How many of these four sentences are equivalent to ${tex(target)}?\n\n${numbered(four)}`,
        answer: integer(k),
        hints: [
          `Find the rows where ${tex(target)} is false. An equivalent sentence is false in exactly those rows.`,
        ],
        solution,
        params: { target: target.tex, four: four.map((s) => s.tex).join(" ; ") },
      };
    },
  },
};

const LESS = { "<": "<", "\\le": "\\le" } as const;
type Less = keyof typeof LESS;

export const NEGATION: Record<string, Generator> = {
  "f7.negation.range": {
    version: "1",
    make(rng) {
      const top = rng.pick([20, 25, 30]);
      const a = rng.int(2, 8);
      const b = rng.int(a + 3, top - 3);
      const left = rng.pick(["<", "\\le"] as Less[]);
      const right = rng.pick(["<", "\\le"] as Less[]);
      // a < x fails when x <= a; a <= x fails when x < a.
      const low = left === "<" ? "\\le" : "<";
      const lowTop = left === "<" ? a : a - 1;
      // x <= b fails when x > b; x < b fails when x >= b.
      const high = right === "\\le" ? ">" : "\\ge";
      const highStart = right === "\\le" ? b + 1 : b;
      const lows = lowTop + 1;
      const highs = top - highStart + 1;
      const cond = `${a} ${left} x ${right} ${b}`;
      return {
        prompt: `How many whole numbers $x$ from $0$ to $${top}$ make the negation of "$${cond}$" true?`,
        answer: integer(lows + highs),
        hints: [`The negation is "$x ${low} ${a}$ or $x ${high} ${b}$". Count each part.`],
        solution: `The negation of $${cond}$ is $x ${low} ${a}$ or $x ${high} ${b}$. From $0$ to $${top}$, that is $0$ to $${lowTop}$, which is $${lows}$ numbers, and $${highStart}$ to $${top}$, which is $${highs}$. So $${lows + highs}$ numbers make it true.`,
        params: { cond, top },
      };
    },
  },

  "f7.negation.count": {
    version: "1",
    make(rng) {
      const { target, four } = compareFour(rng, NEGATION_FAMILIES);
      const { k, solution } = countSolution(target, four);
      return {
        prompt: `How many of these four sentences are equivalent to ${tex(target)}?\n\n${numbered(four)}`,
        answer: integer(k),
        hints: [
          `${tex(target)} is true exactly where the sentence inside the bracket is false. Which of these are true in exactly those rows?`,
        ],
        solution,
        params: { target: target.tex, four: four.map((s) => s.tex).join(" ; ") },
      };
    },
  },
};
