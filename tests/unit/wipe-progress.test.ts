import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { count, sql } from "drizzle-orm";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";

/**
 * Migration 0005 wipes all learning progress once, as Arnav asked. A database
 * holding progress from before it is migrated forward: every trace of
 * progress goes, and the account, its devices, its settings and the spending
 * records stay.
 */
const WIPE = "0005_wipe_progress";

let client: PGlite;
let db: PgliteDatabase<typeof schema>;
let before: string;

beforeAll(async () => {
  // The migrations as they stood before the wipe.
  before = mkdtempSync(join(tmpdir(), "axiom-migrations-"));
  cpSync("lib/db/migrations", before, { recursive: true });
  const journal = JSON.parse(readFileSync(join(before, "meta/_journal.json"), "utf8"));
  const at = journal.entries.findIndex((e: { tag: string }) => e.tag === WIPE);
  expect(at).toBeGreaterThan(0);
  journal.entries = journal.entries.slice(0, at);
  writeFileSync(join(before, "meta/_journal.json"), JSON.stringify(journal));

  client = new PGlite();
  db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: before });
}, 60_000);

afterAll(async () => {
  await client.close();
  rmSync(before, { recursive: true, force: true });
});

describe("the progress wipe", () => {
  it("clears every kind of progress and keeps the account", async () => {
    // Written in SQL, with the columns of the time: later migrations add to the learner.
    const me = {
      passphraseHash: "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA",
      settings: { theme: "light", timeZone: "Asia/Kolkata" },
    };
    const inserted = await db.execute<{ id: string }>(sql`
      insert into "learner" ("passphrase_hash", "settings")
      values (${me.passphraseHash}, ${JSON.stringify(me.settings)}::jsonb)
      returning "id"`);
    const id = inserted.rows[0].id;
    await db.insert(schema.session).values({
      learnerId: id,
      tokenHash: "device",
      expiresAt: new Date(Date.now() + 1e9),
    });
    // Written in SQL, with the columns of the time: mastered_at became practised_at later.
    await db.execute(sql`
      insert into "concept_state" ("learner_id", "concept_id", "mastered_at")
      values (${id}, 'f1.counting', now())`);
    await db.insert(schema.lessonProgress).values({
      learnerId: id,
      lessonId: "f1.counting",
      contentVersion: "1",
      status: "completed",
    });
    const [set] = await db
      .insert(schema.practiceSet)
      .values({
        learnerId: id,
        context: "lesson",
        purpose: "lesson",
        lessonId: "f1.counting",
        conceptIds: ["f1.counting"],
      })
      .returning();
    // Written in SQL, with the columns of the time: the table has gained columns since.
    const {
      rows: [item],
    } = await db.execute<{ id: string }>(sql`
      insert into "item_instance" ("learner_id", "template_id", "concept_ids", "mode", "kind",
        "source", "generator_version", "prompt", "key", "context", "practice_set_id")
      values (${id}, 'f1.counting.pairs', array['f1.counting'], 'fluency', 'computation',
        'template', '1', '{"text":"How many?"}'::jsonb, '{"answer":3}'::jsonb, 'lesson', ${set.id})
      returning "id"`);
    await db.insert(schema.attempt).values({
      learnerId: id,
      itemInstanceId: item.id,
      answer: { value: 3 },
      score: 1,
      outcome: "correct",
      grader: "exact",
    });
    await db.insert(schema.tutorMessage).values({
      learnerId: id,
      itemInstanceId: item.id,
      role: "learner",
      content: "Where do I start?",
    });
    await db.insert(schema.capstoneSubmission).values({
      learnerId: id,
      capstoneId: "f1.mini-1",
      draft: 1,
      body: "A draft.",
      status: "draft",
    });
    await db.insert(schema.learnDecision).values({
      learnerId: id,
      action: "lesson",
      lessonId: "f1.counting",
      reason: "The first lesson.",
    });
    await db.insert(schema.aiUsage).values({
      learnerId: id,
      purpose: "tutor",
      model: "claude-sonnet-5-5",
      costUsd: "0.01",
    });

    await migrate(db, { migrationsFolder: "lib/db/migrations" });

    const size = async (table: Parameters<ReturnType<typeof db.select>["from"]>[0]) => {
      const [row] = await db.select({ n: count() }).from(table);
      return row.n;
    };
    for (const table of [
      schema.conceptState,
      schema.lessonProgress,
      schema.practiceSet,
      schema.itemInstance,
      schema.attempt,
      schema.tutorMessage,
      schema.capstoneSubmission,
      schema.learnDecision,
    ]) {
      expect(await size(table)).toBe(0);
    }
    const [kept] = await db.select().from(schema.learner);
    expect(kept.id).toBe(id);
    expect(kept.passphraseHash).toBe(me.passphraseHash);
    expect(kept.settings).toEqual(me.settings);
    expect(await size(schema.session)).toBe(1);
    expect(await size(schema.aiUsage)).toBe(1);
  });

  it("runs once: progress made after it stays", async () => {
    const [me] = await db.select().from(schema.learner);
    await db.insert(schema.conceptState).values({ learnerId: me.id, conceptId: "f1.counting" });
    await migrate(db, { migrationsFolder: "lib/db/migrations" });
    const [row] = await db.select({ n: count() }).from(schema.conceptState);
    expect(row.n).toBe(1);
  });
});
