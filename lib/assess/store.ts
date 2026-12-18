import "server-only";
import { randomUUID } from "node:crypto";
import { sql } from "@/lib/auth/db";
import type { Response } from "./mark";

// Study records for quizzes, exams and reviews. Axiom has one account, so no row carries a user
// id. A unit is complete once one of its quiz attempts has passed; that is read from the
// attempts themselves, so there is no second record to fall out of step.

let ready: Promise<unknown> | null = null;

export function ensureTables() {
  ready ??= (async () => {
    const db = sql();
    await db`CREATE TABLE IF NOT EXISTS assess_attempts (
      id uuid PRIMARY KEY,
      kind text NOT NULL,
      course text,
      assessment text,
      question_ids jsonb NOT NULL,
      started_at timestamptz NOT NULL DEFAULT now(),
      deadline_at timestamptz,
      submitted_at timestamptz,
      score numeric,
      max_score numeric,
      passed boolean
    )`;
    await db`CREATE INDEX IF NOT EXISTS assess_attempts_place ON assess_attempts (course, assessment, started_at)`;
    await db`CREATE TABLE IF NOT EXISTS assess_answers (
      attempt_id uuid NOT NULL,
      question_id text NOT NULL,
      response jsonb,
      marks numeric,
      max_marks integer NOT NULL,
      status text NOT NULL DEFAULT 'open',
      feedback text,
      reading text,
      marked_at timestamptz,
      saved_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (attempt_id, question_id)
    )`;
    await db`CREATE TABLE IF NOT EXISTS assess_review (
      question_id text PRIMARY KEY,
      box smallint NOT NULL,
      due_at timestamptz NOT NULL,
      seen_at timestamptz NOT NULL DEFAULT now()
    )`;
    await db`CREATE TABLE IF NOT EXISTS assess_photos (
      id uuid PRIMARY KEY,
      attempt_id uuid NOT NULL,
      question_id text NOT NULL,
      data text NOT NULL,
      width integer NOT NULL,
      height integer NOT NULL,
      bytes integer NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`;
  })().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

export type AnswerStatus = "open" | "marked" | "pending" | "marking" | "failed";

export type Attempt = {
  id: string;
  kind: "quiz" | "exam" | "review";
  course: string | null;
  assessment: string | null;
  questionIds: string[];
  startedAt: string;
  deadlineAt: string | null;
  submittedAt: string | null;
  score: number | null;
  maxScore: number | null;
  passed: boolean | null;
};

export type StoredAnswer = {
  questionId: string;
  response: Response | null;
  marks: number | null;
  maxMarks: number;
  status: AnswerStatus;
  feedback: string | null;
  reading: string | null;
};

type AttemptRow = {
  id: string;
  kind: Attempt["kind"];
  course: string | null;
  assessment: string | null;
  question_ids: string[];
  started_at: string | Date;
  deadline_at: string | Date | null;
  submitted_at: string | Date | null;
  score: string | null;
  max_score: string | null;
  passed: boolean | null;
};

const iso = (v: string | Date | null) => (v === null ? null : new Date(v).toISOString());
const num = (v: string | number | null) => (v === null ? null : Number(v));

function toAttempt(r: AttemptRow): Attempt {
  return {
    id: r.id,
    kind: r.kind,
    course: r.course,
    assessment: r.assessment,
    questionIds: r.question_ids,
    startedAt: iso(r.started_at)!,
    deadlineAt: iso(r.deadline_at),
    submittedAt: iso(r.submitted_at),
    score: num(r.score),
    maxScore: num(r.max_score),
    passed: r.passed,
  };
}

export type MarkedAnswer = {
  questionId: string;
  response: Response | null;
  marks: number | null;
  maxMarks: number;
  status: AnswerStatus;
  feedback?: string | null;
};

/** A quiz or review, saved whole once it is marked. */
export async function saveMarkedAttempt(a: {
  kind: "quiz" | "review";
  course: string | null;
  assessment: string | null;
  answers: MarkedAnswer[];
  score: number;
  maxScore: number;
  passed: boolean | null;
}): Promise<string> {
  await ensureTables();
  const db = sql();
  const id = randomUUID();
  await db.transaction([
    db`INSERT INTO assess_attempts (id, kind, course, assessment, question_ids, submitted_at, score, max_score, passed)
      VALUES (${id}, ${a.kind}, ${a.course}, ${a.assessment}, ${JSON.stringify(a.answers.map((x) => x.questionId))}::jsonb,
        now(), ${a.score}, ${a.maxScore}, ${a.passed})`,
    ...a.answers.map(
      (x) => db`INSERT INTO assess_answers (attempt_id, question_id, response, marks, max_marks, status, marked_at)
        VALUES (${id}, ${x.questionId}, ${JSON.stringify(x.response)}::jsonb, ${x.marks}, ${x.maxMarks}, ${x.status}, now())`,
    ),
  ]);
  return id;
}

/** Moves each question to its next review box. */
export async function scheduleReviews(items: { questionId: string; box: number; due: Date }[]) {
  if (!items.length) return;
  await ensureTables();
  const db = sql();
  await db.transaction(
    items.map(
      (i) => db`INSERT INTO assess_review (question_id, box, due_at, seen_at) VALUES (${i.questionId}, ${i.box}, ${i.due.toISOString()}, now())
        ON CONFLICT (question_id) DO UPDATE SET box = excluded.box, due_at = excluded.due_at, seen_at = now()`,
    ),
  );
}

export async function reviewBoxes(questionIds: string[]): Promise<Map<string, number>> {
  if (!questionIds.length) return new Map();
  await ensureTables();
  const rows = (await sql()`SELECT question_id, box FROM assess_review WHERE question_id = ANY(${questionIds}::text[])`) as {
    question_id: string;
    box: number;
  }[];
  return new Map(rows.map((r) => [r.question_id, r.box]));
}

/** Every question in review: when each is due. */
export async function reviewQueue(): Promise<{ questionId: string; box: number; dueAt: string }[]> {
  await ensureTables();
  const rows = (await sql()`SELECT question_id, box, due_at FROM assess_review ORDER BY due_at, question_id`) as {
    question_id: string;
    box: number;
    due_at: string | Date;
  }[];
  return rows.map((r) => ({ questionId: r.question_id, box: r.box, dueAt: iso(r.due_at)! }));
}

/** For each quiz and exam of a course: attempts, best score, and whether one passed. */
export async function courseProgress(course: string) {
  await ensureTables();
  const rows = (await sql()`SELECT assessment, count(*)::int AS attempts, max(score) AS best, max(max_score) AS out_of,
      bool_or(coalesce(passed, false)) AS passed, min(CASE WHEN passed THEN submitted_at END) AS passed_at
    FROM assess_attempts
    WHERE course = ${course} AND kind IN ('quiz', 'exam') AND submitted_at IS NOT NULL
    GROUP BY assessment`) as {
    assessment: string;
    attempts: number;
    best: string | null;
    out_of: string | null;
    passed: boolean;
    passed_at: string | Date | null;
  }[];
  return rows.map((r) => ({
    assessment: r.assessment,
    attempts: r.attempts,
    best: num(r.best),
    outOf: num(r.out_of),
    passed: r.passed,
    passedAt: iso(r.passed_at),
  }));
}

/** The quiz units sat at least once in any course, as "<course>/<unit>". */
export async function attemptedUnits(): Promise<Set<string>> {
  await ensureTables();
  const rows = (await sql()`SELECT DISTINCT course, assessment FROM assess_attempts
    WHERE kind = 'quiz' AND submitted_at IS NOT NULL`) as { course: string; assessment: string }[];
  return new Set(rows.map((r) => `${r.course}/${r.assessment}`));
}

// Exams.

export async function startExam(course: string, questions: { id: string; marks: number }[], minutes: number): Promise<Attempt> {
  await ensureTables();
  const db = sql();
  const id = randomUUID();
  await db.transaction([
    db`INSERT INTO assess_attempts (id, kind, course, assessment, question_ids, deadline_at, max_score)
      VALUES (${id}, 'exam', ${course}, 'exam', ${JSON.stringify(questions.map((q) => q.id))}::jsonb,
        now() + make_interval(mins => ${minutes}), ${questions.reduce((s, q) => s + q.marks, 0)})`,
    ...questions.map(
      (q) => db`INSERT INTO assess_answers (attempt_id, question_id, max_marks) VALUES (${id}, ${q.id}, ${q.marks})`,
    ),
  ]);
  return (await loadAttempt(id))!;
}

export async function loadAttempt(id: string): Promise<Attempt | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  await ensureTables();
  const rows = (await sql()`SELECT * FROM assess_attempts WHERE id = ${id}`) as AttemptRow[];
  return rows[0] ? toAttempt(rows[0]) : null;
}

/** The exam attempts of a course, newest first. */
export async function examAttempts(course: string): Promise<Attempt[]> {
  await ensureTables();
  const rows = (await sql()`SELECT * FROM assess_attempts WHERE course = ${course} AND kind = 'exam'
    ORDER BY started_at DESC LIMIT 20`) as AttemptRow[];
  return rows.map(toAttempt);
}

export async function loadAnswers(attemptId: string): Promise<StoredAnswer[]> {
  await ensureTables();
  const rows = (await sql()`SELECT question_id, response, marks, max_marks, status, feedback, reading
    FROM assess_answers WHERE attempt_id = ${attemptId}`) as {
    question_id: string;
    response: Response | null;
    marks: string | null;
    max_marks: number;
    status: AnswerStatus;
    feedback: string | null;
    reading: string | null;
  }[];
  return rows.map((r) => ({
    questionId: r.question_id,
    response: r.response,
    marks: num(r.marks),
    maxMarks: r.max_marks,
    status: r.status,
    feedback: r.feedback,
    reading: r.reading,
  }));
}

/** Saves one answer while the exam is open (until its deadline and a minute's grace). */
export async function saveExamAnswer(attemptId: string, questionId: string, response: Response | null): Promise<boolean> {
  const rows = (await sql()`UPDATE assess_answers a SET response = ${JSON.stringify(response)}::jsonb, saved_at = now()
    FROM assess_attempts t
    WHERE a.attempt_id = ${attemptId} AND a.question_id = ${questionId} AND t.id = a.attempt_id
      AND t.submitted_at IS NULL AND now() < t.deadline_at + interval '1 minute'
    RETURNING a.question_id`) as unknown[];
  return rows.length > 0;
}

/** Closes an exam: the instant marks are saved, and written answers wait for the examiner. Only once. */
export async function closeExam(
  attemptId: string,
  marked: { questionId: string; marks: number | null; status: AnswerStatus }[],
  passMark: number,
): Promise<boolean> {
  const db = sql();
  const closed = (await db`UPDATE assess_attempts SET submitted_at = least(now(), deadline_at + interval '1 minute')
    WHERE id = ${attemptId} AND submitted_at IS NULL RETURNING id`) as unknown[];
  if (!closed.length) return false;
  await db.transaction(
    marked.map(
      (m) => db`UPDATE assess_answers SET marks = ${m.marks}, status = ${m.status}, marked_at = CASE WHEN ${m.status}::text = 'marked' THEN now() END
        WHERE attempt_id = ${attemptId} AND question_id = ${m.questionId}`,
    ),
  );
  await settleExam(attemptId, passMark);
  return true;
}

/** Claims a written answer for marking; false if another request is marking it or it is done. */
export async function claimForMarking(attemptId: string, questionId: string): Promise<boolean> {
  const rows = (await sql()`UPDATE assess_answers SET status = 'marking', marked_at = now()
    WHERE attempt_id = ${attemptId} AND question_id = ${questionId}
      AND (status IN ('pending', 'failed') OR (status = 'marking' AND marked_at < now() - interval '10 minutes'))
    RETURNING question_id`) as unknown[];
  return rows.length > 0;
}

export async function saveWrittenMark(
  attemptId: string,
  questionId: string,
  m: { marks: number; feedback: string; reading: string } | { failed: true },
  passMark: number,
) {
  if ("failed" in m) {
    await sql()`UPDATE assess_answers SET status = 'failed' WHERE attempt_id = ${attemptId} AND question_id = ${questionId}`;
  } else {
    await sql()`UPDATE assess_answers SET marks = ${m.marks}, feedback = ${m.feedback}, reading = ${m.reading},
      status = 'marked', marked_at = now()
      WHERE attempt_id = ${attemptId} AND question_id = ${questionId}`;
  }
  await settleExam(attemptId, passMark);
}

/** Once every answer is marked, the exam has its score and its result. */
async function settleExam(attemptId: string, passMark: number) {
  await sql()`UPDATE assess_attempts t SET score = s.total, passed = s.total >= ${passMark}
    FROM (SELECT attempt_id, sum(coalesce(marks, 0)) AS total, bool_and(status = 'marked') AS done
          FROM assess_answers WHERE attempt_id = ${attemptId} GROUP BY attempt_id) s
    WHERE t.id = s.attempt_id AND s.done`;
}

export async function savePhoto(attemptId: string, questionId: string, p: { data: string; width: number; height: number; bytes: number }) {
  await ensureTables();
  const id = randomUUID();
  await sql()`INSERT INTO assess_photos (id, attempt_id, question_id, data, width, height, bytes)
    VALUES (${id}, ${attemptId}, ${questionId}, ${p.data}, ${p.width}, ${p.height}, ${p.bytes})`;
  return id;
}

export async function loadPhotos(attemptId: string, questionId: string, ids: string[]) {
  if (!ids.length) return [];
  await ensureTables();
  const rows = (await sql()`SELECT id, data FROM assess_photos
    WHERE id = ANY(${ids}::uuid[]) AND attempt_id = ${attemptId} AND question_id = ${questionId}`) as { id: string; data: string }[];
  const byId = new Map(rows.map((r) => [r.id, r]));
  return ids.map((id) => byId.get(id)).filter((r): r is { id: string; data: string } => !!r);
}

export async function loadPhoto(id: string) {
  await ensureTables();
  const rows = (await sql()`SELECT data FROM assess_photos WHERE id = ${id}`) as { data: string }[];
  return rows[0]?.data ?? null;
}
