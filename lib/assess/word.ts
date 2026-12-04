/**
 * Marking a word or a short name: a term such as a fallacy's name or a law's.
 * Shared by the browser and the server; it holds no answers itself.
 */

/** The longest typed word or name that reads as one: a few words, never a sentence. */
export const MAX_WORDS = 6;

/**
 * A typed word as it is compared: case, quotes, a full stop, hyphens and a
 * leading "the", "a" or "an" make no difference, so "The slippery-slope."
 * reads as "slippery slope".
 */
export function normaliseWord(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`'"‘’“”]/g, "")
    .replace(/[.!?,;:]+\s*$/, "")
    .replace(/[-‐-—]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(the|a|an) /, "");
}

export type WordVerdict = "correct" | "incorrect" | "unreadable";

export function checkWord(
  text: string,
  spec: { expected: string; accept?: string[] },
): { verdict: WordVerdict; message: string } {
  const given = normaliseWord(text);
  if (given === "") return { verdict: "unreadable", message: "Write an answer first." };
  if (given.split(" ").length > MAX_WORDS)
    return { verdict: "unreadable", message: "Write just the word or the name, not a sentence." };
  const right = [spec.expected, ...(spec.accept ?? [])].map(normaliseWord);
  return right.includes(given)
    ? { verdict: "correct", message: "Correct." }
    : { verdict: "incorrect", message: "Not yet. That is not the word asked for." };
}
