/**
 * Generators for the reading and reconstruction of Foundations 4, where a
 * quick question turns on numbers: arithmetic said aloud with two readings,
 * numerals and the numbers they name, the reasons that survive when premises
 * fall, independent sources, and a result against its comparison group.
 *
 * Some ideas have one generator or none, since their quick questions are
 * about English passages rather than numbers. Fresh versions of those come
 * from the nightly variants, which an independent pass checks:
 * - Argument mapping has one: its other quick questions read the structure
 *   of arguments written in English.
 * - Charity, hidden premises and reconstruction have none: every quick
 *   question there reads a sentence or a passage written in English.
 */
import { numberWord, type Rng } from "../random";
import type { Generator } from "../types";
import { capital, integer } from "../foundations-1/shared";

const BASES = ["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const REASONS = ["one reason", "another", "a third", "a fourth"];

/** "$4$", "$4$ and $5$", "$4$, $5$ and $6$". */
const list = (xs: number[]) =>
  xs.length === 1
    ? `$${xs[0]}$`
    : `${xs
        .slice(0, -1)
        .map((x) => `$${x}$`)
        .join(", ")} and $${xs.at(-1)}$`;

/** Group sizes of 1 to 3 premises, for 3 or 4 reasons. */
function groups(rng: Rng): number[][] {
  const out: number[][] = [];
  let next = 1;
  const reasons = rng.int(3, 4);
  for (let r = 0; r < reasons; r++) {
    const size = rng.int(1, 3);
    out.push(Array.from({ length: size }, (_, i) => next + i));
    next += size;
  }
  return out;
}

export const AMBIGUITY: Record<string, Generator> = {
  "f4.ambiguity.spoken": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 12);
      const b = rng.int(2, 12);
      const c = rng.int(2, 12);
      const adding = rng.int(0, 1) === 1;
      const addFirst = (a + b) * c;
      const multiplyFirst = a + b * c;
      const value = adding ? addFirst : multiplyFirst;
      const spoken = `${numberWord(a)} plus ${numberWord(b)} times ${numberWord(c)}`;
      return {
        prompt: `Said aloud, "${spoken}" can be read with the ${adding ? "adding" : "multiplying"} done first. What does that reading give?`,
        answer: integer(value),
        hints: [
          adding
            ? `Adding first means $(${a} + ${b}) \\times ${c}$.`
            : `Multiplying first means $${a} + (${b} \\times ${c})$.`,
        ],
        solution: adding
          ? `Adding first gives $(${a} + ${b}) \\times ${c} = ${addFirst}$. The other reading, $${a} + (${b} \\times ${c})$, gives $${multiplyFirst}$, and that is the one the order of operations picks in writing.`
          : `Multiplying first gives $${a} + (${b} \\times ${c}) = ${multiplyFirst}$, which is the reading the order of operations picks in writing. The other reading, $(${a} + ${b}) \\times ${c}$, gives $${addFirst}$.`,
        params: { a, b, c, adding: adding ? 1 : 0 },
      };
    },
  },

  "f4.ambiguity.minus": {
    version: "1",
    make(rng) {
      const b = rng.int(3, 12);
      const c = rng.int(1, b - 1);
      const a = rng.int(b + c, 30);
      const right = rng.int(0, 1) === 1;
      const leftValue = a - b - c;
      const rightValue = a - (b - c);
      const value = right ? rightValue : leftValue;
      const spoken = `${numberWord(a)} minus ${numberWord(b)} minus ${numberWord(c)}`;
      const reading = right ? `${a} - (${b} - ${c})` : `(${a} - ${b}) - ${c}`;
      return {
        prompt: `Said aloud, "${spoken}" can be read as $${reading}$. What does that reading give?`,
        answer: integer(value),
        hints: [
          right
            ? `Work out the brackets first, $${b} - ${c}$, then take that from $${a}$.`
            : `Work out $${a} - ${b}$ first, then take away $${c}$.`,
        ],
        solution: right
          ? `$${b} - ${c} = ${b - c}$, and $${a} - ${b - c} = ${rightValue}$. The other reading, $(${a} - ${b}) - ${c}$, gives $${leftValue}$, and that is the one the written convention picks.`
          : `$${a} - ${b} = ${a - b}$, and $${a - b} - ${c} = ${leftValue}$. This is the reading the written convention picks; the other, $${a} - (${b} - ${c})$, gives $${rightValue}$.`,
        params: { a, b, c, right: right ? 1 : 0 },
      };
    },
  },
};

export const USE_MENTION: Record<string, Generator> = {
  "f4.use-mention.base-names": {
    version: "1",
    make(rng) {
      for (;;) {
        const base = rng.int(2, 9);
        const length = rng.int(2, 3);
        const digits = [rng.int(1, base - 1)];
        while (digits.length < length) digits.push(rng.int(0, base - 1));
        const numeral = digits.join("");
        const places = digits.map((_, i) => base ** (length - 1 - i));
        const value = digits.reduce((sum, d, i) => sum + d * places[i], 0);
        // A numeral that happens to read the same in base ten teaches nothing.
        if (String(value) === numeral) continue;
        const terms = digits
          .map((d, i) => (places[i] === 1 ? `${d}` : `${d} \\times ${places[i]}`))
          .join(" + ");
        return {
          prompt: `In base ${BASES[base]}, which number does the numeral "${numeral}" name? Give it in base ten.`,
          answer: integer(value),
          hints: [
            `In base ${BASES[base]}, each place is worth ${base} times the place to its right.`,
          ],
          solution: `In base ${BASES[base]}, "${numeral}" names $${terms} = ${value}$. The same marks name ${numeral} in base ten: one numeral, two numbers, depending on the base.`,
          params: { base, numeral },
        };
      }
    },
  },

  "f4.use-mention.letters": {
    version: "1",
    make(rng) {
      const n = rng.int(11, 99);
      const word = numberWord(n);
      const letters = word.replace(/[^a-z]/g, "").length;
      return {
        prompt: `The word "${word}" names the number $${n}$. How many letters does the word have?`,
        answer: integer(letters),
        hints: ["The question is about the word, not the number it names."],
        solution: `"${capital(word)}" has $${letters}$ letters. The number it names is $${n}$: letters belong to the word, and size to the number.`,
        params: { n },
      };
    },
  },
};

export const ARGUMENT_MAPPING: Record<string, Generator> = {
  "f4.argument-mapping.reasons": {
    version: "1",
    make(rng) {
      const reasons = groups(rng);
      const n = reasons.flat().length;
      const falsified = rng
        .shuffle(reasons.flat())
        .slice(0, rng.int(1, 2))
        .sort((x, y) => x - y);
      const clauses = reasons.map((g, i) =>
        g.length === 1
          ? `premise $${g[0]}$ alone makes ${REASONS[i]}`
          : `premises ${list(g)} together make ${REASONS[i]}`,
      );
      const standing = reasons.filter((g) => !g.some((p) => falsified.includes(p)));
      const fallen = reasons.length - standing.length;
      const which =
        falsified.length === 1
          ? `premise $${falsified[0]}$ turns out false`
          : `premises ${list(falsified)} turn out false`;
      return {
        prompt: `An argument has $${n}$ premises. ${capital(clauses.join("; "))}. If ${which}, how many of the reasons still stand?`,
        answer: integer(standing.length),
        hints: ["A linked reason falls if any one of its premises is false."],
        solution: `Linked premises stand or fall together, so a false premise brings down the reason it belongs to. ${fallen === 1 ? "One reason falls" : `${capital(numberWord(fallen))} reasons fall`}, and ${standing.length === 0 ? "none is" : standing.length === 1 ? "one is" : `${numberWord(standing.length)} are`} left: $${standing.length}$.`,
        params: { groups: reasons.map((g) => g.length).join(""), falsified: falsified.join(",") },
      };
    },
  },
};

export const EVIDENCE: Record<string, Generator> = {
  "f4.evidence.sources": {
    version: "1",
    make(rng) {
      const first = rng.int(2, 9);
      const second = rng.int(0, 1) ? rng.int(2, 6) : 0;
      const witnesses = rng.int(2, 5);
      const total = first + second + witnesses;
      const agencies = second ? 2 : 1;
      const sources = agencies + witnesses;
      return {
        prompt: `$${total}$ websites report the same story. $${first}$ of them copy one news agency's report, ${second ? `$${second}$ copy another agency's report, ` : ""}and the other $${witnesses}$ each quote a different eyewitness. How many independent sources are there?`,
        answer: integer(sources),
        hints: ["Copies of one report count as one source."],
        solution: `The $${first}$ copies of the first agency's report are $1$ source${second ? `, the $${second}$ copies of the other agency's report are another` : ""}, and each of the $${witnesses}$ eyewitnesses is one more. So there are $${agencies} + ${witnesses} = ${sources}$ independent sources, not $${total}$.`,
        params: { first, second, witnesses },
      };
    },
  },

  "f4.evidence.compare": {
    version: "1",
    make(rng) {
      const size = rng.pick([100, 200, 300, 400, 500]);
      const treated = rng.int(Math.round(size * 0.5), Math.round(size * 0.95));
      const untreated = treated - rng.int(1, Math.round(size * 0.2));
      const more = treated - untreated;
      return {
        prompt: `Of $${size}$ people with a cold who took a remedy, $${treated}$ felt better within a week. Of $${size}$ who took nothing, $${untreated}$ felt better. How many more felt better with the remedy?`,
        answer: integer(more),
        hints: ["Compare the two groups, which are the same size."],
        solution: `$${treated} - ${untreated} = ${more}$. On its own, $${treated}$ out of $${size}$ sounds like the remedy's doing; the comparison group shows that most of them would have felt better anyway.`,
        params: { size, treated, untreated },
      };
    },
  },
};
