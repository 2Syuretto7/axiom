/**
 * Every code generator, by the id of the item template it varies. A template
 * with a generator never needs the AI for fresh variants.
 */
import { ADDITION, DIVISION, MULTIPLICATION, SUBTRACTION } from "./foundations-1/arithmetic";
import { COUNTING } from "./foundations-1/counting";
import { EVEN_ODD } from "./foundations-1/even-odd";
import { PLACE_VALUE } from "./foundations-1/place-value";
import { seeded } from "./random";
import type { Generator, VariantBody } from "./types";

export const GENERATORS: Record<string, Generator> = {
  ...COUNTING,
  ...ADDITION,
  ...PLACE_VALUE,
  ...SUBTRACTION,
  ...MULTIPLICATION,
  ...DIVISION,
  ...EVEN_ODD,
};

export const hasGenerator = (templateId: string) => templateId in GENERATORS;

/** The variant a seed gives. The same seed always gives the same variant. */
export function generate(templateId: string, seed: number): VariantBody {
  const g = GENERATORS[templateId];
  if (!g) throw new Error(`No generator for ${templateId}`);
  return g.make(seeded(seed));
}
