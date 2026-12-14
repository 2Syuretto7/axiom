// A signed session token, kept in an HttpOnly cookie. It uses only Web Crypto, so the same
// code runs in the proxy and on the server. The token holds no secret: just when it was
// issued and when it expires, signed with a key kept in the database so it cannot be forged.

import { sessionKey } from "./key";

export const COOKIE = "axiom_session";

/** Browsers cap cookie lifetimes at 400 days; the proxy renews the cookie as it is used. */
export const MAX_AGE = 400 * 24 * 60 * 60;

/** Renew a token once a day, so a device in regular use never signs out. */
export const RENEW_AFTER = 24 * 60 * 60;

type Payload = { iat: number; exp: number };

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

let keyPromise: Promise<CryptoKey> | null = null;

function key(): Promise<CryptoKey> {
  keyPromise ??= sessionKey()
    .then((secret) =>
      crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
        "sign",
        "verify",
      ]),
    )
    .catch((error) => {
      keyPromise = null;
      throw error;
    });
  return keyPromise;
}

const now = () => Math.floor(Date.now() / 1000);

export async function issueToken(): Promise<string> {
  const issued = now();
  const payload: Payload = { iat: issued, exp: issued + MAX_AGE };
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", await key(), encoder.encode(body)));
  return `${body}.${toBase64Url(signature)}`;
}

/** The token's payload if it is genuine and unexpired, otherwise null. */
export async function readToken(token: string | undefined): Promise<Payload | null> {
  if (!token) return null;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;
  try {
    const valid = await crypto.subtle.verify("HMAC", await key(), fromBase64Url(signature), encoder.encode(body));
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(body))) as Payload;
    if (typeof payload.iat !== "number" || typeof payload.exp !== "number") return null;
    return payload.exp > now() ? payload : null;
  } catch {
    return null;
  }
}

export function needsRenewal(payload: Payload): boolean {
  return now() - payload.iat > RENEW_AFTER;
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: MAX_AGE,
};
