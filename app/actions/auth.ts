"use server";

/**
 * Sign-in, setup and passphrase server actions. Each checks what it needs
 * itself: the proxy is a first line, never the only one.
 *
 * A passphrase is read from the form, hashed or verified, and dropped. It is
 * never logged, stored or returned, and no error message includes it.
 */
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { safeNextPath, SESSION_COOKIE } from "@/lib/auth/cookie";
import { hashPassphrase, verifyPassphrase } from "@/lib/auth/passphrase";
import { checkPassphrase } from "@/lib/auth/passphrase-rules";
import {
  callerNetworkHash,
  endSession,
  requireLearnerId,
  requireSession,
  startSession,
} from "@/lib/auth/session";
import {
  type AttemptKind,
  clearFailures,
  createLearner,
  everyoneFailedTooOften,
  onlyLearner,
  recordAttempt,
  recordFailure,
  replacePassphrase,
  resetPassphrase,
  revokeAllSessions,
  revokeSessionById,
  throttleWaitMs,
} from "@/lib/auth/store";
import { formatWait } from "@/lib/auth/throttle";
import { safeEqual } from "@/lib/auth/tokens";
import { db } from "@/lib/db/client";

export type SignInState = { error?: string };
export type SetupState = { error?: string };
export type PassphraseState = { error?: string; notice?: string };

/** Bedrock's words for a network that must wait. */
function lockedMessage(waitMs: number): string {
  return `Too many attempts from this network. Try again in ${formatWait(waitMs)}.`;
}

const EVERYONE_LOCKED = "Too many attempts in the last hour. Try again later.";

/**
 * Whether this network may try now: its own growing lock first, then
 * Axiom's backstop for every network together. Null when it may.
 */
async function mayTry(network: string): Promise<string | null> {
  const waitMs = await throttleWaitMs(db(), network);
  if (waitMs > 0) return lockedMessage(waitMs);
  if (await everyoneFailedTooOften(db())) return EVERYONE_LOCKED;
  return null;
}

/** A wrong answer: count it, and say so, with the wait if one now applies. */
async function failure(network: string, kind: AttemptKind, message: string): Promise<string> {
  await recordAttempt(db(), kind, network, false);
  const lockMs = await recordFailure(db(), network);
  return lockMs > 0 ? `${message} ${lockedMessage(lockMs)}` : message;
}

async function success(network: string, kind: AttemptKind) {
  await recordAttempt(db(), kind, network, true);
  await clearFailures(db(), network);
}

const field = (form: FormData, name: string) => String(form.get(name) ?? "");

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const passphrase = field(form, "passphrase");
  if (!passphrase.trim()) return { error: "Enter your passphrase." };

  const network = await callerNetworkHash();
  const wait = await mayTry(network);
  if (wait) return { error: wait };

  const learner = await onlyLearner(db());
  if (!learner) return { error: "Axiom is not set up yet. Open your setup link first." };

  const ok = await verifyPassphrase(learner.passphraseHash, learner.passphraseForm, passphrase);
  if (!ok) {
    return {
      error: await failure(
        network,
        "sign_in",
        "That passphrase does not match. Check it and try again.",
      ),
    };
  }

  await success(network, "sign_in");
  await startSession(learner.id);
  redirect(safeNextPath(form.get("next")));
}

/**
 * First-time setup from the one-time link: the learner takes the passphrase
 * Axiom suggests or chooses their own (lib/auth/passphrase-rules.ts), and
 * this device is signed in. Only the hash is stored.
 *
 * With ALLOW_PASSPHRASE_RESET set, the same link replaces a lost passphrase
 * and signs out every device. Changing the passphrase in Settings does not
 * cover this: it needs a signed-in device and the current passphrase, and
 * the reset is the way back in when the passphrase is lost and no device is
 * signed in. So the reset stays, off unless the setting is "true".
 */
export async function setUp(_prev: SetupState, form: FormData): Promise<SetupState> {
  const network = await callerNetworkHash();
  const wait = await mayTry(network);
  if (wait) return { error: wait };

  const expected = process.env.SETUP_TOKEN;
  const given = field(form, "token");
  if (!expected || expected.length < 32 || !safeEqual(given, expected)) {
    return {
      error: await failure(network, "setup", "This setup link is not valid. Ask for a new one."),
    };
  }

  const existing = await onlyLearner(db());
  const resetAllowed = process.env.ALLOW_PASSPHRASE_RESET === "true";
  if (existing && !resetAllowed) {
    return { error: "Axiom is already set up. Sign in with your passphrase." };
  }

  const verdict = checkPassphrase(field(form, "passphrase"));
  if (!verdict.ok) return { error: verdict.reason };
  if (field(form, "saved") !== "on") {
    return { error: "Save your passphrase first, then tick the box to confirm." };
  }
  const stored = await hashPassphrase(field(form, "passphrase"));

  if (!existing) {
    const learner = await createLearner(db(), stored);
    if (!learner) return { error: "Axiom is already set up. Sign in with your passphrase." };
    await success(network, "setup");
    await startSession(learner.id);
    redirect("/");
  }

  await resetPassphrase(db(), existing.id, stored);
  await success(network, "reset");
  await startSession(existing.id);
  redirect("/");
}

/** Settings: a new passphrase, given the current one. Every other device is signed out. */
export async function changePassphrase(
  _prev: PassphraseState,
  form: FormData,
): Promise<PassphraseState> {
  const { learnerId, sessionId } = await requireSession();
  const current = field(form, "current");
  if (!current.trim()) return { error: "Enter your current passphrase." };

  const network = await callerNetworkHash();
  const wait = await mayTry(network);
  if (wait) return { error: wait };

  const learner = await onlyLearner(db());
  if (
    !learner ||
    learner.id !== learnerId ||
    !(await verifyPassphrase(learner.passphraseHash, learner.passphraseForm, current))
  ) {
    return { error: await failure(network, "change", "Your current passphrase did not match.") };
  }
  await success(network, "change");

  const verdict = checkPassphrase(field(form, "passphrase"));
  if (!verdict.ok) return { error: verdict.reason };
  if (field(form, "saved") !== "on") {
    return { error: "Save your new passphrase first, then tick the box to confirm." };
  }

  await replacePassphrase(
    db(),
    learnerId,
    await hashPassphrase(field(form, "passphrase")),
    sessionId,
  );
  refresh();
  return { notice: "Passphrase changed. Every other device is now signed out." };
}

export async function signOut() {
  await endSession();
  redirect("/sign-in");
}

/** Settings: sign one device out. Signing out this one goes to sign-in, as Sign out does. */
export async function signOutDevice(form: FormData) {
  const { learnerId, sessionId } = await requireSession();
  const target = field(form, "session");
  if (target === sessionId) {
    await endSession();
    redirect("/sign-in");
  }
  await revokeSessionById(db(), learnerId, target);
  refresh();
}

export async function signOutEverywhere() {
  const learnerId = await requireLearnerId();
  await revokeAllSessions(db(), learnerId);
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/sign-in");
}
