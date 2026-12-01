"use server";

import { after } from "next/server";
import { AiRefusal, AiTruncated, AiUnavailable, SpendLimitReached } from "@/lib/ai/call";
import { aiClient } from "@/lib/ai/client";
import { requireLearnerId } from "@/lib/auth/session";
import { runGrading } from "@/lib/capstone/run";
import {
  capstoneState,
  cleanAnswers,
  restartGrading,
  saveDraft,
  startRevision,
  submitDraft,
  type Submission,
} from "@/lib/capstone/store";
import type { CapstoneInfo } from "@/lib/content/load";
import { db } from "@/lib/db/client";
import { gradingAvailable, openCapstone } from "@/lib/learn/app";
import { loadProgress, NotAllowed } from "@/lib/learn/store";

export type CapstoneOutcome = { ok: true; savedAt: string } | { ok: false; message: string };

const NOT_OPEN = "This capstone is not open yet.";
const LOCKED = "This capstone opens once every idea it brings together is mastered.";

/**
 * A capstone can be started once every concept it closes is mastered; one
 * already started stays open, whatever has faded since.
 */
async function mayWrite(learnerId: string, capstone: CapstoneInfo): Promise<boolean> {
  const state = await capstoneState(db(), learnerId, capstone.id);
  if (state.status !== "new") return true;
  const progress = await loadProgress(db(), learnerId);
  return capstone.closes.every((id) => !!progress.get(id)?.masteredAt);
}

function refused(e: unknown): { ok: false; message: string } {
  if (e instanceof NotAllowed) return { ok: false, message: e.message };
  throw e;
}

/** What the learner reads when a grading run cannot finish. Anything unexpected is rethrown, and logged by the run. */
function describeFailure(e: unknown): string {
  const kept = "Your answers are kept, and any part already graded keeps its grade.";
  if (e instanceof SpendLimitReached)
    return `Grading paused: AI spending has reached this month's stop. ${kept} Lift the stop in Settings, then start the grading again.`;
  if (e instanceof AiRefusal)
    return `The grader declined to mark one of the parts. ${kept} Start the grading again, or revise that part first.`;
  if (e instanceof AiUnavailable || e instanceof AiTruncated)
    return `The grader could not be reached just now. ${kept} Start the grading again in a moment.`;
  throw e;
}

/** Grades in the background, after the response: long capstone grading never holds the page. */
function gradeLater(capstone: CapstoneInfo, submission: Submission) {
  after(async () => {
    await runGrading({ client: aiClient(), db: db() }, capstone, submission.id, describeFailure);
  });
}

/** Autosave: keeps the answers as they are written. */
export async function saveCapstoneDraft(
  capstoneId: string,
  raw: unknown,
): Promise<CapstoneOutcome> {
  const learnerId = await requireLearnerId();
  const capstone = openCapstone(String(capstoneId));
  if (!capstone) return { ok: false, message: NOT_OPEN };
  if (!(await mayWrite(learnerId, capstone))) return { ok: false, message: LOCKED };
  const answers = cleanAnswers(
    capstone.parts.map((p) => p.id),
    raw,
  );
  try {
    await saveDraft(db(), learnerId, capstone.id, answers);
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (e) {
    return refused(e);
  }
}

/** Submits the draft, and grading starts in the background. */
export async function submitCapstone(capstoneId: string, raw: unknown): Promise<CapstoneOutcome> {
  const learnerId = await requireLearnerId();
  const capstone = openCapstone(String(capstoneId));
  if (!capstone) return { ok: false, message: NOT_OPEN };
  if (!(await mayWrite(learnerId, capstone))) return { ok: false, message: LOCKED };
  const answers = cleanAnswers(
    capstone.parts.map((p) => p.id),
    raw,
  );
  if (!(await gradingAvailable(new Date(), "capstone_grading"))) {
    await saveDraft(db(), learnerId, capstone.id, answers).catch(() => null);
    return {
      ok: false,
      message:
        "The grader is not available just now, so your capstone cannot be submitted yet. Your answers are saved.",
    };
  }
  try {
    await saveDraft(db(), learnerId, capstone.id, answers);
    const submission = await submitDraft(db(), learnerId, capstone.id, answers);
    gradeLater(capstone, submission);
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (e) {
    return refused(e);
  }
}

/** Opens a revision, starting from the answers last submitted. */
export async function reviseCapstone(capstoneId: string): Promise<CapstoneOutcome> {
  const learnerId = await requireLearnerId();
  const capstone = openCapstone(String(capstoneId));
  if (!capstone) return { ok: false, message: NOT_OPEN };
  try {
    await startRevision(db(), learnerId, capstone.id);
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (e) {
    return refused(e);
  }
}

/** Starts a stalled grading again; parts already graded keep their grades. */
export async function regradeCapstone(capstoneId: string): Promise<CapstoneOutcome> {
  const learnerId = await requireLearnerId();
  const capstone = openCapstone(String(capstoneId));
  if (!capstone) return { ok: false, message: NOT_OPEN };
  if (!(await gradingAvailable(new Date(), "capstone_grading"))) {
    return { ok: false, message: "The grader is not available just now. Try again later." };
  }
  try {
    const submission = await restartGrading(db(), learnerId, capstone.id);
    gradeLater(capstone, submission);
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (e) {
    return refused(e);
  }
}
