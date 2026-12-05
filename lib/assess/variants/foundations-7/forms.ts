/**
 * Generators for Foundations 7's short truth-table method and the
 * contrapositive. Like ./logic, each works out its answer with the
 * sentences' own truth functions (./sentences) or by counting multiples,
 * so the independent solvers, which parse the question, check it from
 * outside.
 */
import type { Rng } from "../random";
import type { Generator } from "../types";
import { choose, integer } from "../foundations-1/shared";
import {
  and,
  draw,
  implies,
  lettersOf,
  literal,
  NAMES,
  neg,
  or,
  sentence,
  visible,
  worldWords,
  worlds,
  type Name,
  type Sentence,
} from "./sentences";

const tex = (s: Sentence) => `$${s.tex}$`;
const fits = (...ss: Sentence[]) => ss.every((s) => visible(s.tex) <= 30);
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
const opposite = (s: Sentence) => (s.top === "not" ? s.parts[0] : neg(s));
const someNames = (rng: Rng, k: number) => (rng.shuffle(NAMES).slice(0, k) as Name[]).sort();

/** "$A$ and $B$", or "$A$, $B$ and $C$". */
const texList = (ss: Sentence[]) =>
  ss.length === 1 ? tex(ss[0]) : `${ss.slice(0, -1).map(tex).join(", ")} and ${tex(ss.at(-1)!)}`;

// ---------------------------------------------------------------------------
// The short truth-table method

const SHORT_VERDICTS = [
  "A clash in every case: the argument is valid",
  "A row with no clash: the argument is invalid",
  "A row with no clash: the argument is valid",
  "A clash in one case: the argument is invalid",
];

/** A conclusion false in exactly one row of its letters, so making it false fixes both. */
function forcingConclusion(rng: Rng, x: Name, y: Name): Sentence {
  const a = literal(x, rng.next() < 0.25);
  const b = literal(y, rng.next() < 0.25);
  const k = rng.int(0, 2);
  return k === 0 ? implies(a, b) : k === 1 ? or(a, b) : neg(and(a, b));
}

type ShortArgument = { premises: Sentence[]; conclusion: Sentence };

const counterexamples = ({ premises, conclusion }: ShortArgument) =>
  worlds(lettersOf(...premises, conclusion)).filter(
    (w) => premises.every((p) => p.value(w)) && !conclusion.value(w),
  );

export const SHORT_TABLE: Record<string, Generator> = {
  "f7.short-table.verdict": {
    version: "1",
    make(rng) {
      const wantValid = rng.next() < 0.5;
      const arg = draw(
        (): ShortArgument & { names: Name[] } => {
          const names = someNames(rng, rng.int(3, 4));
          const [x, y] = rng.shuffle(names).slice(0, 2);
          return {
            names,
            conclusion: forcingConclusion(rng, x, y),
            premises: Array.from({ length: rng.int(2, 3) }, () => sentence(rng, names, 1)),
          };
        },
        (a) => {
          const used = lettersOf(...a.premises, a.conclusion);
          if (used.length !== a.names.length || !fits(...a.premises, a.conclusion)) return false;
          // Every premise can be true at once, so a clash is about the argument.
          const premised = worlds(used).some((w) => a.premises.every((p) => p.value(w)));
          return premised && (counterexamples(a).length === 0) === wantValid;
        },
      );
      const { premises, conclusion } = arg;
      const used = lettersOf(...premises, conclusion);
      const falsified = worlds(conclusion.letters).filter((w) => !conclusion.value(w));
      const forced = worldWords(falsified[0], conclusion.letters);
      const solution = wantValid
        ? `**A clash in every case: valid.** Making ${tex(conclusion)} false forces ${forced}. Whatever the other letters are, some premise is then false, so no row has every premise true and the conclusion false.`
        : `**A row with no clash: invalid.** Making ${tex(conclusion)} false forces ${forced}. The row with ${worldWords(counterexamples(arg)[0], used)} makes every premise true and the conclusion false: a counterexample.`;
      return {
        prompt: `Use the short truth-table method on the argument with premises ${texList(premises)} and conclusion ${tex(conclusion)}. What does it find?`,
        answer: choose(SHORT_VERDICTS, wantValid ? SHORT_VERDICTS[0] : SHORT_VERDICTS[1]),
        hints: [
          "Make the conclusion false first. What does that force, and what do the premises then need?",
        ],
        solution,
        params: { argument: [...premises, conclusion].map((s) => s.tex).join(" ; ") },
      };
    },
  },

  "f7.short-table.forced": {
    version: "1",
    make(rng) {
      const s = draw(
        () => sentence(rng, someNames(rng, rng.int(3, 4)), rng.int(2, 3)),
        (s) => {
          const n = worlds(s.letters).filter((w) => !s.value(w)).length;
          return n > 0 && n < 2 ** s.letters.length && fits(s);
        },
      );
      const falsified = worlds(s.letters).filter((w) => !s.value(w));
      const fixed = s.letters.filter((n) => falsified.every((w) => w[n] === falsified[0][n]));
      const k = fixed.length;
      const which =
        k === 0
          ? "no letter has the same value in all of them, so the method would have to split into cases"
          : `${worldWords(falsified[0], fixed)} in every one of them`;
      return {
        prompt: `How many letters of ${tex(s)} have their value fixed by making it false?`,
        answer: integer(k),
        hints: [
          "Find the rows where it is false. Which letters have the same value in every one of them?",
        ],
        solution: `It is false in $${falsified.length}$ of its $${2 ** s.letters.length}$ rows, with ${which}. So $${k}$ ${plural(k, "letter is", "letters are")} fixed.`,
        params: { sentence: s.tex },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// The contrapositive and the converse

const FORM_OPTIONS = ["Its contrapositive", "Its converse", "Its inverse", "Its negation"];

const FORMS = ["conditional", "converse", "inverse", "contrapositive"] as const;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export const CONTRAPOSITIVE: Record<string, Generator> = {
  "f7.contrapositive.which-form": {
    version: "1",
    make(rng) {
      const [a, b] = rng.shuffle(someNames(rng, 2)).map((n) => literal(n, rng.next() < 0.35));
      const base = implies(a, b);
      const k = rng.int(0, 3);
      const shown = [
        implies(opposite(b), opposite(a)),
        implies(b, a),
        implies(opposite(a), opposite(b)),
        and(a, opposite(b)),
      ][k];
      const why = [
        `It swaps the parts and negates each: the negation of ${tex(b)} is ${tex(opposite(b))}, and of ${tex(a)} is ${tex(opposite(a))}. It is equivalent to the original.`,
        "It swaps the parts and negates neither, so it can differ from the original.",
        "It negates both parts and keeps their order. It agrees with the converse, not with the original.",
        `It is the antecedent with the negation of the consequent, which is exactly how ${tex(base)} fails.`,
      ][k];
      return {
        prompt: `Relative to the conditional ${tex(base)}, what is ${tex(shown)}?`,
        answer: choose(FORM_OPTIONS, FORM_OPTIONS[k]),
        hints: [
          "Has it swapped the parts, negated them, or both? The negation of a negated letter is the letter.",
        ],
        solution: `**${FORM_OPTIONS[k]}.** ${why}`,
        params: { base: base.tex, shown: shown.tex },
      };
    },
  },

  "f7.contrapositive.numbers": {
    version: "1",
    make(rng) {
      const { a, b } = draw(
        () => ({
          a: rng.pick([2, 3, 4, 5, 6, 8, 9, 10, 12]),
          b: rng.pick([2, 3, 4, 5, 6, 8, 9, 10]),
        }),
        ({ a, b }) => a !== b,
      );
      const n = rng.pick([20, 24, 30, 36, 40, 50, 60]);
      const form = rng.pick(FORMS);
      const lcm = (a * b) / gcd(a, b);
      // The conditional and its contrapositive fail where n is a multiple of a and not of b;
      // the converse and the inverse where it is a multiple of b and not of a.
      const [p, q] = form === "conditional" || form === "contrapositive" ? [a, b] : [b, a];
      const [all, both] = [Math.floor(n / p), Math.floor(n / lcm)];
      const k = all - both;
      const is = (x: number) => `$n$ is a multiple of $${x}$`;
      const isNot = (x: number) => `$n$ is not a multiple of $${x}$`;
      const stated = {
        conditional: `"if ${is(a)}, then ${is(b)}"`,
        converse: `"if ${is(b)}, then ${is(a)}"`,
        inverse: `"if ${isNot(a)}, then ${isNot(b)}"`,
        contrapositive: `"if ${isNot(b)}, then ${isNot(a)}"`,
      }[form];
      return {
        prompt: `For how many whole numbers $n$ from $1$ to $${n}$ is ${form === "conditional" ? "the conditional" : `the ${form} of`} "if ${is(a)}, then ${is(b)}" false?`,
        answer: integer(k),
        hints: [
          "Write it out first. A conditional is false only when its antecedent is true and its consequent false.",
        ],
        solution: `The ${form} is ${stated}. It is false exactly when $n$ is a multiple of $${p}$ and not of $${q}$. Up to $${n}$ there are $${all}$ multiples of $${p}$, and $${both}$ of them are multiples of $${q}$ too, being multiples of $${lcm}$. So it is false for $${all} - ${both} = ${k}$ ${plural(k, "number", "numbers")}.`,
        params: { a, b, n, form },
      };
    },
  },
};
