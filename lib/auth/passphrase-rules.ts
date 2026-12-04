/**
 * Passphrases, as Bedrock makes them: generating them, normalising what is
 * typed or pasted, and a conservative strength check.
 *
 * A generated passphrase is seven words drawn uniformly from the EFF long
 * word list (7,776 words), so it carries 7 x log2(7776), about 90.5 bits.
 * Using it is optional. Any passphrase of your own with at least
 * MIN_PASSPHRASE_LENGTH characters is accepted; the strength estimate is a
 * guide shown beside the field, never a gate. Argon2id hashing and the
 * sign-in throttle (lib/auth/throttle.ts) slow down guessing.
 *
 * One thing Axiom keeps from before: a passphrase made only of words from
 * the list signs in however it is pasted, in any case and with any of
 * spaces, hyphens, dots or underscores between the words (the "words"
 * form, which every passphrase Axiom made before had). Any other passphrase
 * is compared exactly, after Unicode NFKC and with runs of spaces made one
 * (the "exact" form).
 *
 * Runs in the browser and on the server: no Node-only APIs.
 */
import { WORDS } from "./wordlist";

export const WORD_LIST: readonly string[] = WORDS;
export const WORD_SET: ReadonlySet<string> = new Set(WORDS);

export const GENERATED_WORDS = 7;
export const BITS_PER_WORD = Math.log2(WORDS.length);
/** What the generated passphrase carries; the strength guide's full mark. */
export const SUGGESTED_STRENGTH_BITS = 90;
/** The only rule for a passphrase of your own: at least this many characters. */
export const MIN_PASSPHRASE_LENGTH = 8;
/** Long enough for any sensible passphrase; bounds the work of hashing. */
export const MAX_PASSPHRASE_LENGTH = 256;

/** A uniform random integer in [0, n), from the platform's secure generator. */
export function secureRandomIndex(n: number): number {
  if (!Number.isInteger(n) || n <= 0 || n > 2 ** 32) {
    throw new RangeError("n must be an integer between 1 and 2^32");
  }
  // Rejection sampling: discard the top sliver that would bias the result.
  const limit = Math.floor(2 ** 32 / n) * n;
  const buffer = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buffer);
    if (buffer[0] < limit) return buffer[0] % n;
  }
}

export function generatePassphrase(
  randomIndex: (n: number) => number = secureRandomIndex,
  words: number = GENERATED_WORDS,
): string {
  return Array.from({ length: words }, () => WORD_LIST[randomIndex(WORD_LIST.length)]).join(" ");
}

/**
 * Unicode NFKC, no leading or trailing space, and single spaces between
 * words. Pasting with a stray newline or double space still signs you in.
 */
export function normalisePassphrase(input: string): string {
  return input.normalize("NFKC").trim().replace(/\s+/gu, " ");
}

/** The words of a passphrase, in lower case, however they were separated. */
export function passphraseWords(input: string): string[] {
  return input
    .normalize("NFKC")
    .toLowerCase()
    .split(/[\s\-_.,]+/u)
    .filter(Boolean);
}

/** How a passphrase is hashed and compared: by its words, or exactly. */
export type PassphraseForm = "words" | "exact";

/**
 * "words" when it is made only of words on the list, as every generated one
 * is; otherwise "exact". A few words on the list have a hyphen of their own
 * ("yo-yo"), so two pieces in a row may make one word.
 */
export function passphraseForm(input: string): PassphraseForm {
  const pieces = passphraseWords(input);
  // made[i]: the first i pieces are whole words on the list.
  const made = [true];
  for (let i = 1; i <= pieces.length; i++) {
    made[i] =
      (made[i - 1] && WORD_SET.has(pieces[i - 1])) ||
      (i >= 2 && made[i - 2] && WORD_SET.has(`${pieces[i - 2]}-${pieces[i - 1]}`));
  }
  return pieces.length > 0 && made[pieces.length] ? "words" : "exact";
}

/**
 * What is hashed and compared for a passphrase in the given form: its words
 * joined by hyphens, as Axiom has always stored a passphrase of words, or
 * its exact normalised text.
 */
export function inForm(form: PassphraseForm, input: string): string {
  return form === "words" ? passphraseWords(input).join("-") : normalisePassphrase(input);
}

function characterBits(token: string): number {
  let pool = 0;
  if (/[a-z]/u.test(token)) pool += 26;
  if (/[A-Z]/u.test(token)) pool += 26;
  if (/[0-9]/u.test(token)) pool += 10;
  if (/[^a-zA-Z0-9]/u.test(token)) pool += 33;
  // Repeated characters add little: count at most two per distinct character.
  const distinct = new Set(token).size;
  const effectiveLength = Math.min(token.length, distinct * 2);
  // People choose characters far less randomly than a generator, so only
  // half the theoretical figure counts.
  return 0.5 * effectiveLength * Math.log2(Math.max(pool, 2));
}

function tokenBits(token: string): number {
  const lower = token.toLowerCase();
  if (WORD_SET.has(lower)) return BITS_PER_WORD;
  const parts = lower.split(/[-_.,]+/u).filter(Boolean);
  if (parts.length > 1 && parts.every((part) => WORD_SET.has(part))) {
    return parts.length * BITS_PER_WORD;
  }
  return characterBits(token);
}

/**
 * A lower bound on the strength of a passphrase, in bits.
 *
 * Words from the list count as one draw each, however they are capitalised.
 * A word used twice counts once. Anything else counts by its characters, at
 * a discount for human choice.
 */
export function estimateStrengthBits(passphrase: string): number {
  const normalised = normalisePassphrase(passphrase);
  if (!normalised) return 0;
  const seen = new Set<string>();
  let bits = 0;
  for (const token of normalised.split(" ")) {
    const key = token.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    bits += tokenBits(token);
  }
  return bits;
}

export type StrengthVerdict =
  { ok: true; bits: number } | { ok: false; bits: number; reason: string };

/** Characters as a person counts them: "é" or "ॐ" is one, not two UTF-16 units. */
export function passphraseLength(normalised: string): number {
  return Array.from(normalised).length;
}

/**
 * Whether a passphrase can be used. The only rules are a floor of
 * MIN_PASSPHRASE_LENGTH characters and the hashing bound; `bits` is the
 * strength guide, reported but never enforced.
 */
export function checkPassphrase(passphrase: string): StrengthVerdict {
  const normalised = normalisePassphrase(passphrase);
  const bits = estimateStrengthBits(normalised);
  const length = passphraseLength(normalised);
  if (!normalised) return { ok: false, bits, reason: "Enter a passphrase." };
  if (length < MIN_PASSPHRASE_LENGTH) {
    return { ok: false, bits, reason: `Use at least ${MIN_PASSPHRASE_LENGTH} characters.` };
  }
  if (normalised.length > MAX_PASSPHRASE_LENGTH) {
    return { ok: false, bits, reason: `Keep it under ${MAX_PASSPHRASE_LENGTH} characters.` };
  }
  return { ok: true, bits };
}
