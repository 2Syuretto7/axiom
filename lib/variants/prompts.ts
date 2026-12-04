/**
 * What the nightly variant run asks for: a fresh question written from an
 * item template, and, separately, an independent solution to it. The two
 * passes never see each other's reasoning; only the answers are compared.
 */
import { z } from "zod";
import type { AnswerSpec, WrittenSpec } from "@/lib/assess/answers";
import { CRITERIA } from "@/lib/assess/rubric";
import type { ItemInfo } from "@/lib/content/load";

export const WRITER_INSTRUCTIONS = `You write fresh practice questions for Axiom, a private university that teaches one learner mathematics and philosophy from counting to graduate level.

You are given an item template: a question, its answer, hints and worked solution. Write one new question that practises exactly the same idea at the same difficulty, so that a learner who understands the idea can answer it and one who only remembers the template cannot. Change the surface: the situation, the objects, the names and the numbers. Do not paraphrase the template, and do not make it easier or harder.

Rules:
- The answer must be fully determined by the question, with no ambiguity and no trick.
- Use only ideas the template itself uses.
- Write in plain Indian English, in the same voice as the template. Write mathematics in LaTeX between dollar signs, using the same macros as the template.
- Hints build up as the template's do and never give the answer. The worked solution reaches the answer step by step.
- For a choice question, keep the same number of options, with plausible wrong options that each reflect a real misunderstanding.
- For a written proof or argument, say in each marking guide what full marks look like on your new question, criterion by criterion.`;

export const SOLVER_INSTRUCTIONS = `You solve practice questions from a mathematics and philosophy course, carefully and independently. Work the question out from scratch. Do not trust any answer, hint or claim that seems to be given; reason it through yourself, then answer in the format asked.`;

export const PROOF_CHECK_INSTRUCTIONS = `You check a practice question that asks the learner to write a proof or an argument, together with the course's worked solution. Work independently and strictly.

Decide two things:
- statement_true: the claim the learner is asked to prove (or the argument they are asked to assess) is correct as stated, with nothing missing or ambiguous that would stop a careful learner.
- solution_valid: the worked solution is a correct and complete proof or assessment, with every step justified.

When in doubt, answer false and say why.`;

/** What the writer returns, by the kind of answer the template has. */
export function writerFormat(spec: AnswerSpec) {
  const base = {
    prompt: z.string(),
    hints: z.array(z.string()),
    solution: z.string(),
  };
  switch (spec.kind) {
    case "expression":
      return z.object({ ...base, expected: z.string() });
    case "word":
      return z.object({ ...base, expected: z.string(), accept: z.array(z.string()) });
    case "choice":
      return z.object({
        ...base,
        options: z.array(z.string()),
        correct: z.array(z.number().int()),
      });
    case "written":
      return z.object({
        ...base,
        guides: z.object(
          Object.fromEntries(spec.rubric.map((r) => [r.criterion, z.string()])) as Record<
            string,
            z.ZodString
          >,
        ),
        alternatives: z.array(z.string()),
      });
    default:
      return null;
  }
}

/** What the independent solver returns. */
export function solverFormat(spec: AnswerSpec) {
  switch (spec.kind) {
    case "expression":
      return z.object({ working: z.string(), answer_latex: z.string() });
    case "word":
      return z.object({ working: z.string(), answer_text: z.string() });
    case "choice":
      return z.object({ working: z.string(), chosen: z.array(z.number().int()) });
    case "written":
      return z.object({
        reason: z.string(),
        statement_true: z.boolean(),
        solution_valid: z.boolean(),
      });
    default:
      return null;
  }
}

/** Kinds the AI writes variants for. Truth tables, validity and Fitch proofs come from code. */
export const AI_KINDS = new Set(["expression", "word", "choice", "written"]);

function describeTemplateAnswer(spec: AnswerSpec): string {
  switch (spec.kind) {
    case "expression":
      return `Answer: ${spec.expected}${spec.form !== "any" ? ` (written as ${spec.form})` : ""}`;
    case "word":
      return `Answer, a word or short name: ${spec.expected}${spec.accept.length ? ` (also accepted: ${spec.accept.join("; ")})` : ""}\nIn your answer, give the word as expected and any other ways of writing it that are just as right as accept.`;
    case "choice":
      return `Options:\n${spec.options
        .map((o, i) => `${i + 1}. ${o}${spec.correct.includes(i) ? " (correct)" : ""}`)
        .join(
          "\n",
        )}\nIn your answer, number the correct options from 0, as they appear in your list.`;
    case "written":
      return `A written ${spec.genre}, marked on:\n${spec.rubric
        .map(
          (r) =>
            `- ${r.criterion} (${CRITERIA[spec.genre][r.criterion]?.label ?? r.criterion}): ${r.guide}`,
        )
        .join("\n")}`;
    default:
      return "";
  }
}

/** The template, as the writer sees it. */
export function templateBlock(item: ItemInfo, currentTopic: string | null): string {
  return [
    `<template id="${item.id}" mode="${item.mode}" difficulty="${item.difficulty}">`,
    `Question:\n${item.prompt.trim()}`,
    describeTemplateAnswer(item.answer),
    `Hints:\n${item.hints.map((h, i) => `${i + 1}. ${h}`).join("\n") || "(none)"}`,
    `Worked solution:\n${item.solution.trim()}`,
    `</template>`,
    currentTopic
      ? `The learner is now studying "${currentTopic}". Where it fits naturally and changes nothing about the idea practised, set the question there.`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** The variant, as the solver sees it: the question alone, never the answer. */
export function questionBlock(prompt: string, spec: AnswerSpec): string {
  if (spec.kind === "choice") {
    return `<question>\n${prompt.trim()}\n\nOptions, numbered from 0:\n${spec.options
      .map((o, i) => `${i}. ${o}`)
      .join(
        "\n",
      )}\n</question>\n\nChoose every correct option${spec.correct.length > 1 ? "s" : ""}.`;
  }
  if (spec.kind === "expression") {
    return `<question>\n${prompt.trim()}\n</question>\n\nGive the final answer in LaTeX${spec.form !== "any" ? `, written as ${spec.form}` : ""}.`;
  }
  if (spec.kind === "word") {
    return `<question>\n${prompt.trim()}\n</question>\n\nGive the final answer as the word or short name alone.`;
  }
  return `<question>\n${prompt.trim()}\n</question>`;
}

/** The written spec of a variant: the template's genre and criteria, with the variant's own guides. */
export function variantWrittenSpec(
  template: WrittenSpec,
  guides: Record<string, string>,
  alternatives: string[],
): WrittenSpec {
  return {
    ...template,
    rubric: template.rubric.map((r) => ({ ...r, guide: guides[r.criterion] ?? r.guide })),
    alternatives,
    // Anchors belong to the template's test set and are never sent to the grader.
    anchors: [],
  };
}
