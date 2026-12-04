/**
 * Turning an item template into the question actually served: as written,
 * as a fresh variant made in code, or as a checked AI-written variant. Pure,
 * so it is tested without a database.
 */
import type { AnswerSpec } from "@/lib/assess/answers";
import { formatProblem } from "@/lib/content/formats";
import type { ItemInfo } from "@/lib/content/load";
import { fingerprint } from "./fingerprint";
import { GENERATORS, generate } from "./generators";

export type Concrete = {
  item: ItemInfo;
  prompt: string;
  answer: AnswerSpec;
  hints: string[];
  solution: string;
  source: "template" | "ai_variant";
  /** "template", "<generator version>" for code, or the model for an AI variant. */
  generatorVersion: string;
  variantSeed: number | null;
  variantId: string | null;
  fingerprint: string;
};

/** A checked AI-written variant, as the pool holds it. */
export type PoolVariant = {
  id: string;
  prompt: string;
  answer: AnswerSpec;
  hints: string[];
  solution: string;
  fingerprint: string;
  model: string;
};

/**
 * Whether a checked AI variant with this answer can be served for the item:
 * written for the question in its present form (the same kind of answer),
 * and, where the item meets the formats, meeting them too as a variant is
 * served, with no named mistakes of its own. A variant written before its
 * question was rewritten, say as a choice of three or for a System Two
 * question that was then a choice, fits neither and is never served.
 */
export function variantFits(item: ItemInfo, answer: AnswerSpec): boolean {
  if (answer.kind !== item.answer.kind) return false;
  if (formatProblem(item) !== null) return true;
  return formatProblem({ ...item, answer, wrong: undefined }) === null;
}

export function asWritten(item: ItemInfo): Concrete {
  return {
    item,
    prompt: item.prompt,
    answer: item.answer,
    hints: item.hints,
    solution: item.solution,
    source: "template",
    generatorVersion: "template",
    variantSeed: null,
    variantId: null,
    fingerprint: fingerprint(item.prompt, item.answer),
  };
}

export function fromGenerator(item: ItemInfo, seed: number): Concrete {
  const v = generate(item.id, seed);
  return {
    item,
    prompt: v.prompt,
    answer: v.answer,
    hints: v.hints,
    solution: v.solution,
    source: "template",
    generatorVersion: `${item.id}@${GENERATORS[item.id].version}`,
    variantSeed: seed,
    variantId: null,
    fingerprint: fingerprint(v.prompt, v.answer),
  };
}

export function fromPool(item: ItemInfo, v: PoolVariant): Concrete {
  return {
    item,
    prompt: v.prompt,
    answer: v.answer,
    hints: v.hints,
    solution: v.solution,
    source: "ai_variant",
    generatorVersion: v.model,
    variantSeed: null,
    variantId: v.id,
    fingerprint: v.fingerprint,
  };
}

/** Seeds tried before giving up on a code generator: its space is far larger. */
const SEED_TRIES = 200;

/**
 * A version of the template the learner has never been served: a fresh one
 * from code where there is a generator, otherwise a checked AI variant from
 * the pool, otherwise the template as written if it is new to them. Only
 * when all of those are used up does a question repeat.
 */
export function freshFor(
  item: ItemInfo,
  ctx: { served: Set<string>; pool: PoolVariant[]; random: () => number },
): Concrete & { repeat: boolean } {
  if (GENERATORS[item.id]) {
    for (let i = 0; i < SEED_TRIES; i++) {
      const c = fromGenerator(item, Math.floor(ctx.random() * 2 ** 31));
      if (!ctx.served.has(c.fingerprint)) return { ...c, repeat: false };
    }
  }
  const unused = ctx.pool.find(
    (v) => !ctx.served.has(v.fingerprint) && variantFits(item, v.answer),
  );
  if (unused) return { ...fromPool(item, unused), repeat: false };
  const written = asWritten(item);
  return { ...written, repeat: ctx.served.has(written.fingerprint) };
}
