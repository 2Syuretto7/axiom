import { REVIEW_DAYS } from "@/lib/assess/mark";

// Spacing for review. Each unit whose quiz has been sat is a topic, and a topic has two
// tracks, kept apart: fast (timed recall) and slow (untimed problems). A topic answered quickly
// but not yet worked through slowly still comes back for slow practice, and the other way round.
// Each track sits in a box: 1, 2, 4, 8, 16, 32 or 64 days.

export type Track = "fast" | "slow";

export const DAY = 86_400_000;

/** Fast: every question of the topic right moves it up a box; any miss brings it back tomorrow. */
export function nextFast(box: number, allRight: boolean, now = new Date()) {
  const next = allRight ? Math.min(box + 1, REVIEW_DAYS.length - 1) : 0;
  return { box: next, due: new Date(now.getTime() + REVIEW_DAYS[next] * DAY) };
}

/**
 * Slow: solved with at most a nudge moves it up a box; solved with a strategy or a step keeps
 * its box; not solved brings it back tomorrow.
 */
export function nextSlow(box: number, outcome: { solved: boolean; hintLevel: number }, now = new Date()) {
  const next = !outcome.solved ? 0 : outcome.hintLevel <= 1 ? Math.min(box + 1, REVIEW_DAYS.length - 1) : box;
  return { box: next, due: new Date(now.getTime() + REVIEW_DAYS[next] * DAY) };
}

export const FAST_TOTAL = 10;
export const SLOW_TOTAL = 2;

/**
 * How a session is made from the topics due: two fast questions a topic while few are due,
 * one each when many are, at most ten in all; and one slow problem for each of at most two
 * topics.
 */
export function sessionShape(dueFast: number, dueSlow: number) {
  const topics = Math.min(dueFast, FAST_TOTAL);
  const perTopic = topics > 0 && topics <= FAST_TOTAL / 2 ? 2 : 1;
  return { fastTopics: topics, perTopic, fastQuestions: topics * perTopic, slowProblems: Math.min(dueSlow, SLOW_TOTAL) };
}
