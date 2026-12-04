/**
 * The database side of capstones: drafts that save as the learner writes,
 * submissions, their grades, revisions and the portfolio. Free of Next.js,
 * so it is tested against PGlite.
 *
 * Each draft is a row of capstone_submission, numbered from 1. Its body is
 * the answers by part, as JSON. A round is up to three submissions, the
 * first and two revisions; after a round's last one falls short, the
 * capstone rests for a few days, and then a fresh round may begin.
 */
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { capstoneSubmission } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { NotAllowed, NotFound } from "@/lib/learn/store";
import {
  MAX_SUBMISSIONS,
  PART_LIMIT,
  REST_DAYS,
  type CapstoneGrading,
  type PartGrade,
} from "./grade";

const DAY = 86_400_000;

/** A submission still marked as grading after this long has stalled, and may be graded again. */
export const STALLED_AFTER_MS = 15 * 60 * 1000;

export type Answers = Record<string, string>;

const answersSchema = z.record(z.string(), z.string().max(PART_LIMIT));

/** The answers in a draft's body; anything unreadable counts as nothing written. */
export function readAnswers(body: string): Answers {
  try {
    const parsed = answersSchema.safeParse(JSON.parse(body));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

/** Only the capstone's own parts, each cut to the longest a part takes. */
export function cleanAnswers(partIds: string[], raw: unknown): Answers {
  const given = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return Object.fromEntries(
    partIds.map((id) => [id, typeof given[id] === "string" ? given[id].slice(0, PART_LIMIT) : ""]),
  );
}

/** What capstone_submission.feedback holds: grades by part as they arrive, then the verdict. */
export type StoredFeedback = Partial<CapstoneGrading> & {
  passed?: boolean;
  score?: number;
  /** Why the last grading could not finish, until a fresh one starts. */
  error?: string;
};

type Row = typeof capstoneSubmission.$inferSelect;

export type Submission = {
  id: string;
  draft: number;
  status: "draft" | "submitted" | "graded";
  answers: Answers;
  feedback: StoredFeedback;
  createdAt: Date;
  submittedAt: Date | null;
  gradedAt: Date | null;
};

const toSubmission = (r: Row): Submission => ({
  id: r.id,
  draft: r.draft,
  status: r.status,
  answers: readAnswers(r.body),
  feedback: (r.feedback ?? {}) as StoredFeedback,
  createdAt: r.createdAt,
  submittedAt: r.submittedAt,
  gradedAt: r.gradedAt,
});

/**
 * Where the learner stands with a capstone:
 * - new: nothing written yet;
 * - writing: a draft is open;
 * - grading: submitted, and the grade is on its way;
 * - stalled: grading stopped short, and can be started again;
 * - revise: graded, short of a pass, with a revision left (or a fresh round open);
 * - resting: the round is used up, and a fresh one opens on restUntil;
 * - passed: done, and in the portfolio.
 */
export type CapstoneStatus =
  "new" | "writing" | "grading" | "stalled" | "revise" | "resting" | "passed";

export type CapstoneState = {
  status: CapstoneStatus;
  /** The latest draft, if any. */
  current: Submission | null;
  /** The latest graded submission, if any. */
  lastGraded: Submission | null;
  /** Submissions made in the current round, from 0 to three. */
  submittedThisRound: number;
  /** Submissions the current round still allows, the one being written included. */
  submissionsLeft: number;
  restUntil: Date | null;
};

/** Position of a draft in its round: 1, 2 or 3. */
const inRound = (draft: number) => ((draft - 1) % MAX_SUBMISSIONS) + 1;

export function stateOf(rows: Submission[], now: Date): CapstoneState {
  const sorted = [...rows].sort((a, b) => a.draft - b.draft);
  const current = sorted.at(-1) ?? null;
  const lastGraded = [...sorted].reverse().find((r) => r.status === "graded") ?? null;
  const base = { current, lastGraded, restUntil: null as Date | null };
  if (!current) {
    return { ...base, status: "new", submittedThisRound: 0, submissionsLeft: MAX_SUBMISSIONS };
  }
  const position = inRound(current.draft);
  if (sorted.some((r) => r.status === "graded" && r.feedback.passed)) {
    return { ...base, status: "passed", submittedThisRound: position, submissionsLeft: 0 };
  }
  if (current.status === "draft") {
    return {
      ...base,
      status: "writing",
      submittedThisRound: position - 1,
      submissionsLeft: MAX_SUBMISSIONS - position + 1,
    };
  }
  if (current.status === "submitted") {
    const stalled =
      !!current.feedback.error ||
      now.getTime() - (current.submittedAt ?? current.createdAt).getTime() > STALLED_AFTER_MS;
    return {
      ...base,
      status: stalled ? "stalled" : "grading",
      submittedThisRound: position,
      submissionsLeft: MAX_SUBMISSIONS - position,
    };
  }
  if (position < MAX_SUBMISSIONS) {
    return {
      ...base,
      status: "revise",
      submittedThisRound: position,
      submissionsLeft: MAX_SUBMISSIONS - position,
    };
  }
  const restUntil = new Date((current.gradedAt ?? now).getTime() + REST_DAYS * DAY);
  return restUntil.getTime() > now.getTime()
    ? { ...base, status: "resting", restUntil, submittedThisRound: position, submissionsLeft: 0 }
    : {
        ...base,
        status: "revise",
        restUntil: null,
        submittedThisRound: 0,
        submissionsLeft: MAX_SUBMISSIONS,
      };
}

async function rowsFor(db: AppDb, learnerId: string, capstoneId: string): Promise<Submission[]> {
  const rows = await db
    .select()
    .from(capstoneSubmission)
    .where(
      and(
        eq(capstoneSubmission.learnerId, learnerId),
        eq(capstoneSubmission.capstoneId, capstoneId),
      ),
    )
    .orderBy(asc(capstoneSubmission.draft));
  return rows.map(toSubmission);
}

export async function capstoneState(
  db: AppDb,
  learnerId: string,
  capstoneId: string,
  now = new Date(),
): Promise<CapstoneState> {
  return stateOf(await rowsFor(db, learnerId, capstoneId), now);
}

/** Every graded submission, newest first: the record of each round. */
export async function gradedSubmissions(
  db: AppDb,
  learnerId: string,
  capstoneId: string,
): Promise<Submission[]> {
  return (await rowsFor(db, learnerId, capstoneId))
    .filter((r) => r.status === "graded")
    .sort((a, b) => b.draft - a.draft);
}

/** What Learn needs to know about each capstone the learner has begun. */
export type CapstoneProgress = {
  started: boolean;
  passed: boolean;
  /** When the passing submission was graded, once it has passed. */
  passedAt: Date | null;
  /** Submitted and being graded: nothing to do but wait. */
  waiting: boolean;
  restUntil: Date | null;
};

export async function capstoneProgress(
  db: AppDb,
  learnerId: string,
  now = new Date(),
): Promise<Map<string, CapstoneProgress>> {
  const rows = await db
    .select()
    .from(capstoneSubmission)
    .where(eq(capstoneSubmission.learnerId, learnerId));
  const by = new Map<string, Submission[]>();
  for (const r of rows) by.set(r.capstoneId, [...(by.get(r.capstoneId) ?? []), toSubmission(r)]);
  return new Map(
    [...by].map(([id, subs]) => {
      const s = stateOf(subs, now);
      const pass = subs
        .filter((r) => r.status === "graded" && r.feedback.passed)
        .sort((a, b) => a.draft - b.draft)[0];
      return [
        id,
        {
          started: true,
          passed: s.status === "passed",
          passedAt: pass ? (pass.gradedAt ?? pass.createdAt) : null,
          waiting: s.status === "grading",
          restUntil: s.restUntil,
        },
      ];
    }),
  );
}

/**
 * Saves the answers as they are written. Starts the first draft when there
 * is none; otherwise only an open draft can change.
 */
export async function saveDraft(
  db: AppDb,
  learnerId: string,
  capstoneId: string,
  answers: Answers,
  now = new Date(),
): Promise<Submission> {
  const state = await capstoneState(db, learnerId, capstoneId, now);
  if (state.status === "new") {
    const [row] = await db
      .insert(capstoneSubmission)
      .values({
        learnerId,
        capstoneId,
        draft: 1,
        body: JSON.stringify(answers),
        status: "draft",
        createdAt: now,
      })
      .onConflictDoNothing()
      .returning();
    if (row) return toSubmission(row);
    return saveDraft(db, learnerId, capstoneId, answers, now);
  }
  if (state.status !== "writing" || !state.current) {
    throw new NotAllowed("This capstone has no open draft.");
  }
  const [row] = await db
    .update(capstoneSubmission)
    .set({ body: JSON.stringify(answers) })
    .where(and(eq(capstoneSubmission.id, state.current.id), eq(capstoneSubmission.status, "draft")))
    .returning();
  if (!row) throw new NotAllowed("This draft has already been submitted.");
  return toSubmission(row);
}

/**
 * Opens the next draft after a grade that fell short, starting from the
 * answers last submitted, while the round allows one.
 */
export async function startRevision(
  db: AppDb,
  learnerId: string,
  capstoneId: string,
  now = new Date(),
): Promise<Submission> {
  const state = await capstoneState(db, learnerId, capstoneId, now);
  if (state.status === "writing" && state.current) return state.current;
  if (state.status !== "revise" || !state.current) {
    throw new NotAllowed("A revision is not open for this capstone.");
  }
  const [row] = await db
    .insert(capstoneSubmission)
    .values({
      learnerId,
      capstoneId,
      draft: state.current.draft + 1,
      body: JSON.stringify(state.current.answers),
      status: "draft",
      createdAt: now,
    })
    .onConflictDoNothing()
    .returning();
  if (row) return toSubmission(row);
  return startRevision(db, learnerId, capstoneId, now);
}

/** Submits the open draft with its final answers. Every part must have an answer. */
export async function submitDraft(
  db: AppDb,
  learnerId: string,
  capstoneId: string,
  answers: Answers,
  now = new Date(),
): Promise<Submission> {
  if (Object.values(answers).some((a) => a.trim() === "")) {
    throw new NotAllowed("Write an answer for every part before you submit.");
  }
  const state = await capstoneState(db, learnerId, capstoneId, now);
  if (state.status !== "writing" || !state.current) {
    throw new NotAllowed("This capstone has no open draft.");
  }
  const [row] = await db
    .update(capstoneSubmission)
    .set({ body: JSON.stringify(answers), status: "submitted", submittedAt: now, feedback: {} })
    .where(and(eq(capstoneSubmission.id, state.current.id), eq(capstoneSubmission.status, "draft")))
    .returning();
  if (!row) throw new NotAllowed("This draft has already been submitted.");
  return toSubmission(row);
}

/**
 * Starts grading a stalled submission again: the error is cleared and the
 * clock restarts. Parts already graded keep their grades.
 */
export async function restartGrading(
  db: AppDb,
  learnerId: string,
  capstoneId: string,
  now = new Date(),
): Promise<Submission> {
  const state = await capstoneState(db, learnerId, capstoneId, now);
  if (state.status !== "stalled" || !state.current) {
    throw new NotAllowed("This capstone is not waiting for a grade.");
  }
  const [row] = await db
    .update(capstoneSubmission)
    .set({
      submittedAt: now,
      feedback: sql`coalesce(${capstoneSubmission.feedback}, '{}'::jsonb) - 'error'`,
    })
    .where(
      and(eq(capstoneSubmission.id, state.current.id), eq(capstoneSubmission.status, "submitted")),
    )
    .returning();
  if (!row) throw new NotAllowed("This capstone is not waiting for a grade.");
  return toSubmission(row);
}

/** The submission being graded, for the grading run. */
export async function submissionById(
  db: AppDb,
  id: string,
): Promise<Submission & { learnerId: string; capstoneId: string }> {
  const [row] = await db.select().from(capstoneSubmission).where(eq(capstoneSubmission.id, id));
  if (!row) throw new NotFound("No such submission.");
  return { ...toSubmission(row), learnerId: row.learnerId, capstoneId: row.capstoneId };
}

/** Keeps one part's grade as soon as it arrives, so a stalled run loses nothing. */
export async function recordPartGrade(db: AppDb, id: string, partId: string, grade: PartGrade) {
  await db
    .update(capstoneSubmission)
    .set({
      feedback: sql`jsonb_set(
        coalesce(${capstoneSubmission.feedback}, '{}'::jsonb) || jsonb_build_object('parts', coalesce(${capstoneSubmission.feedback}->'parts', '{}'::jsonb)),
        array['parts', ${partId}::text],
        ${JSON.stringify(grade)}::jsonb
      )`,
    })
    .where(and(eq(capstoneSubmission.id, id), eq(capstoneSubmission.status, "submitted")));
}

/** Notes why grading could not finish; the learner may start it again. */
export async function recordGradingError(db: AppDb, id: string, message: string) {
  await db
    .update(capstoneSubmission)
    .set({
      feedback: sql`coalesce(${capstoneSubmission.feedback}, '{}'::jsonb) || jsonb_build_object('error', ${message}::text)`,
    })
    .where(and(eq(capstoneSubmission.id, id), eq(capstoneSubmission.status, "submitted")));
}

/** Records the verdict once every part is graded. Returns false if it was already recorded. */
export async function recordVerdict(
  db: AppDb,
  id: string,
  verdict: { passed: boolean; score: number; graderVersion: string },
  now = new Date(),
): Promise<boolean> {
  const rows = await db
    .update(capstoneSubmission)
    .set({
      status: "graded",
      score: verdict.score,
      gradedAt: now,
      feedback: sql`(coalesce(${capstoneSubmission.feedback}, '{}'::jsonb) - 'error') || ${JSON.stringify(verdict)}::jsonb`,
    })
    .where(and(eq(capstoneSubmission.id, id), eq(capstoneSubmission.status, "submitted")))
    .returning({ id: capstoneSubmission.id });
  return rows.length > 0;
}

export type PortfolioEntry = {
  capstoneId: string;
  draft: number;
  answers: Answers;
  feedback: StoredFeedback;
  score: number;
  gradedAt: Date;
};

/** Each passed capstone once, with the submission that passed it, newest first. */
export async function portfolio(db: AppDb, learnerId: string): Promise<PortfolioEntry[]> {
  const rows = await db
    .select()
    .from(capstoneSubmission)
    .where(
      and(
        eq(capstoneSubmission.learnerId, learnerId),
        eq(capstoneSubmission.status, "graded"),
        sql`(${capstoneSubmission.feedback}->>'passed')::boolean is true`,
      ),
    )
    .orderBy(desc(capstoneSubmission.gradedAt));
  const seen = new Set<string>();
  const out: PortfolioEntry[] = [];
  for (const r of rows) {
    if (seen.has(r.capstoneId)) continue;
    seen.add(r.capstoneId);
    const s = toSubmission(r);
    out.push({
      capstoneId: r.capstoneId,
      draft: r.draft,
      answers: s.answers,
      feedback: s.feedback,
      score: r.score ?? 0,
      gradedAt: r.gradedAt ?? r.createdAt,
    });
  }
  return out;
}
