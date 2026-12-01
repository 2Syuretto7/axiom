import type { AnswerSpec } from "@/lib/assess/answers";
import type { Rng } from "./random";

/** What a generator makes: the parts of an item that change from one variant to the next. */
export type VariantBody = {
  prompt: string;
  answer: AnswerSpec;
  hints: string[];
  solution: string;
  /** The choices made, so a variant can be told apart from another and reported precisely. */
  params: Record<string, number | string>;
};

/**
 * Makes fresh variants of one item template, in code, with the answer
 * computed rather than written. Bump the version when the output changes,
 * so served variants stay traceable.
 */
export type Generator = { version: string; make(rng: Rng): VariantBody };
