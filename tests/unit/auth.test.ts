import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import fc from "fast-check";
import { isPublicPath, safeNextPath } from "@/lib/auth/cookie";
import { hashingWorks, hashPassphrase, verifyPassphrase } from "@/lib/auth/passphrase";
import { generatePassphrase, inForm, passphraseForm } from "@/lib/auth/passphrase-rules";
import {
  clearFailures,
  createLearner,
  createSession,
  everyoneFailedTooOften,
  EVERYONE,
  findSession,
  listSessions,
  liveSessionCount,
  recordAttempt,
  recordFailure,
  replacePassphrase,
  resetPassphrase,
  revokeAllSessions,
  revokeSession,
  revokeSessionById,
  SESSION_DAYS,
  throttleWaitMs,
} from "@/lib/auth/store";
import { BASE_LOCK_MS, FREE_FAILURES } from "@/lib/auth/throttle";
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
  const words = fc.array(fc.constantFrom(...WORDS), { minLength: 6, maxLength: 7 });

  it("of words on the list are kept in the words form, as every one Axiom made before was", () => {
    expect(passphraseForm(generatePassphrase())).toBe("words");
    expect(passphraseForm("yo yo t shirt felt-tip")).toBe("words");
    expect(passphraseForm("my own pass phrase 42")).toBe("exact");
    expect(passphraseForm("correct-horse-battery-staple-zzyzx")).toBe("exact");
  });

  it("of words survive any way of pasting them", () => {
    fc.assert(
      fc.property(
        words,
        fc.constantFrom(" ", "-", "  ", "_", ". ", "\t"),
        fc.boolean(),
        (list, sep, upper) => {
          const canonical = list.join("-");
          const pasted = `  ${list.join(sep)}\n`;
          expect(passphraseForm(pasted)).toBe("words");
          expect(inForm("words", upper ? pasted.toUpperCase() : pasted)).toBe(canonical);
        },
      ),
    );
  });

  it("of your own are compared exactly, bar spaces around and between words", () => {
    expect(inForm("exact", "  My Own\tpass  42 ")).toBe("My Own pass 42");
    expect(inForm("exact", "my own pass 42")).not.toBe(inForm("exact", "My Own pass 42"));
  });

  it("are stored as Argon2id hashes, with Bedrock's settings, that verify only the right passphrase", async () => {
    const p = generatePassphrase();
    const stored = await hashPassphrase(p);
    expect(stored.form).toBe("words");
    expect(stored.hash).toMatch(/^\$argon2id\$v=19\$m=65536,t=3,p=1\$/);
    expect(stored.hash).not.toContain(p);
    expect(await verifyPassphrase(stored.hash, stored.form, p)).toBe(true);
    expect(
      await verifyPassphrase(stored.hash, stored.form, p.toUpperCase().replaceAll(" ", "-")),
    ).toBe(true);
    expect(await verifyPassphrase(stored.hash, stored.form, generatePassphrase())).toBe(false);
    expect(await verifyPassphrase(stored.hash, stored.form, "")).toBe(false);
    expect(await verifyPassphrase("not-a-hash", stored.form, p)).toBe(false);

    const own = await hashPassphrase("Tea at 4, Kolkata!");
    expect(own.form).toBe("exact");
    expect(await verifyPassphrase(own.hash, own.form, " Tea  at 4, Kolkata! ")).toBe(true);
    expect(await verifyPassphrase(own.hash, own.form, "tea at 4, kolkata!")).toBe(false);
  });

  it("made before there was a choice still sign in, in any case and with any separators", async () => {
    // Axiom's earlier settings and form: six words joined by hyphens, 19 MiB, two passes.
    const { hash } = await import("@node-rs/argon2");
    const old = await hash("abacus-abdomen-abide-ability-ablaze-able", {
      algorithm: 2 as never,
      memoryCost: 19_456,
      timeCost: 2,
      parallelism: 1,
    });
    expect(await verifyPassphrase(old, "words", "Abacus Abdomen Abide Ability Ablaze Able")).toBe(
      true,
    );
    expect(await verifyPassphrase(old, "words", "abacus abdomen abide ability ablaze")).toBe(false);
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
    await db.execute(sql`truncate learner, auth_attempt, auth_throttle cascade`);
  });

  const pass = (hash: string) => ({ hash, form: "words" as const });

  it("allows exactly one learner", async () => {
    const first = await createLearner(db, pass("h1"));
    const second = await createLearner(db, pass("h2"));
    expect(first).not.toBeNull();
    expect(second).toBeNull();
  });

  it("finds a live session by its token and never stores the token", async () => {
    const learner = (await createLearner(db, pass("h")))!;
    const { token } = await createSession(db, learner.id, "Chrome on Mac");
    const rows = await db.select().from(session);
    expect(JSON.stringify(rows)).not.toContain(token);
    expect(await findSession(db, token)).toMatchObject({ learnerId: learner.id });
    expect(await findSession(db, newSessionToken())).toBeNull();
    expect(await findSession(db, "")).toBeNull();
  });

  it("expires sessions after 180 days without use, and slides them with use", async () => {
    const learner = (await createLearner(db, pass("h")))!;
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
    const learner = (await createLearner(db, pass("h")))!;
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
    const learner = (await createLearner(db, pass("old")))!;
    const s = await createSession(db, learner.id, null);
    await resetPassphrase(db, learner.id, pass("new"));
    expect(await findSession(db, s.token)).toBeNull();
  });

  it("keeps the device that changed the passphrase signed in, and signs out every other", async () => {
    const learner = (await createLearner(db, pass("old")))!;
    const here = await createSession(db, learner.id, "here");
    const there = await createSession(db, learner.id, "there");
    const kept = (await findSession(db, here.token))!;
    await replacePassphrase(db, learner.id, { hash: "new", form: "exact" }, kept.sessionId);
    expect(await findSession(db, here.token)).not.toBeNull();
    expect(await findSession(db, there.token)).toBeNull();
  });

  it("lists the signed-in devices, the most recently seen first, and signs out one by its id", async () => {
    const learner = (await createLearner(db, pass("h")))!;
    const start = new Date("2026-12-01T00:00:00Z");
    const a = await createSession(db, learner.id, "Safari on iPhone", start);
    await createSession(db, learner.id, "Chrome on Mac", new Date(start.getTime() + DAY));
    const later = new Date(start.getTime() + 2 * DAY);
    const listed = await listSessions(db, learner.id, later);
    expect(listed.map((d) => d.label)).toEqual(["Chrome on Mac", "Safari on iPhone"]);
    const target = listed[1];
    expect(await revokeSessionById(db, learner.id, target.id, later)).toBe(true);
    expect(await findSession(db, a.token, later)).toBeNull();
    expect((await listSessions(db, learner.id, later)).map((d) => d.label)).toEqual([
      "Chrome on Mac",
    ]);
    // Only once, and only for the learner whose device it is.
    expect(await revokeSessionById(db, learner.id, target.id, later)).toBe(false);
    const [kept] = await listSessions(db, learner.id, later);
    expect(
      await revokeSessionById(db, "00000000-0000-0000-0000-000000000000", kept.id, later),
    ).toBe(false);
  });

  it("locks a network out after its fifth failure, for longer each time, and lets a success clear it", async () => {
    const now = new Date("2026-12-01T00:00:00Z");
    for (let i = 1; i < FREE_FAILURES; i++) expect(await recordFailure(db, "net-a", now)).toBe(0);
    expect(await recordFailure(db, "net-a", now)).toBe(BASE_LOCK_MS);
    expect(await throttleWaitMs(db, "net-a", now)).toBe(BASE_LOCK_MS);
    expect(await throttleWaitMs(db, "net-b", now)).toBe(0);
    const after = new Date(now.getTime() + BASE_LOCK_MS);
    expect(await recordFailure(db, "net-a", after)).toBe(2 * BASE_LOCK_MS);
    await clearFailures(db, "net-a");
    expect(await throttleWaitMs(db, "net-a", after)).toBe(0);
  });

  it("holds every network back once they have failed too often together in an hour", async () => {
    const now = new Date();
    for (let i = 0; i < EVERYONE.failures - 1; i++)
      await recordAttempt(db, "sign_in", `net-${i}`, false, now);
    expect(await everyoneFailedTooOften(db, now)).toBe(false);
    await recordAttempt(db, "setup", "net-x", false, now);
    expect(await everyoneFailedTooOften(db, now)).toBe(true);
    expect(await everyoneFailedTooOften(db, new Date(now.getTime() + 61 * 60 * 1000))).toBe(false);
  });

  it("does not count successes against the backstop", async () => {
    const now = new Date();
    for (let i = 0; i < 40; i++) await recordAttempt(db, "sign_in", "net-a", true, now);
    expect(await everyoneFailedTooOften(db, now)).toBe(false);
  });
});
