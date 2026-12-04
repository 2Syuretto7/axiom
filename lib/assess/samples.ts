/**
 * Sample items shown on the design specimen page, one per answer kind. Real
 * items arrive with each concept's practice templates.
 */
import { answerSpecSchema, type AnswerSpec } from "./answers";
import { BASIC_RULES } from "./logic/fitch";

export type SampleItem = { id: string; prompt: string; answer: AnswerSpec };

export const SAMPLE_ITEMS: SampleItem[] = [
  {
    id: "sample-fraction",
    prompt: "Write $12 \\div 5$ as a fraction in lowest terms.",
    answer: { kind: "expression", expected: "\\frac{12}{5}", form: "fraction" },
  },
  {
    id: "sample-expand",
    prompt: "Multiply out $(x + 3)(x - 2)$ and collect like terms.",
    answer: { kind: "expression", expected: "x^2+x-6", form: "expanded" },
  },
  {
    id: "sample-word",
    prompt:
      "An argument says that one small step will lead, step by step, to disaster, without showing that each step follows. What is this fallacy called?",
    answer: { kind: "word", expected: "slippery slope", accept: ["slippery slope argument"] },
  },
  {
    id: "sample-statement",
    prompt: "Which of these is a statement: a sentence that is either true or false?",
    answer: {
      kind: "choice",
      options: ["Shut the door.", "Is it raining?", "There are five coins on the table.", "Hello!"],
      correct: [2],
    },
  },
  {
    id: "sample-truth-table",
    prompt: "Fill in the truth table for $P \\to Q$.",
    answer: { kind: "truth-table", formula: "P -> Q" },
  },
  {
    id: "sample-validity",
    prompt: "Is this argument valid? If not, give a row that shows it.",
    answer: { kind: "validity", premises: ["P -> Q", "Q"], conclusion: "P" },
  },
  {
    id: "sample-proof",
    prompt: "Prove $\\neg P$ from $P \\to Q$ and $\\neg Q$, using only the basic rules.",
    answer: { kind: "fitch", premises: ["P → Q", "¬Q"], goal: "¬P", rules: [...BASIC_RULES] },
  },
].map((item) => ({ ...item, answer: answerSpecSchema.parse(item.answer) }));
