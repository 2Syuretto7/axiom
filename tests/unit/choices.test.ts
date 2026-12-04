/**
 * System One is multiple choice: a question written with a typed answer is
 * served as a choice of four. Every such question in the content, and every
 * generated variant of one, gives four distinct options at any seed, exactly
 * one of them right by the typed marker and every other marked wrong.
 */
import { describe, expect, it } from "vitest";
import type { TypedSpec } from "@/lib/assess/answers";
import { checkAnswer } from "@/lib/assess/check";
import {
  asChoice,
  asServed,
  isWrong,
  nearMisses,
  OPTIONS,
  seedOf,
  servedAsChoice,
  wrongAnswers,
} from "@/lib/assess/choices";
import { fingerprint } from "@/lib/assess/variants/fingerprint";
import { generate, hasGenerator } from "@/lib/assess/variants/generators";
import { seeded } from "@/lib/assess/variants/random";
import { checkWord, normaliseWord } from "@/lib/assess/word";
import { loadContent } from "@/lib/content/load";

const content = loadContent();
const SEEDS = [1, 7, 2026, 99_991];

/** Each option back to the typed answer it shows: a formula without its dollars, a word as typed. */
const typedOf = (spec: TypedSpec, option: string) =>
  spec.kind === "expression" ? option.replace(/^\$|\$$/g, "") : option;

function expectFour(spec: TypedSpec, named: readonly string[], seed: number) {
  const choice = asChoice(spec, named, seeded(seed));
  expect(choice, `four options for ${spec.expected}`).not.toBeNull();
  const { options, correct } = choice!;
  expect(options).toHaveLength(OPTIONS);
  expect(new Set(options).size).toBe(OPTIONS);
  expect(correct).toHaveLength(1);
  options.forEach((o, i) => {
    const text = typedOf(spec, o);
    const answer =
      spec.kind === "expression"
        ? ({ kind: "expression", latex: text } as const)
        : ({ kind: "word", text } as const);
    if (i === correct[0]) expect(checkAnswer(spec, answer).correct, o).toBe(true);
    else expect(isWrong(spec, text, named.includes(text)), `${o} is wrong`).toBe(true);
  });
  return choice!;
}

describe("every System One question with a typed answer", () => {
  const typed = content.items.filter((i) => servedAsChoice(i.mode, i.answer));

  it("is in the bank", () => {
    expect(typed.length).toBeGreaterThan(100);
  });

  describe.each(typed.map((i) => [i.id, i] as const))("%s", (_id, item) => {
    const spec = item.answer as TypedSpec;

    it("gives four distinct options at several seeds, one right and three wrong", () => {
      for (const seed of SEEDS) expectFour(spec, item.wrong ?? [], seed);
    });

    if (hasGenerator(item.id)) {
      it("does so for its generated variants too", () => {
        for (const seed of SEEDS) {
          const v = generate(item.id, seed);
          expectFour(v.answer as TypedSpec, [], seedOf(fingerprint(v.prompt, v.answer)));
        }
      });
    }
  });
});

describe("serving", () => {
  const spec: TypedSpec = { kind: "expression", expected: "15", form: "integer" };

  it("serves the same question with the same options in the same order", () => {
    const print = fingerprint("What is $7 + 8$?", spec);
    const a = asServed({ mode: "fluency", answer: spec, fingerprint: print });
    const b = asServed({ mode: "fluency", answer: spec, fingerprint: print });
    expect(a).toEqual(b);
    expect(a.answer.kind).toBe("choice");
    expect(a.typed).toEqual(spec);
  });

  it("puts the right answer in different places for different questions", () => {
    const places = new Set(
      Array.from({ length: 40 }, (_, n) => {
        const served = asServed({
          mode: "fluency",
          answer: spec,
          fingerprint: fingerprint(`What is $${n} + ${15 - n}$?`, spec),
        }).answer;
        return served.kind === "choice" ? served.correct[0] : -1;
      }),
    );
    expect(places).toEqual(new Set([0, 1, 2, 3]));
  });

  it("serves System Two and questions already a choice as they are", () => {
    expect(asServed({ mode: "reasoning", answer: spec, fingerprint: "ab" })).toEqual({
      answer: spec,
      typed: null,
    });
    const choice = { kind: "choice" as const, options: ["a", "b", "c", "d"], correct: [2] };
    expect(asServed({ mode: "fluency", answer: choice, fingerprint: "ab" }).answer).toBe(choice);
  });

  it("serves a word answer as a choice of terms from its family", () => {
    const word: TypedSpec = { kind: "word", expected: "slippery slope", accept: [] };
    const served = asServed({ mode: "fluency", answer: word, fingerprint: "0badc0de" }).answer;
    expect(served.kind).toBe("choice");
    if (served.kind === "choice") expect(served.options[served.correct[0]]).toBe("Slippery slope");
  });

  it("keeps a typed answer when four options cannot be made", () => {
    const odd: TypedSpec = { kind: "word", expected: "zugzwang", accept: [] };
    expect(asServed({ mode: "fluency", answer: odd, fingerprint: "ab" })).toEqual({
      answer: odd,
      typed: null,
    });
  });
});

describe("wrong options", () => {
  it("puts the item's named mistakes first", () => {
    const spec: TypedSpec = { kind: "expression", expected: "56", form: "integer" };
    expect(wrongAnswers(spec, ["54", "63", "48"], seeded(3))).toEqual(["54", "63", "48"]);
  });

  it("fills in near misses where fewer than three are named", () => {
    const spec: TypedSpec = { kind: "expression", expected: "56", form: "integer" };
    const wrong = wrongAnswers(spec, ["54"], seeded(3));
    expect(wrong[0]).toBe("54");
    expect(wrong).toHaveLength(3);
  });

  it("never offers the answer in another form as a near miss", () => {
    const spec: TypedSpec = { kind: "expression", expected: "\\frac{1}{2}", form: "fraction" };
    for (const seed of SEEDS) {
      for (const w of wrongAnswers(spec, [], seeded(seed))) {
        expect(
          checkAnswer({ ...spec, form: "any" }, { kind: "expression", latex: w }).correct,
        ).toBe(false);
      }
    }
    expect(isWrong(spec, "\\frac{2}{4}")).toBe(false);
    expect(isWrong(spec, "0.5")).toBe(false);
  });

  it("holds a named mistake to the form the item asks for", () => {
    // Where a worked-out number is asked for, the sum left unworked is a mistake a learner makes.
    const spec: TypedSpec = { kind: "expression", expected: "15", form: "integer" };
    expect(checkAnswer(spec, { kind: "expression", latex: "7+8" }).correct).toBe(false);
    expect(isWrong(spec, "7+8", true)).toBe(true);
    expect(isWrong(spec, "7+8")).toBe(false);
  });

  it("never offers an option the marker cannot read, or the right answer", () => {
    const spec: TypedSpec = { kind: "expression", expected: "15", form: "integer" };
    expect(isWrong(spec, "")).toBe(false);
    expect(isWrong(spec, "\\frac{")).toBe(false);
    expect(isWrong(spec, "15")).toBe(false);
    expect(isWrong(spec, "7+8")).toBe(false);
    expect(isWrong(spec, "16")).toBe(true);
  });

  it("never offers a negative number for an answer that cannot be negative", () => {
    for (const expected of ["0", "1", "6", "137"]) {
      const misses = nearMisses({ kind: "expression", expected, form: "integer" });
      expect(misses.filter((m) => m.startsWith("-"))).toEqual([]);
    }
  });

  it("never offers an accepted form of a word as wrong", () => {
    const spec: TypedSpec = {
      kind: "word",
      expected: "ad hominem",
      accept: ["personal attack"],
    };
    expect(isWrong(spec, "Ad hominem.")).toBe(false);
    expect(isWrong(spec, "personal attack")).toBe(false);
    expect(isWrong(spec, "straw man")).toBe(true);
    expect(wrongAnswers(spec, ["personal attack"], seeded(1))).not.toContain("personal attack");
  });
});

describe("word answers", () => {
  const spec = { expected: "begging the question", accept: ["circular reasoning"] };

  it("ignores case, quotes, a full stop, hyphens and a leading article", () => {
    expect(normaliseWord("The Slippery-Slope.")).toBe("slippery slope");
    expect(checkWord("Begging the question.", spec).verdict).toBe("correct");
    expect(checkWord('"circular  reasoning"', spec).verdict).toBe("correct");
    expect(checkWord("circular-reasoning", spec).verdict).toBe("correct");
  });

  it("marks another term wrong, and asks for a word rather than a sentence", () => {
    expect(checkWord("false dilemma", spec).verdict).toBe("incorrect");
    expect(checkWord("", spec).verdict).toBe("unreadable");
    expect(checkWord("it assumes what it sets out to prove in the first place", spec).verdict).toBe(
      "unreadable",
    );
  });

  it("is marked through the shared checker", () => {
    const word = { kind: "word" as const, ...spec };
    expect(checkAnswer(word, { kind: "word", text: "the circular reasoning" }).correct).toBe(true);
    expect(checkAnswer(word, { kind: "word", text: "straw man" }).score).toBe(0);
  });
});
