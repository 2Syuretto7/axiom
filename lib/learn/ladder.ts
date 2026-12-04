/**
 * Mastery over time (Arnav's spec, "Axiom mastery over time"): an idea is
 * never mastered on the day it is learnt. Pure, so it can be tested without a
 * database. Modelled on Bedrock's engine/learn/ladder.ts, with its fixes.
 *
 * An idea climbs five stages:
 *
 *  1. Theory: its lesson is Complete, every one of the lesson's own questions
 *     right.
 *  2. Practice: every question on it in its lesson right first time, with at
 *     least one choice and one typed answer, or the mastery model's bar
 *     (./mastery `meetsPracticeBar`). Kept as `practisedAt`. Learn builds on
 *     this stage, so mastery over weeks never holds new learning up.
 *  3. Recall: two recalls in a row, each right first time inside its window.
 *     The first window opens on a calendar day at least 3 days after
 *     Practice, the second at least 7 days after the first recall. An answer
 *     before its window opens neither counts nor restarts the count; a miss
 *     inside the window restarts it, and the next window opens 3 days after
 *     the miss. Once Recall is passed, only a miss while the idea's spaced
 *     review is due takes it away, back to 0 of 2.
 *  4. Mini-capstone: the one that closes its batch has passed.
 *  5. Capstone: the one that closes its stage has passed. This masters the
 *     stage, not single ideas.
 *
 * An idea is mastered once it has passed the first four. A lesson is
 * Incomplete, Complete, or Mastered once every idea it teaches is; it never
 * drops below Complete. A batch is mastered once every idea in it is, and a
 * stage once every idea in it is and its capstone has passed.
 *
 * Days are the learner's calendar days, so a recall three days on counts
 * whatever the hour.
 */
import { dayBegins, localDay } from "./time";

export const RECALL = {
  /** Recalls in a row that pass the stage. */
  needed: 2,
  /** Days from Practice, or from a miss, to the day the next window opens. */
  firstAfterDays: 3,
  /** Days from one recall that counts to the window for the next. */
  nextAfterDays: 7,
} as const;

/**
 * Right first time: the first answer right, with no hint, and a timed one
 * (System One, a choice or a short answer) inside its time. The credited
 * score is 1 exactly then.
 */
export const isRightFirstTime = (firstScore: number) => firstScore >= 1 - 1e-9;

/** One recall question on an idea, as first answered. */
export type RecallAnswer = {
  at: Date;
  /** Right first time. */
  right: boolean;
  /** The idea's spaced review was due when it was answered. */
  due: boolean;
};

export type RecallState = {
  /** Recalls in a row so far, from 0 to RECALL.needed. */
  passed: number;
  /** When each of them was answered, oldest first. */
  passedAt: Date[];
  /** When the window for the next recall opens, while Recall is not passed. */
  nextFrom: Date | null;
  /** When a due miss last took Recall away, until it is won back. */
  lostAt: Date | null;
};

const NOT_STARTED: RecallState = { passed: 0, passedAt: [], nextFrom: null, lostAt: null };

/**
 * Replays the recall questions answered on an idea since Practice, oldest
 * first. Answers before Practice only ever moved ability, so they are left out.
 */
export function recallState(
  practisedAt: Date | null,
  answers: RecallAnswer[],
  timeZone: string,
): RecallState {
  if (!practisedAt) return NOT_STARTED;
  let passedAt: Date[] = [];
  let lostAt: Date | null = null;
  // The day the current window is counted from: Practice, the last recall that counted, or a miss.
  let from = localDay(practisedAt, timeZone);
  const sorted = answers
    .filter((a) => a.at.getTime() >= practisedAt.getTime())
    .sort((a, b) => a.at.getTime() - b.at.getTime());
  for (const answer of sorted) {
    const day = localDay(answer.at, timeZone);
    if (passedAt.length >= RECALL.needed) {
      // Past Recall: a miss while the review is due takes it away; anything else only moves memory.
      if (!answer.right && answer.due) {
        passedAt = [];
        lostAt = answer.at;
        from = day;
      }
      continue;
    }
    const gap = passedAt.length === 0 ? RECALL.firstAfterDays : RECALL.nextAfterDays;
    // Before the window opens, an answer is practice only: no count, and no restart.
    if (day < from + gap) continue;
    if (answer.right) {
      passedAt = [...passedAt, answer.at];
      if (passedAt.length >= RECALL.needed) lostAt = null;
    } else {
      passedAt = [];
    }
    from = day;
  }
  const passed = passedAt.length;
  const gap = passed === 0 ? RECALL.firstAfterDays : RECALL.nextAfterDays;
  return {
    passed,
    passedAt,
    nextFrom: passed >= RECALL.needed ? null : dayBegins(from + gap, timeZone),
    lostAt,
  };
}

/** The recall window is open now: Practice passed, Recall not, and the next window has opened. */
export const windowOpen = (recall: RecallState, now: Date) =>
  recall.passed < RECALL.needed && !!recall.nextFrom && recall.nextFrom.getTime() <= now.getTime();

/** What the ladder needs to know about one idea. */
export type IdeaFacts = {
  /** When its lesson became Complete, or null. */
  theoryAt: Date | null;
  practisedAt: Date | null;
  recall: RecallState;
  /** The mini-capstone that closes its batch, or null if none is written. */
  mini: { passedAt: Date | null } | null;
  /** The capstone that closes its stage, or null if none is written. */
  capstone: { passedAt: Date | null } | null;
};

export type StageId = "theory" | "practice" | "recall" | "mini" | "capstone";

export type Stage =
  /** Passed, and when. */
  | { id: StageId; state: "passed"; at: Date | null }
  /** Recall only: some way up, the next window opening at `from`. */
  | { id: "recall"; state: "climbing"; passed: number; from: Date }
  /** Open to work on now. */
  | { id: StageId; state: "open" }
  /** Waits for an earlier stage. */
  | { id: StageId; state: "waiting" }
  /** No capstone has been written for it yet. */
  | { id: StageId; state: "unwritten" };

/** Mastered: Theory, Practice, Recall and the mini-capstone all passed. */
export function ideaMastered(f: IdeaFacts): boolean {
  return !!f.theoryAt && !!f.practisedAt && f.recall.passed >= RECALL.needed && !!f.mini?.passedAt;
}

/** When the idea became mastered: the last of its first four stages to pass. */
export function masteredAt(f: IdeaFacts): Date | null {
  if (!ideaMastered(f)) return null;
  const times = [f.theoryAt!, f.practisedAt!, f.recall.passedAt.at(-1)!, f.mini!.passedAt!];
  return new Date(Math.max(...times.map((t) => t.getTime())));
}

/** The five stages of one idea, in order. */
export function stages(f: IdeaFacts): Stage[] {
  const theory: Stage = f.theoryAt
    ? { id: "theory", state: "passed", at: f.theoryAt }
    : { id: "theory", state: "open" };
  const practice: Stage = f.practisedAt
    ? { id: "practice", state: "passed", at: f.practisedAt }
    : { id: "practice", state: "open" };
  const recall: Stage =
    f.recall.passed >= RECALL.needed
      ? { id: "recall", state: "passed", at: f.recall.passedAt.at(-1) ?? null }
      : f.practisedAt && f.recall.nextFrom
        ? { id: "recall", state: "climbing", passed: f.recall.passed, from: f.recall.nextFrom }
        : { id: "recall", state: "waiting" };
  // A capstone opens once the ideas it closes have passed Practice (./engine).
  const milestone = (id: StageId, m: { passedAt: Date | null } | null): Stage =>
    !m
      ? { id, state: "unwritten" }
      : m.passedAt
        ? { id, state: "passed", at: m.passedAt }
        : { id, state: f.practisedAt ? "open" : "waiting" };
  return [theory, practice, recall, milestone("mini", f.mini), milestone("capstone", f.capstone)];
}

export type LessonMastery = "incomplete" | "complete" | "mastered";

/**
 * A lesson's state from its own questions and the ideas it teaches, never
 * from how its recall questions went: Incomplete until it is Complete, and
 * Mastered while every idea it teaches is. Once Complete it never drops
 * below Complete.
 */
export function lessonMastery(
  completed: boolean,
  teaches: string[],
  mastered: (conceptId: string) => boolean,
): LessonMastery {
  if (!completed) return "incomplete";
  return teaches.length > 0 && teaches.every(mastered) ? "mastered" : "complete";
}

/** A batch, or a stage with its capstone: every idea in it mastered, and the capstone passed. */
export function groupMastered(
  ideas: string[],
  mastered: (conceptId: string) => boolean,
  capstonePassed = true,
): boolean {
  return ideas.length > 0 && ideas.every(mastered) && capstonePassed;
}

/**
 * The clean-lesson route to Practice: every question on the idea in its
 * lesson right first time, with at least one choice (fluency) and one typed
 * answer (reasoning, short or long).
 * `answers` are the idea's own questions as first served in the lesson, by
 * their first answer.
 */
export function cleanPractice(
  answers: Array<{ mode: "fluency" | "reasoning"; firstScore: number }>,
): boolean {
  return (
    answers.some((a) => a.mode === "fluency") &&
    answers.some((a) => a.mode === "reasoning") &&
    answers.every((a) => isRightFirstTime(a.firstScore))
  );
}
