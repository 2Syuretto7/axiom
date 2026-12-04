import { hash, verify, type Options } from "@node-rs/argon2";
import {
  inForm,
  MAX_PASSPHRASE_LENGTH,
  passphraseForm,
  type PassphraseForm,
} from "./passphrase-rules";

/** Argon2id is variant 2 in @node-rs/argon2's (const) Algorithm enum. */
const ARGON2ID = 2;

/**
 * Argon2id with Bedrock's settings: 64 MiB of memory, three passes, one
 * lane. A check takes a fraction of a second, which is nothing for one
 * learner and ruinous for anyone guessing. A hash made with Axiom's earlier
 * settings (19 MiB, two passes) carries them in its PHC string, so it still
 * verifies.
 */
const ARGON2: Options = {
  algorithm: ARGON2ID as Options["algorithm"],
  memoryCost: 65_536,
  timeCost: 3,
  parallelism: 1,
};

/** Hashes a passphrase in the form it calls for (lib/auth/passphrase-rules.ts). */
export async function hashPassphrase(
  passphrase: string,
): Promise<{ hash: string; form: PassphraseForm }> {
  const form = passphraseForm(passphrase);
  return { hash: await hash(inForm(form, passphrase), ARGON2), form };
}

/** Whether what was typed matches the stored hash, compared in the stored form. */
export async function verifyPassphrase(
  storedHash: string,
  form: PassphraseForm,
  input: string,
): Promise<boolean> {
  const candidate = inForm(form, input);
  if (candidate.length === 0 || candidate.length > MAX_PASSPHRASE_LENGTH) return false;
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
