import "server-only";
import { sql } from "@/lib/auth/db";
import { reviewDueCount } from "@/lib/assess/review";
import { ensureTables as ensureAssessTables } from "@/lib/assess/store";
import { dayKey, dayNumber, mondayOf, type Records } from "./schedule";

// The planner's own records: which lessons are finished, the day the plan began, and marks for
// work with no other record (a day's stretch problems). Quizzes, exams and review are read from
// the assessment tables. Made on first use.

let ready: Promise<unknown> | null = null;

function ensureTables() {
  ready ??= (async () => {
    const db = sql();
    await db`CREATE TABLE IF NOT EXISTS plan_lessons (
      lesson text PRIMARY KEY,
      course text NOT NULL,
      finished_at timestamptz NOT NULL DEFAULT now()
    )`;
    await db`CREATE TABLE IF NOT EXISTS plan_marks (
      day text NOT NULL,
      kind text NOT NULL,
      ref text NOT NULL,
      at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (day, kind, ref)
    )`;
    await db`CREATE TABLE IF NOT EXISTS plan_state (
      key text PRIMARY KEY,
      value text NOT NULL
    )`;
  })().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

const date = (v: string | Date) => new Date(v);

/** The plan starts on the Monday of the week it is first opened. */
async function startDay(now: Date): Promise<number> {
  const db = sql();
  await db`INSERT INTO plan_state (key, value) VALUES ('start', ${String(mondayOf(dayNumber(now)))}) ON CONFLICT (key) DO NOTHING`;
  const rows = (await db`SELECT value FROM plan_state WHERE key = 'start'`) as { value: string }[];
  return Number(rows[0]?.value ?? mondayOf(dayNumber(now)));
}

export async function loadRecords(now = new Date()): Promise<Records> {
  await Promise.all([ensureTables(), ensureAssessTables()]);
  const db = sql();
  const since = dayKey(dayNumber(now) - 1);
  const [finished, quizzes, exams, reviews, marks, start, reviewDue] = await Promise.all([
    db`SELECT lesson, finished_at FROM plan_lessons` as unknown as Promise<{ lesson: string; finished_at: string | Date }[]>,
    db`SELECT assessment, bool_or(coalesce(passed, false)) AS passed, max(submitted_at) AS last_at
      FROM assess_attempts WHERE kind = 'quiz' AND submitted_at IS NOT NULL GROUP BY assessment` as unknown as Promise<
      { assessment: string; passed: boolean; last_at: string | Date }[]
    >,
    db`SELECT course, bool_or(coalesce(passed, false)) AS passed, max(submitted_at) AS last_at,
        bool_or(submitted_at IS NULL AND deadline_at > now() - interval '1 minute') AS open
      FROM assess_attempts WHERE kind = 'exam' GROUP BY course` as unknown as Promise<
      { course: string; passed: boolean; last_at: string | Date | null; open: boolean }[]
    >,
    db`SELECT max(submitted_at) AS last_at FROM assess_attempts WHERE kind = 'review'` as unknown as Promise<{ last_at: string | Date | null }[]>,
    db`SELECT day, kind, ref FROM plan_marks WHERE day >= ${since}` as unknown as Promise<{ day: string; kind: string; ref: string }[]>,
    startDay(now),
    reviewDueCount(now.getTime()),
  ]);
  return {
    finished: new Map(finished.map((r) => [r.lesson, date(r.finished_at)])),
    quizzes: new Map(quizzes.map((r) => [r.assessment, { passed: r.passed, lastAt: date(r.last_at) }])),
    exams: new Map(exams.map((r) => [r.course, { passed: r.passed, lastAt: r.last_at ? date(r.last_at) : null, open: r.open }])),
    reviewDue,
    lastReviewAt: reviews[0]?.last_at ? date(reviews[0].last_at) : null,
    marks: new Set(marks.map((r) => `${r.day}/${r.kind}/${r.ref}`)),
    start,
  };
}

export async function setFinished(lesson: string, course: string, finished: boolean) {
  await ensureTables();
  if (finished) {
    await sql()`INSERT INTO plan_lessons (lesson, course) VALUES (${lesson}, ${course}) ON CONFLICT (lesson) DO NOTHING`;
  } else {
    await sql()`DELETE FROM plan_lessons WHERE lesson = ${lesson}`;
  }
}

export async function finishedAt(lesson: string): Promise<string | null> {
  await ensureTables();
  const rows = (await sql()`SELECT finished_at FROM plan_lessons WHERE lesson = ${lesson}`) as { finished_at: string | Date }[];
  return rows[0] ? date(rows[0].finished_at).toISOString() : null;
}

export async function addMark(day: string, kind: string, ref: string) {
  await ensureTables();
  await sql()`INSERT INTO plan_marks (day, kind, ref) VALUES (${day}, ${kind}, ${ref}) ON CONFLICT DO NOTHING`;
}
