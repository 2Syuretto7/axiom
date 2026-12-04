/**
 * The word marker agrees with Bedrock's, case for case. Bedrock's
 * tests/unit/marker-agreement.test.ts holds the same table, so an answer one
 * app accepts the other accepts too, in the same words. The expression
 * markers are the same code in both apps, held to the same expression.test.ts.
 */
import { describe, expect, it } from "vitest";
import { checkWord, MAX_WORDS } from "@/lib/assess/word";

type Verdict = "correct" | "incorrect" | "unreadable";
type Case = {
  typed: string;
  expected: string;
  accept?: string[];
  verdict: Verdict;
  message: string;
};

const RIGHT = "Correct.";
const WRONG = "Not yet. That is not the word asked for.";
const SENTENCE = "Write just the word or the name, not a sentence.";
const EMPTY = "Write an answer first.";

/** The same table as in the sister app's tests/unit/marker-agreement.test.ts. Change both together. */
const CASES: Case[] = [
  // Case, quotes, backticks, an article and closing punctuation make no difference.
  { typed: "zerodivisionerror", expected: "ZeroDivisionError", verdict: "correct", message: RIGHT },
  {
    typed: "`ZeroDivisionError`",
    expected: "ZeroDivisionError",
    verdict: "correct",
    message: RIGHT,
  },
  { typed: "‘None’", expected: "None", verdict: "correct", message: RIGHT },
  { typed: "an ad hominem", expected: "ad hominem", verdict: "correct", message: RIGHT },
  {
    typed: "the Distributive law.",
    expected: "distributive law",
    verdict: "correct",
    message: RIGHT,
  },
  { typed: "slippery slope!!", expected: "slippery slope", verdict: "correct", message: RIGHT },
  // Bedrock once rejected these: a question mark, a comma, a semicolon or a colon at the end.
  { typed: "distributive law?", expected: "distributive law", verdict: "correct", message: RIGHT },
  { typed: "modus ponens,", expected: "modus ponens", verdict: "correct", message: RIGHT },
  { typed: "Modus tollens;", expected: "modus tollens", verdict: "correct", message: RIGHT },
  {
    typed: "affirming the consequent:",
    expected: "affirming the consequent",
    verdict: "correct",
    message: RIGHT,
  },
  // And these: a hyphen or a dash reads as a space, on either side.
  { typed: "The slippery-slope.", expected: "slippery slope", verdict: "correct", message: RIGHT },
  { typed: "non–sequitur", expected: "non-sequitur", verdict: "correct", message: RIGHT },
  {
    typed: "law of non—contradiction",
    expected: "law of non-contradiction",
    verdict: "correct",
    message: RIGHT,
  },
  // And a name of five or six words, which Bedrock read as a sentence.
  {
    typed: "the law of the excluded middle",
    expected: "law of the excluded middle",
    verdict: "correct",
    message: RIGHT,
  },
  {
    typed: "fallacy of affirming the consequent here",
    expected: "affirming the consequent",
    verdict: "incorrect",
    message: WRONG,
  },
  // Seven words or more is a sentence, whatever it says.
  {
    typed: "it is the fallacy of affirming the consequent",
    expected: "affirming the consequent",
    verdict: "unreadable",
    message: SENTENCE,
  },
  // Other ways of writing it count only when the question accepts them.
  {
    typed: "distributivity",
    expected: "distributive law",
    accept: ["distributivity"],
    verdict: "correct",
    message: RIGHT,
  },
  { typed: "distributivity", expected: "distributive law", verdict: "incorrect", message: WRONG },
  // Wrong words, and punctuation inside an answer, are not forgiven.
  { typed: "straw man", expected: "slippery slope", verdict: "incorrect", message: WRONG },
  { typed: "KeyError", expected: "IndexError", verdict: "incorrect", message: WRONG },
  { typed: "slippery, slope", expected: "slippery slope", verdict: "incorrect", message: WRONG },
  // Nothing typed, or only punctuation.
  { typed: "", expected: "slippery slope", verdict: "unreadable", message: EMPTY },
  { typed: "  .  ", expected: "slippery slope", verdict: "unreadable", message: EMPTY },
];

const mark = (c: Case) => checkWord(c.typed, { expected: c.expected, accept: c.accept });

describe("the word marker, as Bedrock's", () => {
  it("reads up to six words as a name, as Bedrock does", () => {
    expect(MAX_WORDS).toBe(6);
  });

  it.each(CASES)("marks $typed against $expected: $verdict", (c) => {
    expect(mark(c)).toEqual({ verdict: c.verdict, message: c.message });
  });
});
