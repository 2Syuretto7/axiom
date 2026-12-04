/**
 * The shape of Axiom's content: concepts, the edges between them, batches
 * and lessons. Content lives in the repository and is validated on every
 * pull request (tests/content).
 */
import { z } from "zod";
import { TIMING } from "@/lib/learn/mastery";
import { answerSpecSchema, writtenSpecSchema } from "@/lib/assess/answers";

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
  /**
   * Bridges from particular earlier lessons, keyed by lesson id: shown at the
   * top when Learn arrives here straight from that lesson.
   */
  bridges: z.record(z.string(), z.string().min(10)).optional(),
});

/**
 * A practice item, in one of the two Systems (./formats). System One is
 * quick and timed: a fluency item, served as a choice of four, or a short
 * typed reasoning answer. System Two is slow, with no clock: a long
 * reasoning answer, a proof or a written argument graded against its
 * rubric. There is no explain-it-back or teach-it-back kind, by design.
 */
export const itemSchema = z
  .object({
    id: z.string().regex(ID),
    concept: z.string().regex(ID),
    /** Earlier concepts this item brings back in new dress. */
    also: z.array(z.string().regex(ID)).default([]),
    /**
     * The heading of the lesson section this question follows: it sits on the
     * lesson page just after that section, which teaches what it asks.
     */
    after: z.string().min(1).optional(),
    mode: z.enum(["fluency", "reasoning"]),
    /** On the same scale as ability: about -2 easy, 0 typical, 2 hard. */
    difficulty: z.number().min(-3).max(3),
    /**
     * System One's time allowed: 15 to 45 seconds for a choice, 45 to 210 for
     * a short typed answer. A right answer over it counts half. A long
     * answer has none (./formats).
     */
    seconds: z.number().int().min(5).max(300).optional(),
    prompt: z.string().min(10),
    answer: answerSpecSchema,
    /**
     * A fluency item with a typed answer (an expression or a word) is
     * served as a choice of four. These are its wrong options: the mistakes
     * a learner makes, typed as they would type them. Each must be marked
     * wrong by the item's own marker. Where fewer than three are named,
     * near misses worked out from the answer fill the rest.
     */
    wrong: z.array(z.string().min(1)).min(1).max(6).optional(),
    /** Up to three hints, each giving a little more. Never the answer. */
    hints: z.array(z.string().min(5)).max(3).default([]),
    /** Shown once the item is solved. */
    solution: z.string().min(10),
  })
  .strict()
  .refine((i) => i.mode === "reasoning" || i.seconds !== undefined, {
    message: "a fluency item needs a target time in seconds",
    path: ["seconds"],
  })
  .refine(
    (i) =>
      i.mode === "reasoning" ||
      i.seconds === undefined ||
      (i.seconds >= TIMING.choice.minSeconds && i.seconds <= TIMING.choice.maxSeconds),
    {
      message: `a fluency item allows ${TIMING.choice.minSeconds} to ${TIMING.choice.maxSeconds} seconds`,
      path: ["seconds"],
    },
  );

export const itemFileSchema = z.object({ items: z.array(itemSchema).min(1) }).strict();

/**
 * One part of a capstone: a written answer graded against its own rubric,
 * like a written practice item, but graded at the capstone's higher effort.
 */
export const capstonePartSchema = z
  .object({
    id: z.string().regex(ID),
    title: z.string().min(3),
    /** What the learner is asked to write, in Markdown. */
    prompt: z.string().min(10),
    answer: writtenSpecSchema,
    /** A reference answer: the grader sees it, the learner does not. */
    solution: z.string().min(10),
  })
  .strict();

/**
 * A mini-capstone closes a cluster of concepts; a capstone closes a stage.
 * Its concepts count as mastered only once it is passed.
 */
export const capstoneFileSchema = z
  .object({
    capstone: z
      .object({
        id: z.string().regex(ID),
        kind: z.enum(["mini", "full"]),
        title: z.string().min(1),
        batch: z.string().regex(ID),
        /** The concepts it closes: Learn offers it once all are mastered. */
        closes: z.array(z.string().regex(ID)).min(1),
        /** A fair estimate of the time it takes, in minutes. */
        minutes: z.number().int().min(15).max(3000),
        dek: z.string().min(10),
        /** What the learner reads before starting, in Markdown. */
        brief: z.string().min(10),
      })
      .strict(),
    parts: z.array(capstonePartSchema).min(1).max(8),
  })
  .strict();

export type Concept = z.infer<typeof conceptSchema>;
export type Edge = z.infer<typeof edgeSchema>;
export type BatchFile = z.infer<typeof batchFileSchema>;
export type LessonFrontMatter = z.infer<typeof lessonFrontMatterSchema>;
export type Item = z.infer<typeof itemSchema>;
export type CapstoneFile = z.infer<typeof capstoneFileSchema>;
export type CapstonePart = z.infer<typeof capstonePartSchema>;
