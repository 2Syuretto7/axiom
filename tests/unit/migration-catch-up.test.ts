import { PGlite } from "@electric-sql/pglite";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { describe, expect, it } from "vitest";
import { catchUp, planCatchUp } from "../../lib/db/catch-up.mjs";

/**
 * A preview's database branch outlives its migrations' numbering: it can
 * record this branch's migration before another branch's merges first.
 */

const AUTH = { hash: "auth", when: 100 };
const ATTEMPTS = { hash: "attempts", when: 200 };
const TUTOR = { hash: "tutor", when: 300 };
/** This branch's migration, generated at 400, renumbered after main's at 500. */
const REVIEW = { hash: "review", when: 500 };

const row = (id: number, hash: string, createdAt: number) => ({ id, hash, createdAt });

describe("planCatchUp", () => {
  it("re-dates a renumbered migration and applies the one main gained before it", () => {
    const plan = planCatchUp(
      [AUTH, ATTEMPTS, TUTOR, REVIEW],
      [row(1, "auth", 100), row(2, "attempts", 200), row(3, "review", 400)],
    );
    expect(plan).toEqual({ redate: [{ id: 3, to: 500 }], apply: [2] });
  });

  it("leaves a branch made from production to Drizzle", () => {
    const plan = planCatchUp(
      [AUTH, ATTEMPTS, TUTOR, REVIEW],
      [row(1, "auth", 100), row(2, "attempts", 200), row(3, "tutor", 300)],
    );
    expect(plan).toEqual({ redate: [], apply: [] });
  });

  it("does nothing for an empty database or one already in line", () => {
    expect(planCatchUp([AUTH, ATTEMPTS], [])).toEqual({ redate: [], apply: [] });
    const all = [AUTH, ATTEMPTS, TUTOR, REVIEW].map((m, i) => row(i + 1, m.hash, m.when));
    expect(planCatchUp([AUTH, ATTEMPTS, TUTOR, REVIEW], all)).toEqual({ redate: [], apply: [] });
  });

  it("never applies a migration recorded under its time, even if its file has changed since", () => {
    const plan = planCatchUp(
      [AUTH, ATTEMPTS],
      [row(1, "auth-before-an-edit", 100), row(2, "attempts", 200)],
    );
    expect(plan).toEqual({ redate: [], apply: [] });
  });

  it("applies only what is older than the newest recorded migration, in journal order", () => {
    const plan = planCatchUp(
      [AUTH, ATTEMPTS, TUTOR, REVIEW],
      [row(1, "auth", 100), row(2, "review", 400)],
    );
    expect(plan).toEqual({ redate: [{ id: 2, to: 500 }], apply: [1, 2] });
  });
});

/** PGlite, spoken to as the build script speaks to node-postgres. */
function asClient(db: PGlite) {
  return {
    query: async (text: string, params?: unknown[]) =>
      params ? await db.query(text, params) : ((await db.exec(text)).at(-1) ?? { rows: [] }),
  };
}

const MIGRATIONS = "lib/db/migrations";

describe("catchUp on a real database", () => {
  it("does nothing to a database Drizzle has never migrated", async () => {
    const db = new PGlite();
    const plan = await catchUp(asClient(db), readMigrationFiles({ migrationsFolder: MIGRATIONS }));
    expect(plan).toEqual({ redate: [], apply: [] });
    await db.close();
  });

  it("re-dates a renumbered migration and applies the one main gained, so Drizzle then runs nothing twice", async () => {
    const files = readMigrationFiles({ migrationsFolder: MIGRATIONS });
    const mains = files.at(-2)!;
    const own = files.at(-1)!;

    // A preview branch's database: it ran every migration up to main's
    // newest but one, then its own, recorded before it was renumbered to
    // come after main's. It never ran main's.
    const db = new PGlite();
    const client = asClient(db);
    await db.exec(
      "create schema drizzle; create table drizzle.__drizzle_migrations (id serial primary key, hash text not null, created_at bigint)",
    );
    const record = (hash: string, when: number) =>
      db.query("insert into drizzle.__drizzle_migrations (hash, created_at) values ($1, $2)", [
        hash,
        when,
      ]);
    for (const file of files.slice(0, -2)) {
      for (const statement of file.sql) if (statement.trim()) await db.exec(statement);
      await record(file.hash, file.folderMillis);
    }
    for (const statement of own.sql) if (statement.trim()) await db.exec(statement);
    await record(own.hash, mains.folderMillis - 1);

    const plan = await catchUp(client, files);
    expect(plan.redate).toHaveLength(1);
    expect(plan.apply).toEqual([files.length - 2]);

    const { rows } = await db.query<{ hash: string; created_at: string }>(
      "select hash, created_at::text from drizzle.__drizzle_migrations order by created_at",
    );
    expect(rows.map((r) => [r.hash, Number(r.created_at)])).toEqual(
      files.map((f) => [f.hash, f.folderMillis]),
    );
    await migrate(drizzle({ client: db }), { migrationsFolder: MIGRATIONS });
    const { rows: count } = await db.query<{ n: number }>(
      "select count(*)::int as n from drizzle.__drizzle_migrations",
    );
    expect(count[0].n).toBe(files.length);
    await db.close();
  }, 60_000);
});
