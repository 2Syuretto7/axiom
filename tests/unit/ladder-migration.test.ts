import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";

/**
 * Migration 0009 renames mastery to Practice: practised_at takes every
 * mastered_at already kept, so nothing practised before the ladder is lost,
 * and mastered_at stays for a rollback.
 */
const LADDER = "0009_ladder";

let client: PGlite;
let db: PgliteDatabase<typeof schema>;
let before: string;

beforeAll(async () => {
  // The migrations as they stood before the ladder.
  before = mkdtempSync(join(tmpdir(), "axiom-migrations-"));
  cpSync("lib/db/migrations", before, { recursive: true });
  const journal = JSON.parse(readFileSync(join(before, "meta/_journal.json"), "utf8"));
  const at = journal.entries.findIndex((e: { tag: string }) => e.tag === LADDER);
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

describe("the ladder migration", () => {
  it("carries mastered_at over to practised_at, and keeps it", async () => {
    // Written in SQL, with the columns of the time, as the rows below are.
    const inserted = await db.execute<{ id: string }>(sql`
      insert into "learner" ("passphrase_hash")
      values ('$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA')
      returning "id"`);
    const me = { id: inserted.rows[0].id };
    const practised = new Date("2026-12-03T10:00:00Z");
    // Written in SQL, with the columns of the time.
    await db.execute(sql`
      insert into "concept_state" ("learner_id", "concept_id", "mastered_at")
      values (${me.id}, 'f1.counting', ${practised.toISOString()}::timestamptz),
             (${me.id}, 'f1.statements', null)`);

    await migrate(db, { migrationsFolder: "lib/db/migrations" });

    const rows = await db
      .select()
      .from(schema.conceptState)
      .where(eq(schema.conceptState.learnerId, me.id));
    const by = new Map(rows.map((r) => [r.conceptId, r]));
    expect(by.get("f1.counting")?.practisedAt?.toISOString()).toBe(practised.toISOString());
    expect(by.get("f1.counting")?.masteredAt?.toISOString()).toBe(practised.toISOString());
    expect(by.get("f1.statements")?.practisedAt).toBeNull();
  });
});
