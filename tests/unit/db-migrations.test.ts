import { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { LATEST_MIGRATION_AT } from "@/lib/db/latest-migration";
import * as schema from "@/lib/db/schema";

/**
 * Applies every migration to an empty, in-memory Postgres and checks that the
 * schema enforces what the application relies on.
 */
let client: PGlite;
let db: PgliteDatabase<typeof schema>;

async function newLearner() {
  const [row] = await db
    .insert(schema.learner)
    .values({ passphraseHash: "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA" })
    .returning();
  return row;
}

async function newItem(learnerId: string) {
  const [row] = await db
    .insert(schema.itemInstance)
    .values({
      learnerId,
      templateId: "f1.place-value.read",
      conceptIds: ["f1.place-value"],
      mode: "fluency",
      kind: "computation",
      source: "template",
      generatorVersion: "1",
      prompt: { text: "What is the value of the 4 in 1,482?" },
      key: { answer: 400 },
      context: "lesson",
    })
    .returning();
  return row;
}

beforeAll(async () => {
  client = new PGlite();
  db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: "lib/db/migrations" });
}, 60_000);

afterAll(async () => {
  await client.close();
});

describe("migrations", () => {
  it("create every table the application expects", async () => {
    const result = await db.execute<{ table_name: string }>(
      sql`select table_name from information_schema.tables where table_schema = 'public' order by table_name`,
    );
    expect(result.rows.map((r) => r.table_name)).toEqual([
      "ai_usage",
      "attempt",
      "auth_attempt",
      "auth_throttle",
      "capstone_submission",
      "concept_state",
      "item_instance",
      "learn_decision",
      "learner",
      "lesson_progress",
      "practice_set",
      "problem_report",
      "session",
      "tutor_message",
      "variant",
      "variant_batch",
    ]);
  });

  it("record the newest migration as the health report expects to find it", async () => {
    const result = await db.execute<{ latest: string | null }>(
      sql`select max(created_at)::text as latest from drizzle.__drizzle_migrations`,
    );
    expect(Number(result.rows[0]?.latest)).toBe(LATEST_MIGRATION_AT);
    expect(LATEST_MIGRATION_AT).toBeGreaterThan(0);
  });

  it("are idempotent when run again", async () => {
    await expect(migrate(db, { migrationsFolder: "lib/db/migrations" })).resolves.not.toThrow();
  });
});

describe("constraints", () => {
  it("store only a hash for the learner and generate ids", async () => {
    const learner = await newLearner();
    expect(learner.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(Object.keys(learner)).not.toContain("passphrase");
  });

  it("refuse two sessions with the same token hash", async () => {
    const learner = await newLearner();
    const row = { learnerId: learner.id, tokenHash: "abc", expiresAt: new Date(Date.now() + 1e9) };
    await db.insert(schema.session).values(row);
    await expect(db.insert(schema.session).values(row)).rejects.toThrow();
  });

  it("keep scores between 0 and 1 and hint levels between 0 and 3", async () => {
    const learner = await newLearner();
    const item = await newItem(learner.id);
    const base = {
      learnerId: learner.id,
      itemInstanceId: item.id,
      answer: { value: 400 },
      outcome: "correct" as const,
      grader: "exact" as const,
    };
    await expect(db.insert(schema.attempt).values({ ...base, score: 1 })).resolves.toBeDefined();
    await expect(db.insert(schema.attempt).values({ ...base, score: 1.5 })).rejects.toThrow();
    await expect(
      db.insert(schema.attempt).values({ ...base, score: 0.5, hintLevel: 4 }),
    ).rejects.toThrow();
  });

  it("keep one memory state per learner and concept", async () => {
    const learner = await newLearner();
    const row = { learnerId: learner.id, conceptId: "f1.counting" };
    await db.insert(schema.conceptState).values(row);
    await expect(db.insert(schema.conceptState).values(row)).rejects.toThrow();
    await expect(
      db.insert(schema.conceptState).values({ ...row, conceptId: "f1.addition", difficulty: 11 }),
    ).rejects.toThrow();
  });

  it("remove a learner's data when the learner is removed", async () => {
    const learner = await newLearner();
    const item = await newItem(learner.id);
    await db.insert(schema.session).values({
      learnerId: learner.id,
      tokenHash: `t-${learner.id}`,
      expiresAt: new Date(Date.now() + 1e9),
    });
    await db.insert(schema.attempt).values({
      learnerId: learner.id,
      itemInstanceId: item.id,
      answer: {},
      score: 0,
      outcome: "incorrect",
      grader: "exact",
    });
    await db.delete(schema.learner).where(eq(schema.learner.id, learner.id));
    const sessions = await db
      .select()
      .from(schema.session)
      .where(eq(schema.session.learnerId, learner.id));
    const attempts = await db
      .select()
      .from(schema.attempt)
      .where(eq(schema.attempt.learnerId, learner.id));
    expect(sessions).toEqual([]);
    expect(attempts).toEqual([]);
  });

  it("record AI spending with exact decimal costs", async () => {
    const [row] = await db
      .insert(schema.aiUsage)
      .values({ purpose: "tutor", model: "claude-sonnet-5-5", costUsd: "0.001234" })
      .returning();
    expect(row.costUsd).toBe("0.001234");
  });
});
