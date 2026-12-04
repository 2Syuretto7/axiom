import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import fc from "fast-check";
import { isPublicPath, safeNextPath } from "@/lib/auth/cookie";
import {
  generatePassphrase,
  hashingWorks,
  hashPassphrase,
  normalisePassphrase,
  PASSPHRASE_BITS,
  verifyPassphrase,
} from "@/lib/auth/passphrase";
import {
  createLearner,
  createSession,
  findSession,
  isRateLimited,
  LIMITS,
  liveSessionCount,
  recordAttempt,
  resetPassphrase,
  revokeAllSessions,
  revokeSession,
  SESSION_DAYS,
} from "@/lib/auth/store";
import { hashIp, hashToken, newSessionToken, safeEqual } from "@/lib/auth/tokens";
import { WORDS } from "@/lib/auth/wordlist";
import { session } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { freshDatabase } from "../support/pglite";

const DAY = 24 * 60 * 60 * 1000;

describe("wordlist", () => {
  it("is the full EFF large list of 7,776 distinct lowercase words", () => {
    expect(WORDS).toHaveLength(7776);
    expect(new Set(WORDS).size).toBe(7776);
    for (const w of WORDS) expect(w).toMatch(/^[a-z]+(-[a-z]+)?$/);
  });
});

describe("passphrases", () => {
  it("have six words and about 77.5 bits of entropy", () => {
    const p = generatePassphrase();
    expect(p.split("-").length).toBeGreaterThanOrEqual(6);
    expect(PASSPHRASE_BITS).toBeGreaterThan(77);
  });

  it("are different every time", () => {
    const seen = new Set(Array.from({ length: 200 }, () => generatePassphrase()));
    expect(seen.size).toBe(200);
  });

  it("survive any way of pasting them", () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(...WORDS.filter((w) => !w.includes("-"))), {
          minLength: 6,
          maxLength: 6,
        }),
        fc.constantFrom(" ", "-", "  ", "_", ". ", "\t"),
        fc.boolean(),
        (words, sep, upper) => {
          const canonical = words.join("-");
          const pasted = `  ${words.join(sep)}\n`;
          expect(normalisePassphrase(upper ? pasted.toUpperCase() : pasted)).toBe(canonical);
        },
      ),
    );
  });

  it("are stored as Argon2id hashes that verify only the right passphrase", async () => {
    const p = generatePassphrase();
    const h = await hashPassphrase(p);
    expect(h).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(h).not.toContain(p);
    expect(await verifyPassphrase(h, p)).toBe(true);
    expect(await verifyPassphrase(h, p.toUpperCase().replaceAll("-", " "))).toBe(true);
    expect(await verifyPassphrase(h, generatePassphrase())).toBe(false);
    expect(await verifyPassphrase(h, "")).toBe(false);
    expect(await verifyPassphrase("not-a-hash", p)).toBe(false);
  });

  it("can show the health report that hashing works here", async () => {
    await expect(hashingWorks()).resolves.toBeUndefined();
  });
});

describe("tokens", () => {
  it("carry 256 bits and are stored only as SHA-256", () => {
    const t = newSessionToken();
    expect(Buffer.from(t, "base64url")).toHaveLength(32);
    expect(hashToken(t)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(t)).not.toBe(t);
  });

  it("compare in constant time and exactly", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
    expect(safeEqual("", "x")).toBe(false);
  });

  it("hash addresses with a key", () => {
    expect(hashIp("1.2.3.4", "k1")).not.toBe(hashIp("1.2.3.4", "k2"));
    expect(hashIp("1.2.3.4", "k1")).not.toContain("1.2.3.4");
  });
});

describe("redirect targets after sign-in", () => {
  it("allow only same-site paths", () => {
    expect(safeNextPath("/settings")).toBe("/settings");
    expect(safeNextPath("/learn?x=1")).toBe("/learn?x=1");
    for (const bad of ["//evil.example", "https://evil.example", "/\\evil", "evil", "", null, 3]) {
      expect(safeNextPath(bad)).toBe("/");
    }
    expect(safeNextPath("/sign-in")).toBe("/");
  });

  it("know which paths are public", () => {
    expect(isPublicPath("/sign-in")).toBe(true);
    expect(isPublicPath("/setup")).toBe(true);
    expect(isPublicPath("/api/health")).toBe(true);
    expect(isPublicPath("/api/cron/variants")).toBe(true);
    expect(isPublicPath("/api/tutor")).toBe(false);
    expect(isPublicPath("/")).toBe(false);
    expect(isPublicPath("/settings")).toBe(false);
    expect(isPublicPath("/sign-in-elsewhere")).toBe(false);
  });
});

describe("store", () => {
  let db: AppDb;
  let close: () => Promise<void>;

  beforeAll(async () => {
    ({ db, close } = await freshDatabase());
  }, 60_000);
  afterAll(() => close());
  beforeEach(async () => {
    await db.execute(sql`truncate learner, auth_attempt cascade`);
  });

  it("allows exactly one learner", async () => {
    const first = await createLearner(db, "h1");
    const second = await createLearner(db, "h2");
    expect(first).not.toBeNull();
    expect(second).toBeNull();
  });

  it("finds a live session by its token and never stores the token", async () => {
    const learner = (await createLearner(db, "h"))!;
    const { token } = await createSession(db, learner.id, "Chrome on Mac");
    const rows = await db.select().from(session);
    expect(JSON.stringify(rows)).not.toContain(token);
    expect(await findSession(db, token)).toMatchObject({ learnerId: learner.id });
    expect(await findSession(db, newSessionToken())).toBeNull();
    expect(await findSession(db, "")).toBeNull();
  });

  it("expires sessions after 180 days without use, and slides them with use", async () => {
    const learner = (await createLearner(db, "h"))!;
    const start = new Date("2026-01-01T00:00:00Z");
    const { token } = await createSession(db, learner.id, null, start);
    const day = (n: number) => new Date(start.getTime() + n * DAY);
    // Used on day 100, so it now lasts until day 280, and still works on day 250.
    expect(await findSession(db, token, day(100))).not.toBeNull();
    expect(await findSession(db, token, day(250))).not.toBeNull();
    // Unused for more than 180 days after day 250: expired.
    expect(await findSession(db, token, day(250 + SESSION_DAYS + 1))).toBeNull();
  });

  it("signs out one device or all of them", async () => {
    const learner = (await createLearner(db, "h"))!;
    const a = await createSession(db, learner.id, "a");
    const b = await createSession(db, learner.id, "b");
    const c = await createSession(db, learner.id, "c");
    expect(await liveSessionCount(db, learner.id)).toBe(3);
    await revokeSession(db, a.token);
    expect(await findSession(db, a.token)).toBeNull();
    expect(await liveSessionCount(db, learner.id)).toBe(2);
    await revokeAllSessions(db, learner.id);
    expect(await findSession(db, b.token)).toBeNull();
    expect(await findSession(db, c.token)).toBeNull();
  });

  it("signs out every device when the passphrase is reset", async () => {
    const learner = (await createLearner(db, "old"))!;
    const s = await createSession(db, learner.id, null);
    await resetPassphrase(db, learner.id, "new");
    expect(await findSession(db, s.token)).toBeNull();
  });

  it("limits failed sign-ins per address and in total", async () => {
    const now = new Date();
    for (let i = 0; i < LIMITS.perIp - 1; i++)
      await recordAttempt(db, "sign_in", "ip-a", false, now);
    expect(await isRateLimited(db, "sign_in", "ip-a", now)).toBe(false);
    await recordAttempt(db, "sign_in", "ip-a", false, now);
    expect(await isRateLimited(db, "sign_in", "ip-a", now)).toBe(true);
    expect(await isRateLimited(db, "sign_in", "ip-b", now)).toBe(false);
    // The window passes.
    expect(
      await isRateLimited(db, "sign_in", "ip-a", new Date(now.getTime() + 16 * 60 * 1000)),
    ).toBe(false);
    // Many addresses together hit the global limit.
    for (let i = 0; i < LIMITS.global; i++)
      await recordAttempt(db, "sign_in", `ip-${i}`, false, now);
    expect(await isRateLimited(db, "sign_in", "ip-fresh", now)).toBe(true);
  });

  it("does not count successful sign-ins against the limit", async () => {
    const now = new Date();
    for (let i = 0; i < 10; i++) await recordAttempt(db, "sign_in", "ip-a", true, now);
    expect(await isRateLimited(db, "sign_in", "ip-a", now)).toBe(false);
  });
});
