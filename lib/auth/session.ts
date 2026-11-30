import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { db } from "@/lib/db/client";
import { createSession, findSession, revokeSession, SESSION_DAYS } from "./store";
import { hashIp } from "./tokens";
import { SECURE_COOKIES as secure, SESSION_COOKIE } from "./cookie";

/** Reads and checks the session once per request. */
export const getCurrentLearnerId = cache(async (): Promise<string | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  // Checking expiry depends on the current time, so this always runs per request.
  await connection();
  const found = await findSession(db(), token);
  return found?.learnerId ?? null;
});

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

/** A keyed hash of the caller's address, for rate limiting. */
export async function callerIpHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const secret = process.env.AUTH_SECRET;
  if (!secret && secure) throw new Error("AUTH_SECRET is not set");
  return hashIp(ip, secret ?? "local-development-only");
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
