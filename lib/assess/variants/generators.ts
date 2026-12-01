/**
 * Every code generator, by the id of the item template it varies. A template
 * with a generator never needs the AI for fresh variants.
 */
import { COUNTING } from "./foundations-1/counting";
import { seeded } from "./random";
import type { Generator, VariantBody } from "./types";

export const GENERATORS: Record<string, Generator> = { ...COUNTING };

export const hasGenerator = (templateId: string) => templateId in GENERATORS;

/** The variant a seed gives. The same seed always gives the same variant. */
export function generate(templateId: string, seed: number): VariantBody {
  const g = GENERATORS[templateId];
  if (!g) throw new Error(`No generator for ${templateId}`);
  return g.make(seeded(seed));
}
