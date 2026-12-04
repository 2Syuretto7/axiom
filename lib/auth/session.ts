import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { db } from "@/lib/db/client";
import { clientAddress, networkOf } from "./network";
import { createSession, findSession, revokeSession, SESSION_DAYS } from "./store";
import { hashIp } from "./tokens";
import { SECURE_COOKIES as secure, SESSION_COOKIE } from "./cookie";

/** Reads and checks the session once per request: whose it is, and which device's. */
export const getCurrentSession = cache(
  async (): Promise<{ learnerId: string; sessionId: string } | null> => {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) return null;
    // Checking expiry depends on the current time, so this always runs per request.
    await connection();
    return findSession(db(), token);
  },
);

/** The signed-in learner, or null. */
export async function getCurrentLearnerId(): Promise<string | null> {
  return (await getCurrentSession())?.learnerId ?? null;
}

/** For actions that need to know this device's session, such as changing the passphrase. */
export async function requireSession(): Promise<{ learnerId: string; sessionId: string }> {
  const found = await getCurrentSession();
  if (!found) redirect("/sign-in");
  return found;
}

/** For pages and actions that need a signed-in learner. */
export async function requireLearnerId(): Promise<string> {
  const id = await getCurrentLearnerId();
  if (!id) redirect("/sign-in");
  return id;
}

/** Starts a session on this device. Call only from a Server Action. */
export async function startSession(learnerId: string) {
  const userAgent = (await headers()).get("user-agent");
  const { token, expiresAt } = await createSession(db(), learnerId, deviceLabel(userAgent));
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

/** Ends the session on this device. Call only from a Server Action. */
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await revokeSession(db(), token);
  jar.delete(SESSION_COOKIE);
}

/**
 * A keyed hash of the caller's network, for the sign-in throttle: its IPv4
 * address, or its IPv6 /64, as Bedrock counts them (lib/auth/network.ts).
 * The address itself is never stored.
 */
export async function callerNetworkHash(): Promise<string> {
  const network = networkOf(clientAddress(await headers()));
  const secret = process.env.AUTH_SECRET;
  if (!secret && secure) throw new Error("AUTH_SECRET is not set");
  return hashIp(network, secret ?? "local-development-only");
}

/** A short, human label for the device, such as "Safari on iPhone". */
export function deviceLabel(userAgent: string | null): string | null {
  if (!userAgent) return null;
  const browser = /Edg\//.test(userAgent)
    ? "Edge"
    : /Firefox\//.test(userAgent)
      ? "Firefox"
      : /Chrome\//.test(userAgent)
        ? "Chrome"
        : /Safari\//.test(userAgent)
          ? "Safari"
          : "Browser";
  const device = /iPhone/.test(userAgent)
    ? "iPhone"
    : /iPad/.test(userAgent)
      ? "iPad"
      : /Android/.test(userAgent)
        ? "Android"
        : /Mac OS X/.test(userAgent)
          ? "Mac"
          : /Windows/.test(userAgent)
            ? "Windows"
            : /Linux/.test(userAgent)
              ? "Linux"
              : "a device";
  return `${browser} on ${device}`;
}
