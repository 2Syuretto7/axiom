import { sql } from "./db";

// The key that signs session cookies. It is made once, at random, by the app itself and kept
// in the database, so no person ever sees or types it. Each server instance reads it once.

let cached: Promise<string> | null = null;

async function load(): Promise<string> {
  const db = sql();
  await db`CREATE TABLE IF NOT EXISTS axiom_secret (
    id boolean PRIMARY KEY DEFAULT true CHECK (id),
    session_key text NOT NULL
  )`;
  const bytes = new Uint8Array(48);
  crypto.getRandomValues(bytes);
  const fresh = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  await db`INSERT INTO axiom_secret (session_key) VALUES (${fresh}) ON CONFLICT (id) DO NOTHING`;
  const rows = (await db`SELECT session_key FROM axiom_secret LIMIT 1`) as { session_key: string }[];
  if (!rows[0]) throw new Error("No session key.");
  return rows[0].session_key;
}

/** AUTH_SECRET, if set, takes the place of the stored key (useful for local development). */
export function sessionKey(): Promise<string> {
  const override = process.env.AUTH_SECRET;
  if (override && override.length >= 32) return Promise.resolve(override);
  cached ??= load().catch((error) => {
    cached = null;
    throw error;
  });
  return cached;
}
