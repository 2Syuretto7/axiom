/**
 * The shape of Axiom's content: concepts, the edges between them, batches
 * and lessons. Content lives in the repository and is validated on every
 * pull request (tests/content).
 */
import { z } from "zod";

export const ID = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;

export const EDGE_TYPES = ["requires", "revisits", "formalises", "applies", "contrasts"] as const;
export type EdgeType = (typeof EDGE_TYPES)[number];

export const conceptSchema = z.object({
  id: z.string().regex(ID),
  title: z.string().min(1),
  subject: z.enum(["mathematics", "philosophy"]),
  /** The syllabus course this concept belongs to, such as "M0.1". */
  course: z.string().regex(/^[MP]\d+\.\d+$/),
  summary: z.string().min(10),
  /** A concept with no prerequisites must say so explicitly. */
  root: z.boolean().default(false),
});

/**
 * An edge reads "to <type> from": `{ from: counting, to: addition, type: requires }`
 * means addition requires counting. Only `requires` gates what can be learnt;
 * the other types record how ideas connect, across subjects too.
 */
export const edgeSchema = z.object({
  from: z.string().regex(ID),
  to: z.string().regex(ID),
  type: z.enum(EDGE_TYPES),
  note: z.string().optional(),
});

export const batchFileSchema = z.object({
  batch: z.object({
    id: z.string().regex(ID),
    title: z.string().min(1),
    order: z.number().int().positive(),
    status: z.enum(["draft", "published"]),
    summary: z.string().min(10),
  }),
  concepts: z.array(conceptSchema).min(1),
  edges: z.array(edgeSchema),
});

export const lessonFrontMatterSchema = z.object({
  id: z.string().regex(ID),
  title: z.string().min(1),
  batch: z.string().regex(ID),
  /** Position within the batch: lessons are taught in this order. */
  order: z.number().int().positive(),
  teaches: z.array(z.string().regex(ID)).min(1),
  version: z.number().int().positive(),
  minutes: z.number().int().min(5).max(90),
  /** One line under the title: what the lesson is about, in plain words. */
  dek: z.string().min(10),
  /**
   * Only when this lesson shares no edge with the previous one: a sentence
   * saying how it builds on it. Prefer a real edge.
   */
  bridge: z.string().optional(),
});

export type Concept = z.infer<typeof conceptSchema>;
export type Edge = z.infer<typeof edgeSchema>;
export type BatchFile = z.infer<typeof batchFileSchema>;
export type LessonFrontMatter = z.infer<typeof lessonFrontMatterSchema>;
