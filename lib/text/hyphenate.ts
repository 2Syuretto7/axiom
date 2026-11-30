import { hyphenateSync } from "hyphen/en-gb";

/** The invisible soft hyphen: a place a word may break, shown as "-" only if it does. */
export const SOFT_HYPHEN = "­";

/**
 * Marks the syllable breaks in long words with soft hyphens, so a narrow box
 * breaks "Multiplication" as "Multipli-cation" rather than mid-letter. Browsers
 * honour soft hyphens without a dictionary, unlike `hyphens: auto`, which some
 * systems ignore. Words under eight letters are left whole.
 */
export function softHyphens(text: string): string {
  return hyphenateSync(text, { minWordLength: 8 });
}
