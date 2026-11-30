"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { safeNextPath, SESSION_COOKIE } from "@/lib/auth/cookie";
import { generatePassphrase, hashPassphrase, verifyPassphrase } from "@/lib/auth/passphrase";
import { callerIpHash, endSession, requireLearnerId, startSession } from "@/lib/auth/session";
import {
  createLearner,
  isRateLimited,
  onlyLearner,
  recordAttempt,
  resetPassphrase,
  revokeAllSessions,
} from "@/lib/auth/store";
import { safeEqual } from "@/lib/auth/tokens";
import { db } from "@/lib/db/client";

export type SignInState = { error?: string };
export type SetupState = { error?: string; passphrase?: string; reset?: boolean };

const TOO_MANY = "Too many attempts. Wait 15 minutes, then try again.";

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const ipHash = await callerIpHash();
  if (await isRateLimited(db(), "sign_in", ipHash)) return { error: TOO_MANY };

  const learner = await onlyLearner(db());
  if (!learner) return { error: "Axiom is not set up yet. Open your setup link first." };

  const ok = await verifyPassphrase(learner.passphraseHash, String(form.get("passphrase") ?? ""));
  await recordAttempt(db(), "sign_in", ipHash, ok);
  if (!ok) return { error: "That passphrase does not match. Check it and try again." };

  await startSession(learner.id);
  redirect(safeNextPath(form.get("next")));
}

/**
 * First-time setup from the one-time link. Generates the passphrase on the
 * server, stores only its hash, signs this device in and shows the
 * passphrase once. With ALLOW_PASSPHRASE_RESET set, the same link replaces a
 * lost passphrase and signs out every device.
 */
export async function setUp(_prev: SetupState, form: FormData): Promise<SetupState> {
  const ipHash = await callerIpHash();
  if (await isRateLimited(db(), "setup", ipHash)) return { error: TOO_MANY };

  const expected = process.env.SETUP_TOKEN;
  const given = String(form.get("token") ?? "");
  if (!expected || expected.length < 32 || !safeEqual(given, expected)) {
    await recordAttempt(db(), "setup", ipHash, false);
    return { error: "This setup link is not valid. Ask for a new one." };
  }

  const existing = await onlyLearner(db());
  const resetAllowed = process.env.ALLOW_PASSPHRASE_RESET === "true";
  if (existing && !resetAllowed) {
    return { error: "Axiom is already set up. Sign in with your passphrase." };
  }

  const passphrase = generatePassphrase();
  const passphraseHash = await hashPassphrase(passphrase);

  if (!existing) {
    const learner = await createLearner(db(), passphraseHash);
    if (!learner) return { error: "Axiom is already set up. Sign in with your passphrase." };
    await recordAttempt(db(), "setup", ipHash, true);
    await startSession(learner.id);
    return { passphrase };
  }

  await resetPassphrase(db(), existing.id, passphraseHash);
  await recordAttempt(db(), "reset", ipHash, true);
  await startSession(existing.id);
  return { passphrase, reset: true };
}

export async function signOut() {
  await endSession();
  redirect("/sign-in");
}

export async function signOutEverywhere() {
  const learnerId = await requireLearnerId();
  await revokeAllSessions(db(), learnerId);
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/sign-in");
}
