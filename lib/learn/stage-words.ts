/**
 * The ladder (./ladder) in words: each idea's stage at the end of a lesson,
 * and its five stages on its own page. Pure, so the wording is tested.
 */
import { RECALL, type Stage, type StageId } from "./ladder";
import { MASTERY } from "./mastery";
import type { IdeaStanding } from "./standing";

export const STAGE_NAME: Record<StageId, string> = {
  theory: "Theory",
  practice: "Practice",
  recall: "Recall",
  mini: "Mini-capstone",
  capstone: "Capstone",
};

/** A day as the learner reads it, "9 December", with the year only when it is not this one. */
export function dayWords(at: Date, timeZone: string, now: Date): string {
  const year = (d: Date) =>
    new Intl.DateTimeFormat("en-IN", { year: "numeric", timeZone }).format(d);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    ...(year(at) === year(now) ? {} : { year: "numeric" }),
    timeZone,
  }).format(at);
}

type When = { now: Date; timeZone: string };

/** When the next recall date is: "open now", or "next from 9 December". */
const windowWords = (from: Date, w: When) =>
  from.getTime() <= w.now.getTime() ? "open now" : `next from ${dayWords(from, w.timeZone, w.now)}`;

/**
 * One idea's place on the ladder in a line, as the end of a lesson shows it:
 * "Practised just now. First recall from 9 December", "Recall 1 of 2, next
 * from 16 December", "Mastered". `since` is when the set began, so that what
 * it achieved reads as just now.
 */
export function ideaLine(
  idea: Pick<IdeaStanding, "facts" | "stages" | "mastered" | "masteredAt">,
  w: When & { since: Date },
): { text: string; mastered: boolean } {
  if (idea.mastered) {
    const now = !!idea.masteredAt && idea.masteredAt.getTime() >= w.since.getTime();
    return { text: now ? "Mastered just now" : "Mastered", mastered: true };
  }
  const practisedAt = idea.facts.practisedAt;
  if (!practisedAt) return { text: "Not yet practised", mastered: false };
  const recall = idea.stages.find((s) => s.id === "recall");
  const justNow = practisedAt.getTime() >= w.since.getTime();
  if (recall?.state === "climbing") {
    if (justNow && recall.passed === 0) {
      return {
        text: `Practised just now. First recall ${windowWords(recall.from, w).replace("next ", "")}`,
        mastered: false,
      };
    }
    return {
      text: `Recall ${recall.passed} of ${RECALL.needed}, ${windowWords(recall.from, w)}`,
      mastered: false,
    };
  }
  if (recall?.state === "passed") {
    const mini = idea.stages.find((s) => s.id === "mini");
    return {
      text:
        mini?.state === "unwritten" ? "Recall passed" : "Recall passed. The mini-capstone is next",
      mastered: false,
    };
  }
  return { text: justNow ? "Practised just now" : "Practised", mastered: false };
}

/** Small numbers as words, for the recall rule below. */
const NUMBER_WORDS = [
  "no",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];
const days = (n: number) => (n === 7 ? "a week" : `at least ${NUMBER_WORDS[n] ?? n} days`);

/**
 * What each stage asks, in Bedrock's words (its idea page's STAGE_ASKS), with
 * Axiom's batch and stage where Bedrock has a module and a track. The numbers
 * come from the rules themselves, so the words cannot drift from them.
 */
export const STAGE_ASKS: Record<StageId, string> = {
  theory: "Every question in its lesson right.",
  practice: `Every question on it in its lesson right first time, with at least one choice and one typed answer, or the mastery bar of ${Math.round(MASTERY.threshold * 100)} per cent.`,
  recall: `${NUMBER_WORDS[RECALL.needed].replace(/^./, (c) => c.toUpperCase())} recall questions right first time, each on or after its recall date: the first ${days(RECALL.firstAfterDays)} after Practice, the next ${days(RECALL.nextAfterDays)} after that. An answer before the date neither counts nor restarts the count.`,
  mini: "The mini-capstone that closes its batch.",
  capstone: "The capstone that closes its stage.",
};

/**
 * What one stage says on the idea's page, as Bedrock's does: passed and when,
 * or what it asks, and for a recall under way when the next one comes.
 */
export function stageWords(stage: Stage, w: When): { state: string; detail: string } {
  const asks = STAGE_ASKS[stage.id];
  switch (stage.state) {
    case "passed":
      return {
        state: "Passed",
        detail: stage.at ? `Passed on ${dayWords(stage.at, w.timeZone, w.now)}.` : asks,
      };
    case "climbing":
      return {
        state: `${stage.passed} of ${RECALL.needed}`,
        detail:
          stage.from.getTime() <= w.now.getTime()
            ? `${asks} Its recall date has come: the next recall comes with the recall questions that open your next lesson.`
            : `${asks} The next recall date is ${dayWords(stage.from, w.timeZone, w.now)}.`,
      };
    case "open":
      return { state: "Open", detail: asks };
    case "waiting":
      return { state: "Waiting", detail: asks };
    case "unwritten":
      return { state: "Not written yet", detail: asks };
  }
}
