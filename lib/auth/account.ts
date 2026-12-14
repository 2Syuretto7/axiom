import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { sql } from "./db";

// Axiom has exactly one account. The table allows a single row (its key must be true), so
// a second sign-up is refused by the database itself, not only by the code. The passphrase
// is never stored: only a salted scrypt hash of it.

let ready: Promise<unknown> | null = null;

function ensureTable() {
  ready ??= sql()`
    CREATE TABLE IF NOT EXISTS axiom_account (
      id boolean PRIMARY KEY DEFAULT true CHECK (id),
      passphrase_hash text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      failed_attempts integer NOT NULL DEFAULT 0,
      locked_until timestamptz
    )`.catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

const SCRYPT: ScryptOptions = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function derive(passphrase: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(passphrase.normalize("NFKC"), salt, 64, SCRYPT, (error, key) => (error ? reject(error) : resolve(key))),
  );
}

async function hash(passphrase: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(passphrase, salt);
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString("base64")}$${key.toString("base64")}`;
}

async function matches(passphrase: string, stored: string): Promise<boolean> {
  const [scheme, , , , salt, expected] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !expected) return false;
  const key = await derive(passphrase, Buffer.from(salt, "base64"));
  const want = Buffer.from(expected, "base64");
  return key.length === want.length && timingSafeEqual(key, want);
}

/**
 * Sign-up needs a one-time setup code, so nobody else can claim the account before its owner.
 * Only a SHA-256 hash of the code is stored, in axiom_setup; the row goes once the account exists.
 */
export async function setupCodeMatches(code: string): Promise<boolean> {
  await sql()`CREATE TABLE IF NOT EXISTS axiom_setup (
    id boolean PRIMARY KEY DEFAULT true CHECK (id),
    code_hash text NOT NULL
  )`;
  const rows = (await sql()`SELECT code_hash FROM axiom_setup LIMIT 1`) as { code_hash: string }[];
  if (!rows[0]) return false;
  const given = createHash("sha256").update(code).digest();
  const want = Buffer.from(rows[0].code_hash, "hex");
  return given.length === want.length && timingSafeEqual(given, want);
}

export async function accountExists(): Promise<boolean> {
  await ensureTable();
  const rows = await sql()`SELECT 1 FROM axiom_account LIMIT 1`;
  return rows.length > 0;
}

/** Creates the one account. Returns false if it already exists. */
export async function createAccount(passphrase: string): Promise<boolean> {
  await ensureTable();
  const rows = await sql()`
    INSERT INTO axiom_account (passphrase_hash) VALUES (${await hash(passphrase)})
    ON CONFLICT (id) DO NOTHING
    RETURNING 1`;
  if (rows.length === 0) return false;
  await sql()`DELETE FROM axiom_setup`;
  return true;
}

const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;

export type SignInResult = "ok" | "wrong" | "locked" | "no-account";

/** Checks the passphrase. Five wrong tries in a row lock sign-in for fifteen minutes. */
export async function checkPassphrase(passphrase: string): Promise<SignInResult> {
  await ensureTable();
  const rows = await sql()`
    SELECT passphrase_hash, (locked_until IS NOT NULL AND locked_until > now()) AS locked
    FROM axiom_account LIMIT 1`;
  if (rows.length === 0) return "no-account";
  const row = rows[0] as { passphrase_hash: string; locked: boolean };
  if (row.locked) return "locked";

  if (await matches(passphrase, row.passphrase_hash)) {
    await sql()`UPDATE axiom_account SET failed_attempts = 0, locked_until = NULL`;
    return "ok";
  }

  const updated = await sql()`
    UPDATE axiom_account SET
      failed_attempts = CASE WHEN failed_attempts + 1 >= ${MAX_FAILURES} THEN 0 ELSE failed_attempts + 1 END,
      locked_until = CASE WHEN failed_attempts + 1 >= ${MAX_FAILURES}
        THEN now() + make_interval(mins => ${LOCK_MINUTES}) ELSE locked_until END
    RETURNING (locked_until IS NOT NULL AND locked_until > now()) AS locked`;
  return (updated[0] as { locked: boolean } | undefined)?.locked ? "locked" : "wrong";
}
