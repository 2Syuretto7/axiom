/**
 * What an item asks for (its answer spec) and what a learner sends back (an
 * answer). Shared by the browser and the server; checking happens on the
 * server only (lib/assess/check.ts).
 */
import { z } from "zod";
import { FORMS } from "./expression-forms";
import { RULES } from "./logic/fitch";

export const answerSpecSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("expression"),
    expected: z.string().min(1),
    form: z.enum(FORMS).default("any"),
    tolerance: z.number().positive().optional(),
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
  z.object({ kind: z.literal("choice"), selected: z.array(z.number().int().min(0)).max(20) }),
  z.object({ kind: z.literal("truth-table"), column: z.array(z.boolean()).max(4096) }),
  z.object({
    kind: z.literal("validity"),
    valid: z.boolean(),
    counterexample: z.record(z.string(), z.boolean()).optional(),
  }),
  z.object({ kind: z.literal("fitch"), lines: z.array(proofLineSchema).max(200) }),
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
};
