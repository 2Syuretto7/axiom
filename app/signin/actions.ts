"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassphrase, createAccount, setupCodeMatches } from "@/lib/auth/account";
import { COOKIE, cookieOptions, issueToken } from "@/lib/auth/token";

export type FormState = { error?: string };

const MIN_LENGTH = 12;

/** Only a path inside Axiom, so the form cannot be used to send someone elsewhere. */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}

async function startSession() {
  (await cookies()).set(COOKIE, await issueToken(), cookieOptions);
}

export async function signUp(_state: FormState, form: FormData): Promise<FormState> {
  const code = String(form.get("code") ?? "").trim();
  const passphrase = String(form.get("passphrase") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  if (!(await setupCodeMatches(code))) return { error: "That setup code is not right." };
  if ([...passphrase].length < MIN_LENGTH) return { error: `Use at least ${MIN_LENGTH} characters.` };
  if (passphrase !== confirm) return { error: "The two passphrases do not match." };

  if (!(await createAccount(passphrase))) return { error: "Axiom already has its account. Sign in instead." };
  await startSession();
  redirect("/");
}

export async function signIn(_state: FormState, form: FormData): Promise<FormState> {
  const passphrase = String(form.get("passphrase") ?? "");
  const result = await checkPassphrase(passphrase);
  if (result === "locked") return { error: "Too many wrong tries. Sign-in is paused for fifteen minutes." };
  if (result === "no-account") return { error: "There is no account yet." };
  if (result === "wrong") return { error: "That passphrase is not right." };
  await startSession();
  redirect(safeNext(form.get("next")));
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
  redirect("/signin");
}
