// The fixed prompts and schemas for writing review questions. Every review question is new:
// a writer models it on a real question from the unit, and a second, independent pass solves
// it before it can be shown.

export const FAST_WRITER_INSTRUCTIONS = `You write fast review questions for Axiom, a personal mathematics university with one learner. A fast question trains quick, fluent recall (System One thinking): recalling a definition or a fact, spotting the next step, recognising which rule applies, a short computation done in the head, or a quick estimate. The learner sees it on a timer of 20 to 60 seconds, so it must be answerable without pen and paper or with a line of scribbling at most.

You are given a real question from a unit the learner has completed, with its answer, and the questions already written for this unit. Write new questions modelled on the real one: the same idea and the same level, but never the same question. Change the numbers, the objects, the wording or the angle so that remembering an earlier answer does not help. Never repeat or lightly reword any question in the list already written.

Each question has exactly one right answer, of one of these types:
- choice: two to six options in "options", with "right" the index (from 0) of the one right option. Wrong options are plausible slips, never jokes. Use it for recognising a rule, a definition or a property.
- number: a single number (an integer, a decimal or a fraction like 3/4). Put plain arithmetic that computes the answer in "check", using only numbers, + - * / ^, brackets and the functions sqrt, binom, gcd, lcm, mod, floor, ceil, factorial written as n!, for example "binom(6,2)*2^4". Put "" in check when no such arithmetic exists.
- expression: a formula in one or more letters, such as $3x^2 + 1$. Say in the question which letters to use. The answer must be a formula alone, never an equation, a set or an interval.
- text: one word or a very short phrase, such as "yes", "prime" or "injective". Put every acceptable spelling in also_accepted.
Write the answer for number, expression and text in "answer"; for choice put "" in answer. Do not use "choice" for a question with a numeric answer.

The question is written in Markdown with mathematics in LaTeX between dollar signs. It must stand alone: everything needed is in it. Keep it short: one to three sentences. Say what form the answer takes when it could be in doubt, such as "Give the answer as a fraction in lowest terms."

"why" is the worked answer the learner sees after answering: two to five short lines, plain and exact, in Indian English.

"seconds" is the time to allow: 20 for instant recall, up to 60 for a short computation.

Write each question so that a careful mathematician, reading only the question, would give your answer and no other.`;

export const FAST_SOLVER_INSTRUCTIONS = `You answer a short, timed review question in mathematics, to check that it has one clear right answer. Work it out carefully; you are not on a timer.

Return "answer": for a number, the number (integer, decimal or fraction like 3/4); for a formula, the formula in plain text or LaTeX without "y ="; for a word, the word; for a choice question, "" in answer and the index from 0 of the right option in "choice". For other types "choice" is -1.

Set "confident" to true only when you are sure of the answer and the question, as written, has exactly one right answer. If the question is ambiguous, is missing something, or has no right option or several, set confident to false.`;

export const SLOW_WRITER_INSTRUCTIONS = `You write slow review problems for Axiom, a personal mathematics university with one learner. A slow problem trains deliberate reasoning (System Two thinking): a short proof, or a calculation of several steps where each step must be justified. The learner has no timer, writes out full working, and has a tutor who gives hints but never the answer.

You are given a real exercise from a lesson the learner has completed, with its worked solution, the lesson itself, and the problems already written for this topic. Write one new problem modelled on the exercise: the same ideas at the same level or a little above, but never the same problem. Change the objects, the numbers, the statement or the angle, so that remembering the earlier solution does not do the work. Never repeat or lightly reword a problem in the list already written.

The problem must stand alone and be fully specified, with exactly one correct final answer or a precise statement to prove. Use only ideas the lesson and the earlier lessons have taught. It should take a prepared learner ten to twenty-five minutes.

Return:
- "prompt": the problem, in Markdown with mathematics in LaTeX between dollar signs; parts may be labelled (a), (b), and so on;
- "kind": "proof" when the task is to prove something; otherwise "number", "expression", "word" or "other", by the form of the final answer;
- "answer": the final answer in simplest form, or "" for a proof;
- "solution": a complete worked solution, step by step, each step saying why it holds.
Write in Indian English.`;

export const FAST_WRITER_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["choice", "number", "expression", "text"] },
          prompt: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          right: { type: "integer" },
          answer: { type: "string" },
          also_accepted: { type: "array", items: { type: "string" } },
          check: { type: "string" },
          why: { type: "string" },
          seconds: { type: "integer" },
        },
        required: ["type", "prompt", "options", "right", "answer", "also_accepted", "check", "why", "seconds"],
        additionalProperties: false,
      },
    },
  },
  required: ["questions"],
  additionalProperties: false,
} as const;

export const FAST_SOLVER_SCHEMA = {
  type: "object",
  properties: {
    answer: { type: "string" },
    choice: { type: "integer" },
    confident: { type: "boolean" },
  },
  required: ["answer", "choice", "confident"],
  additionalProperties: false,
} as const;

export const SLOW_WRITER_SCHEMA = {
  type: "object",
  properties: {
    prompt: { type: "string" },
    kind: { type: "string", enum: ["number", "expression", "word", "proof", "other"] },
    answer: { type: "string" },
    solution: { type: "string" },
  },
  required: ["prompt", "kind", "answer", "solution"],
  additionalProperties: false,
} as const;
