/**
 * Database side of authentication, free of Next.js so it can be tested
 * directly against an in-memory Postgres.
 */
import { and, count, eq, gt, isNull, lt, sql } from "drizzle-orm";
import type { AppDb } from "@/lib/db/types";
import { authAttempt, learner, session } from "@/lib/db/schema";
import { hashToken, newSessionToken } from "./tokens";

export const SESSION_DAYS = 180;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Failed sign-ins allowed per address in 15 minutes, and in total per hour. */
export const LIMITS = {
  perIpWindowMs: 15 * 60 * 1000,
  perIp: 5,
  globalWindowMs: DAY_MS / 24,
  global: 30,
};

export type AttemptKind = "sign_in" | "setup" | "reset";

export async function learnerCount(db: AppDb): Promise<number> {
  const [row] = await db.select({ n: count() }).from(learner);
  return row.n;
}

export async function onlyLearner(db: AppDb) {
  const rows = await db.select().from(learner).limit(2);
  if (rows.length > 1) throw new Error("Axiom expects exactly one learner");
  return rows[0] ?? null;
}

/** Creates the learner. Refuses if one already exists: Axiom has one learner. */
export async function createLearner(db: AppDb, passphraseHash: string) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`lock table ${learner} in exclusive mode`);
    const existing = await tx.select({ id: learner.id }).from(learner).limit(1);
    if (existing.length > 0) return null;
    const [row] = await tx.insert(learner).values({ passphraseHash }).returning();
    return row;
  });
}

/** Replaces the passphrase and signs out every device. */
export async function resetPassphrase(
  db: AppDb,
  learnerId: string,
  passphraseHash: string,
  now = new Date(),
) {
  await db.transaction(async (tx) => {
    await tx
      .update(learner)
      .set({ passphraseHash, passphraseSetAt: now })
      .where(eq(learner.id, learnerId));
    await tx
      .update(session)
      .set({ revokedAt: now })
      .where(and(eq(session.learnerId, learnerId), isNull(session.revokedAt)));
  });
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

/** True when this address, or everyone together, has failed too often recently. */
export async function isRateLimited(
  db: AppDb,
  kind: AttemptKind,
  ipHash: string,
  now = new Date(),
) {
  const failed = (since: number) =>
    and(
      eq(authAttempt.kind, kind),
      eq(authAttempt.succeeded, false),
      gt(authAttempt.createdAt, new Date(now.getTime() - since)),
    );
  const [mine] = await db
    .select({ n: count() })
    .from(authAttempt)
    .where(and(failed(LIMITS.perIpWindowMs), eq(authAttempt.ipHash, ipHash)));
  if (mine.n >= LIMITS.perIp) return true;
  const [everyone] = await db
    .select({ n: count() })
    .from(authAttempt)
    .where(failed(LIMITS.globalWindowMs));
  return everyone.n >= LIMITS.global;
}
