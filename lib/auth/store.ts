/**
 * Database side of authentication, free of Next.js so it can be tested
 * directly against an in-memory Postgres.
 */
import { and, count, desc, eq, gt, isNull, lt, ne, sql } from "drizzle-orm";
import type { AppDb } from "@/lib/db/types";
import { authAttempt, authThrottle, learner, session } from "@/lib/db/schema";
import type { PassphraseForm } from "./passphrase-rules";
import { afterFailure, lockRemainingMs, type ThrottleState } from "./throttle";
import { hashToken, newSessionToken } from "./tokens";

export const SESSION_DAYS = 180;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Axiom's backstop beside the per-network throttle (lib/auth/throttle.ts):
 * failures from every network together, in an hour. Bedrock has no such
 * limit; Axiom keeps it, so that guessing spread over many networks is
 * slowed too.
 */
export const EVERYONE = { windowMs: DAY_MS / 24, failures: 30 };

export type AttemptKind = "sign_in" | "setup" | "reset" | "change";

export async function learnerCount(db: AppDb): Promise<number> {
  const [row] = await db.select({ n: count() }).from(learner);
  return row.n;
}

export async function onlyLearner(db: AppDb) {
  const rows = await db.select().from(learner).limit(2);
  if (rows.length > 1) throw new Error("Axiom expects exactly one learner");
  return rows[0] ?? null;
}

export type StoredPassphrase = { hash: string; form: PassphraseForm };

/** Creates the learner. Refuses if one already exists: Axiom has one learner. */
export async function createLearner(db: AppDb, passphrase: StoredPassphrase) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`lock table ${learner} in exclusive mode`);
    const existing = await tx.select({ id: learner.id }).from(learner).limit(1);
    if (existing.length > 0) return null;
    const [row] = await tx
      .insert(learner)
      .values({ passphraseHash: passphrase.hash, passphraseForm: passphrase.form })
      .returning();
    return row;
  });
}

/**
 * Replaces the passphrase and signs out every device but the one kept: the
 * one that changed it in Settings, or none when the setup link reset it.
 */
export async function replacePassphrase(
  db: AppDb,
  learnerId: string,
  passphrase: StoredPassphrase,
  keepSessionId: string | null,
  now = new Date(),
) {
  await db.transaction(async (tx) => {
    await tx
      .update(learner)
      .set({
        passphraseHash: passphrase.hash,
        passphraseForm: passphrase.form,
        passphraseSetAt: now,
      })
      .where(eq(learner.id, learnerId));
    await tx
      .update(session)
      .set({ revokedAt: now })
      .where(
        and(
          eq(session.learnerId, learnerId),
          isNull(session.revokedAt),
          keepSessionId ? ne(session.id, keepSessionId) : undefined,
        ),
      );
  });
}

/** Replaces the passphrase and signs out every device: the setup link's reset. */
export async function resetPassphrase(
  db: AppDb,
  learnerId: string,
  passphrase: StoredPassphrase,
  now = new Date(),
) {
  await replacePassphrase(db, learnerId, passphrase, null, now);
}

export async function createSession(
  db: AppDb,
  learnerId: string,
  deviceLabel: string | null,
  now = new Date(),
): Promise<{ token: string; expiresAt: Date }> {
  const token = newSessionToken();
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * DAY_MS);
  await db.insert(session).values({
    learnerId,
    tokenHash: hashToken(token),
    deviceLabel,
    createdAt: now,
    lastSeenAt: now,
    expiresAt,
  });
  return { token, expiresAt };
}

/**
 * Looks up a live session by its token. Sessions slide: once a day of use,
 * the expiry moves out to a full 180 days again.
 */
export async function findSession(db: AppDb, token: string, now = new Date()) {
  if (!token || token.length > 100) return null;
  const [row] = await db
    .select({ id: session.id, learnerId: session.learnerId, lastSeenAt: session.lastSeenAt })
    .from(session)
    .where(
      and(
        eq(session.tokenHash, hashToken(token)),
        isNull(session.revokedAt),
        gt(session.expiresAt, now),
      ),
    )
    .limit(1);
  if (!row) return null;
  if (now.getTime() - row.lastSeenAt.getTime() > DAY_MS) {
    await db
      .update(session)
      .set({ lastSeenAt: now, expiresAt: new Date(now.getTime() + SESSION_DAYS * DAY_MS) })
      .where(eq(session.id, row.id));
  }
  return { sessionId: row.id, learnerId: row.learnerId };
}

export async function revokeSession(db: AppDb, token: string, now = new Date()) {
  await db
    .update(session)
    .set({ revokedAt: now })
    .where(and(eq(session.tokenHash, hashToken(token)), isNull(session.revokedAt)));
}

export async function revokeAllSessions(db: AppDb, learnerId: string, now = new Date()) {
  await db
    .update(session)
    .set({ revokedAt: now })
    .where(and(eq(session.learnerId, learnerId), isNull(session.revokedAt)));
}

export type Device = {
  id: string;
  label: string | null;
  signedInAt: Date;
  lastSeenAt: Date;
};

/** Every device signed in now, the most recently seen first. */
export async function listSessions(db: AppDb, learnerId: string, now = new Date()) {
  return db
    .select({
      id: session.id,
      label: session.deviceLabel,
      signedInAt: session.createdAt,
      lastSeenAt: session.lastSeenAt,
    })
    .from(session)
    .where(
      and(eq(session.learnerId, learnerId), isNull(session.revokedAt), gt(session.expiresAt, now)),
    )
    .orderBy(desc(session.lastSeenAt), desc(session.createdAt));
}

/** Signs one device out. True when it was signed in, and the learner's. */
export async function revokeSessionById(
  db: AppDb,
  learnerId: string,
  sessionId: string,
  now = new Date(),
): Promise<boolean> {
  const rows = await db
    .update(session)
    .set({ revokedAt: now })
    .where(
      and(eq(session.id, sessionId), eq(session.learnerId, learnerId), isNull(session.revokedAt)),
    )
    .returning({ id: session.id });
  return rows.length === 1;
}

export async function liveSessionCount(db: AppDb, learnerId: string, now = new Date()) {
  const [row] = await db
    .select({ n: count() })
    .from(session)
    .where(
      and(eq(session.learnerId, learnerId), isNull(session.revokedAt), gt(session.expiresAt, now)),
    );
  return row.n;
}

export async function recordAttempt(
  db: AppDb,
  kind: AttemptKind,
  ipHash: string,
  succeeded: boolean,
  now = new Date(),
) {
  await db.insert(authAttempt).values({ kind, ipHash, succeeded, createdAt: now });
  // Keep the table small: attempts older than a week are no longer useful.
  await db
    .delete(authAttempt)
    .where(lt(authAttempt.createdAt, new Date(now.getTime() - 7 * DAY_MS)));
}

/** True when every network together has failed too often in the last hour. */
export async function everyoneFailedTooOften(db: AppDb, now = new Date()) {
  const [everyone] = await db
    .select({ n: count() })
    .from(authAttempt)
    .where(
      and(
        eq(authAttempt.succeeded, false),
        gt(authAttempt.createdAt, new Date(now.getTime() - EVERYONE.windowMs)),
      ),
    );
  return everyone.n >= EVERYONE.failures;
}

async function readThrottle(db: AppDb, networkHash: string): Promise<ThrottleState | null> {
  const [row] = await db
    .select()
    .from(authThrottle)
    .where(eq(authThrottle.networkHash, networkHash))
    .limit(1);
  return row ?? null;
}

/** Milliseconds this network must still wait, or 0. */
export async function throttleWaitMs(db: AppDb, networkHash: string, now = new Date()) {
  return lockRemainingMs(await readThrottle(db, networkHash), now);
}

/** Records a failed attempt and returns the new lock, in milliseconds (0 if none). */
export async function recordFailure(db: AppDb, networkHash: string, now = new Date()) {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(authThrottle)
      .where(eq(authThrottle.networkHash, networkHash))
      .for("update");
    const next = afterFailure(row ?? null, now);
    await tx
      .insert(authThrottle)
      .values({ networkHash, ...next })
      .onConflictDoUpdate({ target: authThrottle.networkHash, set: next });
    return lockRemainingMs(next, now);
  });
}

/** A success from the network clears its run of failures at once. */
export async function clearFailures(db: AppDb, networkHash: string) {
  await db.delete(authThrottle).where(eq(authThrottle.networkHash, networkHash));
}
