"use client";

/**
 * Which question the learner is working on, for the one tutor on the page.
 * A page can hold many questions now that practice sits inside the lesson, so
 * each question says how it stands, and the question last touched is the one
 * the tutor talks about. Until one is touched, the tutor talks about the page.
 */
import { useSyncExternalStore } from "react";

export type QuestionStatus = {
  /** "Question 3 of 9": how the tutor names it. */
  label: string;
  /** Solved, its solution shown, or set aside. */
  finished: boolean;
  attempts: number;
};

type State = { active: string | null; questions: Record<string, QuestionStatus> };

let state: State = { active: null, questions: {} };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const EMPTY: State = { active: null, questions: {} };

/** A question reports how it stands, whenever that changes. */
export function reportQuestion(instanceId: string, status: QuestionStatus) {
  const was = state.questions[instanceId];
  if (
    was &&
    was.label === status.label &&
    was.finished === status.finished &&
    was.attempts === status.attempts
  )
    return;
  state = { ...state, questions: { ...state.questions, [instanceId]: status } };
  emit();
}

/** The learner turned to this question, or (null) back to the page: the tutor follows. */
export function activateQuestion(instanceId: string | null) {
  if (state.active === instanceId) return;
  state = { ...state, active: instanceId };
  emit();
}

/** A question left the page. */
export function forgetQuestion(instanceId: string) {
  if (!(instanceId in state.questions) && state.active !== instanceId) return;
  const questions = { ...state.questions };
  delete questions[instanceId];
  state = { active: state.active === instanceId ? null : state.active, questions };
  emit();
}

/**
 * The question the tutor should talk about, with how it stands, or null.
 * With no question touched yet, the fallback, if it is on the page.
 */
export function useActiveQuestion(
  fallback?: string,
): ({ instanceId: string } & QuestionStatus) | null {
  const s = useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  );
  const id = s.active ?? fallback ?? null;
  if (!id) return null;
  const status = s.questions[id];
  return status ? { instanceId: id, ...status } : null;
}
