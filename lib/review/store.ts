import "server-only";
import { randomUUID } from "node:crypto";
import { sql } from "@/lib/auth/db";
import type { FastQuestion, FastResponse } from "./fast";
import type { Track } from "./spacing";

// Review's records. Topics: each unit's fast and slow tracks, with their boxes. Items: every
// review question ever written, so none is ever served twice. An item moves from ready (written
// and checked, waiting in the buffer) to assigned (in a session), started (its timer running,
// fast only), answered, and closed once its topic is rescheduled. Rejected items are kept so the
// writer is never shown the same failure as new, and their text still counts as used.

let ready: Promise<unknown> | null = null;

export function ensureTables() {
  ready ??= (async () => {
    const db = sql();
    await db`CREATE TABLE IF NOT EXISTS review_topics (
      course text NOT NULL,
      unit text NOT NULL,
      track text NOT NULL,
      box smallint NOT NULL DEFAULT 0,
      due_at timestamptz NOT NULL,
      seen_at timestamptz,
      PRIMARY KEY (course, unit, track)
    )`;
    await db`CREATE TABLE IF NOT EXISTS review_items (
      id uuid PRIMARY KEY,
      track text NOT NULL,
      course text NOT NULL,
      unit text NOT NULL,
      seed text NOT NULL,
      lesson_id text,
      status text NOT NULL,
      fingerprint text NOT NULL,
      body jsonb NOT NULL,
      reject_reason text,
      created_at timestamptz NOT NULL DEFAULT now(),
      assigned_at timestamptz,
      started_at timestamptz,
      deadline_at timestamptz,
      answered_at timestamptz,
      response jsonb,
      "right" boolean,
      hint_level smallint
    )`;
    await db`CREATE INDEX IF NOT EXISTS review_items_topic ON review_items (course, unit, track, status)`;
    await db`CREATE UNIQUE INDEX IF NOT EXISTS review_items_once ON review_items (fingerprint) WHERE status <> 'rejected'`;
    await db`CREATE TABLE IF NOT EXISTS review_writing (
      course text NOT NULL,
      unit text NOT NULL,
      track text NOT NULL,
      started_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (course, unit, track)
    )`;
  })().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

export type Topic = { course: string; unit: string; track: Track; box: number; dueAt: Date };

export type SlowBody = { prompt: string; kind: "number" | "expression" | "word" | "proof" | "other"; answer: string; alsoAccepted: string[]; solution: string };

export type ItemStatus = "ready" | "assigned" | "started" | "answered" | "closed" | "rejected";

export type Item = {
  id: string;
  track: Track;
  course: string;
  unit: string;
  lessonId: string | null;
  status: ItemStatus;
  body: FastQuestion | SlowBody;
  assignedAt: Date | null;
  startedAt: Date | null;
  deadlineAt: Date | null;
  answeredAt: Date | null;
  response: FastResponse | null;
  right: boolean | null;
  hintLevel: number | null;
};

type ItemRow = {
  id: string;
  track: Track;
  course: string;
  unit: string;
  lesson_id: string | null;
  status: ItemStatus;
  body: FastQuestion | SlowBody;
  assigned_at: string | Date | null;
  started_at: string | Date | null;
  deadline_at: string | Date | null;
  answered_at: string | Date | null;
  response: FastResponse | null;
  right: boolean | null;
  hint_level: number | null;
};

const d = (v: string | Date | null) => (v === null ? null : new Date(v));

function toItem(r: ItemRow): Item {
  return {
    id: r.id,
    track: r.track,
    course: r.course,
    unit: r.unit,
    lessonId: r.lesson_id,
    status: r.status,
    body: r.body,
    assignedAt: d(r.assigned_at),
    startedAt: d(r.started_at),
    deadlineAt: d(r.deadline_at),
    answeredAt: d(r.answered_at),
    response: r.response,
    right: r.right,
    hintLevel: r.hint_level,
  };
}

/** Seconds after the deadline an answer is still taken, for the time it takes to arrive. */
export const GRACE_SECONDS = 5;

export async function loadTopics(): Promise<Topic[]> {
  await ensureTables();
  const rows = (await sql()`SELECT course, unit, track, box, due_at FROM review_topics ORDER BY due_at`) as {
    course: string;
    unit: string;
    track: Track;
    box: number;
    due_at: string | Date;
  }[];
  return rows.map((r) => ({ course: r.course, unit: r.unit, track: r.track, box: r.box, dueAt: new Date(r.due_at) }));
}

/**
 * Adds topics for units newly in review, both tracks. A quiz just sat brings the fast track
 * back tomorrow and the slow one the day after; a unit sat before review had tracks is due now.
 */
export async function addTopics(units: { course: string; unit: string }[], dueNow = false) {
  if (!units.length) return;
  await ensureTables();
  const db = sql();
  const [fast, slow] = dueNow ? ["0 days", "0 days"] : ["1 day", "2 days"];
  await db.transaction(
    units.flatMap((u) => [
      db`INSERT INTO review_topics (course, unit, track, due_at) VALUES (${u.course}, ${u.unit}, 'fast', now() + ${fast}::interval)
        ON CONFLICT DO NOTHING`,
      db`INSERT INTO review_topics (course, unit, track, due_at) VALUES (${u.course}, ${u.unit}, 'slow', now() + ${slow}::interval)
        ON CONFLICT DO NOTHING`,
    ]),
  );
}

/** A quiz with misses brings its unit's fast track back tomorrow at the latest, from the first box. */
export async function quizMissed(course: string, unit: string) {
  await ensureTables();
  await sql()`INSERT INTO review_topics (course, unit, track, due_at) VALUES (${course}, ${unit}, 'fast', now() + interval '1 day')
    ON CONFLICT (course, unit, track) DO UPDATE SET box = 0, due_at = least(review_topics.due_at, excluded.due_at)`;
}

export async function scheduleTopic(course: string, unit: string, track: Track, next: { box: number; due: Date }) {
  await sql()`UPDATE review_topics SET box = ${next.box}, due_at = ${next.due.toISOString()}, seen_at = now()
    WHERE course = ${course} AND unit = ${unit} AND track = ${track}`;
}

export async function topicBox(course: string, unit: string, track: Track): Promise<number> {
  const rows = (await sql()`SELECT box FROM review_topics WHERE course = ${course} AND unit = ${unit} AND track = ${track}`) as { box: number }[];
  return rows[0]?.box ?? 0;
}

/** Items in a session now, or finished since `since`. */
export async function sessionItems(since: Date): Promise<Item[]> {
  await ensureTables();
  const rows = (await sql()`SELECT * FROM review_items
    WHERE status IN ('assigned', 'started', 'answered') OR (status = 'closed' AND answered_at >= ${since.toISOString()})
    ORDER BY assigned_at, id`) as ItemRow[];
  return rows.map(toItem);
}

/** How many checked items wait in the buffer, by "<course>/<unit>/<track>". */
export async function readyCounts(): Promise<Map<string, number>> {
  await ensureTables();
  const rows = (await sql()`SELECT course, unit, track, count(*)::int AS n FROM review_items
    WHERE status = 'ready' GROUP BY course, unit, track`) as { course: string; unit: string; track: Track; n: number }[];
  return new Map(rows.map((r) => [`${r.course}/${r.unit}/${r.track}`, r.n]));
}

/** Takes up to `count` ready items of a topic into the session, oldest first. */
export async function assign(course: string, unit: string, track: Track, count: number): Promise<number> {
  if (count <= 0) return 0;
  const rows = (await sql()`UPDATE review_items SET status = 'assigned', assigned_at = clock_timestamp()
    WHERE id IN (SELECT id FROM review_items WHERE course = ${course} AND unit = ${unit} AND track = ${track} AND status = 'ready'
      ORDER BY created_at LIMIT ${count} FOR UPDATE SKIP LOCKED)
    RETURNING id`) as unknown[];
  return rows.length;
}

export async function loadItem(id: string): Promise<Item | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  await ensureTables();
  const rows = (await sql()`SELECT * FROM review_items WHERE id = ${id}`) as ItemRow[];
  return rows[0] ? toItem(rows[0]) : null;
}

/** Starts a fast item's timer, once. The deadline is kept on the server. */
export async function startItem(id: string): Promise<Item | null> {
  const rows = (await sql()`UPDATE review_items SET status = 'started', started_at = now(),
      deadline_at = now() + make_interval(secs => (body->>'seconds')::int)
    WHERE id = ${id} AND track = 'fast' AND status = 'assigned' RETURNING *`) as ItemRow[];
  return rows[0] ? toItem(rows[0]) : null;
}

/** Saves a fast answer, once, while its time (and the grace) lasts. */
export async function answerItem(id: string, response: FastResponse | null, right: boolean): Promise<Item | null> {
  const rows = (await sql()`UPDATE review_items SET status = 'answered', answered_at = now(),
      response = ${JSON.stringify(response)}::jsonb, "right" = ${right}
    WHERE id = ${id} AND status = 'started' AND now() <= deadline_at + interval '5 seconds'
    RETURNING *`) as ItemRow[];
  return rows[0] ? toItem(rows[0]) : null;
}

/** Fast items whose time ran out with no answer (the page was closed): marked blank, so wrong. */
export async function expireStarted(): Promise<void> {
  await ensureTables();
  await sql()`UPDATE review_items SET status = 'answered', answered_at = deadline_at, "right" = false
    WHERE status = 'started' AND now() > deadline_at + interval '5 seconds'`;
}

/** Records a slow item's outcome, once. */
export async function finishSlow(id: string, solved: boolean, hintLevel: number): Promise<Item | null> {
  const rows = (await sql()`UPDATE review_items SET status = 'answered', answered_at = now(), "right" = ${solved}, hint_level = ${hintLevel}
    WHERE id = ${id} AND track = 'slow' AND status = 'assigned' RETURNING *`) as ItemRow[];
  return rows[0] ? toItem(rows[0]) : null;
}

/** The items of a topic still in its session; empty when none is open. */
export async function openItems(course: string, unit: string, track: Track): Promise<Item[]> {
  const rows = (await sql()`SELECT * FROM review_items WHERE course = ${course} AND unit = ${unit} AND track = ${track}
    AND status IN ('assigned', 'started', 'answered')`) as ItemRow[];
  return rows.map(toItem);
}

/** Closes answered items, once: true for the request that closed them. */
export async function closeItems(ids: string[]): Promise<boolean> {
  if (!ids.length) return false;
  const rows = (await sql()`UPDATE review_items SET status = 'closed' WHERE id = ANY(${ids}::uuid[]) AND status = 'answered' RETURNING id`) as unknown[];
  return rows.length === ids.length;
}

/** The questions already written for a topic, newest first, to keep the writer from repeating them. */
export async function writtenPrompts(course: string, unit: string, track: Track, limit = 40): Promise<string[]> {
  await ensureTables();
  const rows = (await sql()`SELECT body->>'prompt' AS prompt FROM review_items
    WHERE course = ${course} AND unit = ${unit} AND track = ${track}
    ORDER BY created_at DESC LIMIT ${limit}`) as { prompt: string }[];
  return rows.map((r) => r.prompt);
}

/** Saves a written item. False when its text has been used before (the unique index). */
export async function saveItem(i: {
  track: Track;
  course: string;
  unit: string;
  seed: string;
  lessonId: string | null;
  fingerprint: string;
  body: FastQuestion | SlowBody;
  rejected: string | null;
}): Promise<boolean> {
  const rows = (await sql()`INSERT INTO review_items (id, track, course, unit, seed, lesson_id, status, fingerprint, body, reject_reason)
    VALUES (${randomUUID()}, ${i.track}, ${i.course}, ${i.unit}, ${i.seed}, ${i.lessonId}, ${i.rejected ? "rejected" : "ready"},
      ${i.fingerprint}, ${JSON.stringify(i.body)}::jsonb, ${i.rejected})
    ON CONFLICT DO NOTHING RETURNING id`) as unknown[];
  return rows.length > 0;
}

/** Whether this text has been used before (served, waiting, or written). */
export async function fingerprintUsed(fingerprint: string): Promise<boolean> {
  const rows = (await sql()`SELECT 1 FROM review_items WHERE fingerprint = ${fingerprint} AND status <> 'rejected' LIMIT 1`) as unknown[];
  return rows.length > 0;
}

/** One writer at a time per topic and track; a claim older than ten minutes has lapsed. */
export async function claimWriting(course: string, unit: string, track: Track): Promise<boolean> {
  await ensureTables();
  const rows = (await sql()`INSERT INTO review_writing (course, unit, track) VALUES (${course}, ${unit}, ${track})
    ON CONFLICT (course, unit, track) DO UPDATE SET started_at = now()
      WHERE review_writing.started_at < now() - interval '10 minutes'
    RETURNING course`) as unknown[];
  return rows.length > 0;
}

export async function releaseWriting(course: string, unit: string, track: Track) {
  await sql()`DELETE FROM review_writing WHERE course = ${course} AND unit = ${unit} AND track = ${track}`;
}

/** Whether a writer is at work on a topic now. */
export async function writingNow(): Promise<Set<string>> {
  await ensureTables();
  const rows = (await sql()`SELECT course, unit, track FROM review_writing WHERE started_at >= now() - interval '10 minutes'`) as {
    course: string;
    unit: string;
    track: Track;
  }[];
  return new Set(rows.map((r) => `${r.course}/${r.unit}/${r.track}`));
}

export const reviewPlace = (item: { id: string; lessonId: string | null }) => ({
  lessonId: item.lessonId ?? "",
  questionId: `rv-${item.id.replace(/-/g, "")}`,
});
