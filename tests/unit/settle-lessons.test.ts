import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { and, eq, inArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Answer, AnswerSpec } from "@/lib/assess/answers";
import { loadContent } from "@/lib/content/load";
import * as schema from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { buildEngineGraph, itemsByConcept } from "@/lib/learn/content-graph";
import { RECALLS_PER_SET } from "@/lib/learn/review";
import {
  createPracticeSet,
  readSet,
  reopenLessonSet,
  startItem,
  submitAnswer,
} from "@/lib/learn/store";
import { markByAnchors } from "../support/anchor-grader";

/**
 * Migration 0007 settles lessons again, once, under the rule that a lesson is
 * complete only when every one of its own questions is right. Lessons
 * completed under the old rule are written as it left them, and the
 * migration's statements are run over them: questions get their roles, and a
 * lesson completed with a shown solution on one of its own questions is
 * Incomplete again, to be picked up with a fresh question in that one's
 * place. (Written with today's schema, so that columns added later do not
 * break it; the migrator itself runs each migration once.)
 */
const SETTLE = readFileSync("lib/db/migrations/0007_settle_lessons.sql", "utf8")
  .split("--> statement-breakpoint")
  .map((statement) => statement.trim())
  .filter(Boolean);
const content = loadContent();
const graph = buildEngineGraph(content, { drafts: true });
const deps = { itemsByConcept: itemsByConcept(content), typical: graph.typical, random: () => 0.5 };
const t = new Date("2026-12-03T09:00:00Z");

let client: PGlite;
let db: AppDb;

beforeAll(async () => {
  client = new PGlite();
  const d = drizzle({ client, schema });
  await migrate(d, { migrationsFolder: "lib/db/migrations" });
  db = d as unknown as AppDb;
}, 60_000);

afterAll(async () => {
  await client.close();
});

/** Runs migration 0007's statements, as the migrator did once on each database. */
async function settleAsTheMigrationDoes() {
  for (const statement of SETTLE) await db.execute(sql.raw(statement));
}

function rightAnswer(spec: AnswerSpec): Answer {
  if (spec.kind === "expression") return { kind: "expression", latex: spec.expected };
  if (spec.kind === "word") return { kind: "word", text: spec.expected };
  if (spec.kind === "choice") return { kind: "choice", selected: spec.correct };
  throw new Error(`No key answer for ${spec.kind}`);
}

/**
 * A learner who finished Statements under the old rule, with Counting
 * mastered earlier: the set's recall questions, then its own, every one
 * finished, the first own question by its shown solution or, when `faulty`,
 * reported as a problem.
 */
async function finishedTheOldWay(how: "shown" | "right" | "faulty") {
  const [me] = await db
    .insert(schema.learner)
    .values({ passphraseHash: "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA" })
    .returning();
  await db.insert(schema.conceptState).values({
    learnerId: me.id,
    conceptId: "f1.counting",
    practisedAt: new Date("2026-11-20T09:00:00Z"),
    stability: 10,
    difficulty: 5,
    lastReviewedAt: new Date("2026-11-25T09:00:00Z"),
    dueAt: new Date("2026-12-05T09:00:00Z"),
  });
  const setId = (await createPracticeSet(
    db,
    me.id,
    {
      context: "lesson",
      purpose: "lesson",
      lessonId: "f1.statements",
      conceptIds: ["f1.statements"],
      reviewsBesides: ["f1.statements"],
    },
    deps,
    t,
  ))!;
  // As the old rule left them: no roles.
  await db
    .update(schema.itemInstance)
    .set({ role: "own" })
    .where(eq(schema.itemInstance.practiceSetId, setId));
  const items = (await readSet(db, me.id, setId))!.items;
  const own = items.filter((i) => i.key.concept === "f1.statements");
  const first = own[0];
  await db
    .update(schema.itemInstance)
    .set({ solvedAt: t })
    .where(
      inArray(
        schema.itemInstance.id,
        items.filter((i) => i !== first).map((i) => i.instanceId),
      ),
    );
  await db
    .update(schema.itemInstance)
    .set(how === "shown" ? { revealedAt: t } : how === "faulty" ? { voidedAt: t } : { solvedAt: t })
    .where(eq(schema.itemInstance.id, first.instanceId));
  await db
    .update(schema.practiceSet)
    .set({ completedAt: t })
    .where(eq(schema.practiceSet.id, setId));
  await db.insert(schema.lessonProgress).values({
    learnerId: me.id,
    lessonId: "f1.statements",
    contentVersion: "1",
    status: "completed",
    startedAt: t,
    completedAt: t,
  });
  return { learnerId: me.id, setId, first: first.instanceId };
}

const statusOf = async (learnerId: string) =>
  (
    await db
      .select()
      .from(schema.lessonProgress)
      .where(
        and(
          eq(schema.lessonProgress.learnerId, learnerId),
          eq(schema.lessonProgress.lessonId, "f1.statements"),
        ),
      )
  )[0];

describe("settling lessons again", () => {
  let shown: Awaited<ReturnType<typeof finishedTheOldWay>>;
  let right: Awaited<ReturnType<typeof finishedTheOldWay>>;
  let faulty: Awaited<ReturnType<typeof finishedTheOldWay>>;

  it("reopens a lesson completed with a shown solution, and gives every question its role", async () => {
    shown = await finishedTheOldWay("shown");
    right = await finishedTheOldWay("right");
    faulty = await finishedTheOldWay("faulty");
    await settleAsTheMigrationDoes();

    expect(await statusOf(shown.learnerId)).toMatchObject({ status: "started", completedAt: null });
    expect((await statusOf(right.learnerId))?.status).toBe("completed");
    expect((await statusOf(faulty.learnerId))?.status).toBe("completed");

    const items = (await readSet(db, shown.learnerId, shown.setId))!.items;
    expect(items.filter((i) => i.role === "recall").map((i) => i.key.concept)).toEqual(
      Array(RECALLS_PER_SET).fill("f1.counting"),
    );
    expect(
      items.filter((i) => i.role === "own").every((i) => i.key.concept === "f1.statements"),
    ).toBe(true);
  });

  it("picks the lesson up with a fresh question in the shown one's place, once", async () => {
    const now = new Date("2026-12-04T09:00:00Z");
    const setId = await reopenLessonSet(db, shown.learnerId, "f1.statements", deps, now);
    expect(setId).toBe(shown.setId);
    const set = (await readSet(db, shown.learnerId, shown.setId))!;
    expect(set.completedAt).toBeNull();
    const fresh = set.items.filter((i) => i.replaces !== null);
    expect(fresh).toHaveLength(1);
    expect(fresh[0]).toMatchObject({ replaces: shown.first, role: "own", solved: false });
    // Opening it again serves nothing more.
    await reopenLessonSet(db, shown.learnerId, "f1.statements", deps, now);
    expect((await readSet(db, shown.learnerId, shown.setId))!.items).toHaveLength(set.items.length);

    if (fresh[0].mode === "fluency") await startItem(db, shown.learnerId, fresh[0].instanceId, now);
    const r = await submitAnswer(
      db,
      shown.learnerId,
      fresh[0].instanceId,
      rightAnswer(fresh[0].key.answer),
      3000,
      { mark: markByAnchors, typical: graph.typical },
      now,
    );
    expect(r.setFinished).toBe(true);
    expect((await statusOf(shown.learnerId))?.status).toBe("completed");
  });

  it("runs once: a lesson completed since stays complete", async () => {
    const later = await finishedTheOldWay("shown");
    await migrate(drizzle({ client, schema }), { migrationsFolder: "lib/db/migrations" });
    expect((await statusOf(later.learnerId))?.status).toBe("completed");
    expect((await statusOf(right.learnerId))?.status).toBe("completed");
  });
});
