/**
 * What an item asks for (its answer spec) and what a learner sends back (an
 * answer). Shared by the browser and the server; checking happens on the
 * server only (lib/assess/check.ts).
 */
import { z } from "zod";
import { FORMS } from "./expression-forms";
import { RULES } from "./logic/fitch";
import { FAILURE_KINDS, GENRES, type RubricFeedback } from "./rubric";

const CONCEPT_ID = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
const criterionScore = z.union([z.literal(0), z.literal(1), z.literal(2)]);

/**
 * An example answer with the marks it should get. Each rubric has three to
 * five, from excellent to wrong, and the grader must agree with them all.
 */
export const anchorSchema = z
  .object({
    /** A few words on what this answer shows, such as "excellent" or "one direction only". */
    label: z.string().min(3),
    answer: z.string().min(10),
    /** The mark for each criterion of the rubric, by criterion id. */
    scores: z.record(z.string(), criterionScore),
    /** The first line (numbered as the grader sees them) where the reasoning fails. */
    failsAt: z.number().int().min(1).nullable().default(null),
    failure: z.enum(FAILURE_KINDS).optional(),
  })
  .strict();

export const writtenSpecSchema = z.object({
  /** A written proof or argument, graded against a rubric by the AI grader. */
  kind: z.literal("written"),
  genre: z.enum(GENRES),
  rubric: z
    .array(
      z
        .object({
          /** One of the shared criteria for the genre (lib/assess/rubric.ts). */
          criterion: z.string().min(1),
          /** What full marks look like on this item. Seen by the grader, not the learner. */
          guide: z.string().min(10),
          /** Concepts this criterion exercises: a zero here sends them back into review. */
          concepts: z.array(z.string().regex(CONCEPT_ID)).default([]),
        })
        .strict(),
    )
    .min(2)
    .max(6),
  /** Other approaches known to work, besides the item's solution. */
  alternatives: z.array(z.string().min(10)).default([]),
  anchors: z.array(anchorSchema).min(3).max(5),
});

export const answerSpecSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("expression"),
    expected: z.string().min(1),
    form: z.enum(FORMS).default("any"),
    tolerance: z.number().positive().optional(),
  }),
  z.object({
    /** A word or a short name, such as a fallacy's: typed, and checked against accepted forms. */
    kind: z.literal("word"),
    expected: z.string().min(1),
    /** Other ways of writing it that are just as right, such as "ad hominem" for "personal attack". */
    accept: z.array(z.string().min(1)).default([]),
  }),
  z.object({
    kind: z.literal("choice"),
    options: z.array(z.string().min(1)).min(2),
    /** Indices of the correct options, from 0. More than one makes it a "choose all" item. */
    correct: z.array(z.number().int().min(0)).min(1),
  }),
  z.object({
    kind: z.literal("truth-table"),
    /** The learner fills in this sentence's column. */
    formula: z.string().min(1),
  }),
  z.object({
    kind: z.literal("validity"),
    premises: z.array(z.string().min(1)).min(1),
    conclusion: z.string().min(1),
  }),
  z.object({
    kind: z.literal("fitch"),
    premises: z.array(z.string().min(1)),
    goal: z.string().min(1),
    rules: z.array(z.enum(RULES)).optional(),
  }),
  writtenSpecSchema,
]);

export type AnswerSpec = z.infer<typeof answerSpecSchema>;

const proofLineSchema = z.object({
  depth: z.number().int().min(0).max(12),
  formula: z.string().max(500),
  rule: z.string().max(20),
  cites: z.string().max(50),
});

export const answerSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("expression"), latex: z.string().max(2000) }),
  z.object({ kind: z.literal("word"), text: z.string().max(200) }),
  z.object({ kind: z.literal("choice"), selected: z.array(z.number().int().min(0)).max(20) }),
  z.object({ kind: z.literal("truth-table"), column: z.array(z.boolean()).max(4096) }),
  z.object({
    kind: z.literal("validity"),
    valid: z.boolean(),
    counterexample: z.record(z.string(), z.boolean()).optional(),
  }),
  z.object({ kind: z.literal("fitch"), lines: z.array(proofLineSchema).max(200) }),
  z.object({ kind: z.literal("written"), text: z.string().max(20_000) }),
]);

export type Answer = z.infer<typeof answerSchema>;

export type CheckResult = {
  correct: boolean;
  /** 0 to 1, before any hint penalty. */
  score: number;
  /** One or two plain sentences. Never contains the expected answer. */
  message: string;
  /** For proofs: the problem on each line that fails, by line number. */
  lineIssues?: Array<{ line: number; message: string }>;
  /** For truth tables: the rows (from 0) that are wrong. */
  wrongRows?: number[];
  /** For written answers: the rubric's marks and where the reasoning fails. */
  rubric?: RubricFeedback;
};

export type WrittenSpec = Extract<AnswerSpec, { kind: "written" }>;

/**
 * A long answer, System Two, with no clock: a proof or a written argument
 * graded against its rubric, or a Fitch proof. Every other kind is short,
 * System One and timed: a choice, or a short typed answer.
 */
export const isLongAnswer = (spec: { kind: string }): boolean =>
  spec.kind === "written" || spec.kind === "fitch";

/** An answer typed as a short value: what a fluency question serves as a choice of four. */
export type TypedSpec = Extract<AnswerSpec, { kind: "expression" | "word" }>;
export type Anchor = z.infer<typeof anchorSchema>;
