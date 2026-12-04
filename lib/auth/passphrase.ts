import { randomInt } from "node:crypto";
import { hash, verify, type Options } from "@node-rs/argon2";
import { WORDS } from "./wordlist";

/** Six words from 7,776 gives log2(7776^6) = 77.5 bits of entropy. */
export const PASSPHRASE_WORDS = 6;
export const PASSPHRASE_BITS = PASSPHRASE_WORDS * Math.log2(WORDS.length);

/**
 * Argon2id with the OWASP recommended minimum: 19 MiB of memory, two
 * iterations, one lane. Each check takes a few tens of milliseconds, which
 * is nothing for one learner and ruinous for anyone guessing.
 */
/** Argon2id is variant 2 in @node-rs/argon2's (const) Algorithm enum. */
const ARGON2ID = 2;

const ARGON2: Options = {
  algorithm: ARGON2ID as Options["algorithm"],
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
};

/** A fresh passphrase of six random words joined by hyphens. */
export function generatePassphrase(words = PASSPHRASE_WORDS): string {
  return Array.from({ length: words }, () => WORDS[randomInt(WORDS.length)]).join("-");
}

/**
 * Accepts a passphrase however it was pasted: any case, words separated by
 * hyphens, spaces, dots or underscores, with stray whitespace around it.
 */
export function normalisePassphrase(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .split(/[\s\-_.,]+/)
    .filter(Boolean)
    .join("-");
}

export function hashPassphrase(passphrase: string): Promise<string> {
  return hash(normalisePassphrase(passphrase), ARGON2);
}

export async function verifyPassphrase(storedHash: string, input: string): Promise<boolean> {
  const candidate = normalisePassphrase(input);
  if (candidate.length === 0 || candidate.length > 200) return false;
  try {
    return await verify(storedHash, candidate);
  } catch {
    return false;
  }
}

/**
 * Resolves when Argon2 loads and runs in this deployment, for the health
 * report. Uses tiny parameters so the check costs next to nothing; rejects
 * when the native module is missing or a hash does not verify.
 */
export async function hashingWorks(): Promise<void> {
  const probe = await hash("axiom health", {
    algorithm: ARGON2ID as Options["algorithm"],
    memoryCost: 1024,
    timeCost: 1,
    parallelism: 1,
  });
  if (!(await verify(probe, "axiom health"))) throw new Error("hashing failed");
}
