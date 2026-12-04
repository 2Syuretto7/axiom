/**
 * The ladder (./ladder) in words: each idea's stage at the end of a lesson,
 * and its five stages on its own page. Pure, so the wording is tested.
 */
import { RECALL, type Stage, type StageId } from "./ladder";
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

/** When the next recall window opens: "open now", or "next from 9 December". */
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

/** What one stage says on the idea's page: passed and when, or what it still needs. */
export function stageWords(stage: Stage, w: When): { state: string; detail: string } {
  const on = (at: Date | null) => (at ? `Passed on ${dayWords(at, w.timeZone, w.now)}` : "Passed");
  if (stage.state === "passed") return { state: "Passed", detail: on(stage.at) };
  if (stage.state === "unwritten")
    return { state: "Not yet written", detail: "Its capstone is still being written." };
  if (stage.id === "recall") {
    if (stage.state === "climbing") {
      const open = stage.from.getTime() <= w.now.getTime();
      return {
        state: `${stage.passed} of ${RECALL.needed}`,
        detail: open
          ? "The window for the next recall is open: it comes with your next set of questions."
          : `The window for the next recall opens on ${dayWords(stage.from, w.timeZone, w.now)}.`,
      };
    }
    return {
      state: "Not yet",
      detail: `The first window opens ${RECALL.firstAfterDays} days after Practice, the second ${RECALL.nextAfterDays} days after the first recall.`,
    };
  }
  const needs: Record<Exclude<StageId, "recall">, string> = {
    theory: "Get every question in its lesson right.",
    practice:
      "Every question on it in its lesson right first time, with at least one choice and one typed answer, or more practice until it is secure.",
    mini: "Pass the mini-capstone that closes its batch. It opens once every idea it brings together has passed Practice.",
    capstone: "Pass the capstone that closes its stage.",
  };
  return {
    state: stage.state === "open" ? "Open" : "Waiting",
    detail: needs[stage.id as Exclude<StageId, "recall">],
  };
}
