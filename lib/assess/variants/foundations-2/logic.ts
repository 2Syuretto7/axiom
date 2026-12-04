/**
 * Generators for the reasoning of Foundations 2: truth tables of
 * conditionals, the forms of deduction, and estimating from a sample.
 *
 * Some ideas have one generator or none, since their quick questions are
 * about English passages rather than numbers or formulas. Fresh versions of
 * those come from the nightly variants, which an independent pass checks:
 * - Conditionals has one: its other quick questions turn English
 *   conditionals into their converses, contrapositives and "only if" forms.
 * - Induction has one: the rest pick out an inductive argument or the
 *   evidence that refuted one, from sentences about the world.
 * - Analogy, best explanation, soundness and strength have none: every
 *   quick question there weighs an argument written in English.
 */
import type { Rng } from "../random";
import type { Generator } from "../types";
import { bin, draw, letter, literals, not, worlds, type Formula, type Letter } from "../worlds";
import { integer } from "../foundations-1/shared";
import { invalidity, validly } from "../foundations-1/logic";

/** A literal of one of the letters, or two literals of different letters joined by "and" or "or". */
function side(rng: Rng, names: Letter[]): Formula {
  if (rng.next() < 0.45) return rng.pick(literals(rng.pick(names)));
  const [x, y] = rng.shuffle(names).slice(0, 2);
  return bin(rng.pick(["and", "or"] as const), rng.pick(literals(x)), rng.pick(literals(y)));
}

const PLACES: Record<number, string> = { 4: "four", 8: "eight" };

export const LOGIC_2: Record<string, Generator> = {
  "f2.conditionals.truth-table": {
    version: "1",
    make(rng) {
      const names: Letter[] = rng.next() < 0.5 ? ["P", "Q"] : ["P", "Q", "R"];
      const { x, y } = draw(
        rng,
        () => ({ x: side(rng, names), y: side(rng, names) }),
        ({ x, y }) =>
          x.tex !== y.tex && new Set([...x.letters, ...y.letters]).size === names.length,
      );
      const f = bin("implies", x, y);
      const rows = worlds(names);
      const broken = rows.filter((w) => x.value(w) && !y.value(w)).length;
      const n = rows.length;
      const k = n - broken;
      return {
        prompt: `The truth table for $${f.tex}$ has ${PLACES[n]} rows. In how many of them is it true?`,
        answer: integer(k),
        hints: [`When is the promise "if $${x.tex}$ then $${y.tex}$" broken?`],
        solution:
          broken === 0
            ? `A conditional is false only when its first part is true and its second false. Here $${x.tex}$ is never true with $${y.tex}$ false, so the conditional is true in all $${n}$ rows.`
            : `A conditional is false only when its first part is true and its second false. $${x.tex}$ is true with $${y.tex}$ false in $${broken}$ of the $${n}$ rows, so the conditional is true in the other $${k}$.`,
        params: { f: f.tex },
      };
    },
  },

  "f2.deduction.validity-ponens": {
    version: "1",
    make(rng) {
      const [P, Q] = [letter("P"), letter("Q")];
      return validly(rng, [not(P), P, Q, bin("and", P, not(Q))], ["and", "or", "implies"], true);
    },
  },

  "f2.deduction.validity-affirm": {
    version: "1",
    make: (rng) => invalidity(rng, ["and", "or", "implies"], true),
  },

  "f2.induction.sample": {
    version: "1",
    make(rng) {
      const size = rng.pick([10, 20, 25, 40, 50, 80, 100, 200, 250, 400, 500]);
      // Every count that gives a whole percentage, other than none and all.
      const counts = Array.from({ length: size - 1 }, (_, i) => i + 1).filter(
        (k) => (100 * k) % size === 0,
      );
      const k = rng.pick(counts);
      const share = (100 * k) / size;
      const colour = rng.pick(["blue", "red", "green", "yellow", "white"]);
      return {
        prompt: `You draw $${size}$ counters from a well-mixed bag and $${k}$ are ${colour}. What is the best estimate of the share of ${colour} counters in the bag, as a percentage?`,
        answer: integer(share),
        hints: [`What share of the sample is ${colour}?`],
        solution: `$${k}$ out of $${size}$ is $${share}$ in every $100$, so the best estimate is **$${share}$ per cent**.`,
        params: { size, k, colour },
      };
    },
  },
};
