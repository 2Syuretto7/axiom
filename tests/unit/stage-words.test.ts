/**
 * The ladder in words: the line each idea gets at the end of a lesson, and
 * what each stage says on the idea's page.
 */
import { describe, expect, it } from "vitest";
import {
  ideaMastered,
  masteredAt,
  recallState,
  stages,
  type IdeaFacts,
  type RecallAnswer,
} from "@/lib/learn/ladder";
import { dayWords, ideaLine, STAGE_ASKS, stageWords } from "@/lib/learn/stage-words";

const DAY = 86_400_000;
const TZ = "Asia/Kolkata";
/** Practice passed at 10:00 in Kolkata on 4 December 2026. */
const P = new Date("2026-12-04T04:30:00Z");
const after = (days: number) => new Date(P.getTime() + days * DAY);
const right = (days: number): RecallAnswer => ({ at: after(days), right: true, due: false });

function idea(over: Partial<IdeaFacts> = {}) {
  const facts: IdeaFacts = {
    theoryAt: P,
    practisedAt: P,
    recall: recallState(P, [], TZ),
    mini: { passedAt: null },
    capstone: null,
    ...over,
  };
  return {
    facts,
    stages: stages(facts),
    mastered: ideaMastered(facts),
    masteredAt: masteredAt(facts),
  };
}

describe("the end of a lesson", () => {
  it("says an idea was practised just now, and when its first recall comes", () => {
    expect(ideaLine(idea(), { since: after(-0.01), now: after(0.01), timeZone: TZ })).toEqual({
      text: "Practised just now. First recall from 7 December",
      mastered: false,
    });
  });

  it("counts recalls, and says when the next window opens or that it is open", () => {
    const one = idea({ recall: recallState(P, [right(3)], TZ) });
    expect(ideaLine(one, { since: after(5), now: after(5), timeZone: TZ }).text).toBe(
      "Recall 1 of 2, next from 14 December",
    );
    expect(ideaLine(one, { since: after(11), now: after(11), timeZone: TZ }).text).toBe(
      "Recall 1 of 2, open now",
    );
  });

  it("waits on the mini-capstone once Recall is passed, and says when it is mastered", () => {
    const recalled = recallState(P, [right(3), right(10)], TZ);
    const w = { since: after(10), now: after(10.01), timeZone: TZ };
    expect(ideaLine(idea({ recall: recalled }), w).text).toBe(
      "Recall passed. The mini-capstone is next",
    );
    const done = idea({ recall: recalled, mini: { passedAt: after(8) } });
    expect(ideaLine(done, w)).toEqual({ text: "Mastered just now", mastered: true });
    expect(ideaLine(done, { ...w, since: after(11) })).toEqual({
      text: "Mastered",
      mastered: true,
    });
  });

  it("says when an idea is not yet practised", () => {
    const w = { since: P, now: P, timeZone: TZ };
    expect(ideaLine(idea({ practisedAt: null, recall: recallState(null, [], TZ) }), w).text).toBe(
      "Not yet practised",
    );
  });
});

describe("an idea's page", () => {
  it("dates a passed stage, and gives the year only when it is not this one", () => {
    expect(stageWords({ id: "theory", state: "passed", at: P }, { now: P, timeZone: TZ })).toEqual({
      state: "Passed",
      detail: "Passed on 4 December.",
    });
    expect(dayWords(P, TZ, new Date("2027-02-01T00:00:00Z"))).toBe("4 December 2026");
  });

  it("says what Recall asks, and when the next recall date is or that it has come", () => {
    const [, , recall] = stages(idea({ recall: recallState(P, [right(3)], TZ) }).facts);
    expect(stageWords(recall, { now: after(5), timeZone: TZ })).toEqual({
      state: "1 of 2",
      detail: `${STAGE_ASKS.recall} The next recall date is 14 December.`,
    });
    expect(stageWords(recall, { now: after(12), timeZone: TZ }).detail).toBe(
      `${STAGE_ASKS.recall} Its recall date has come: the next recall comes with the recall questions that open your next lesson.`,
    );
  });

  it("asks what Bedrock's idea page asks, word for word, with a batch and a stage for its module and track", () => {
    expect(STAGE_ASKS).toEqual({
      theory: "Every question in its lesson right.",
      practice:
        "Every question on it in its lesson right first time, with at least one choice and one typed answer, or the mastery bar of 85 per cent.",
      recall:
        "Two recall questions right first time, each on or after its recall date: the first at least three days after Practice, the next a week after that. An answer before the date neither counts nor restarts the count.",
      mini: "The mini-capstone that closes its batch.",
      capstone: "The capstone that closes its stage.",
    });
  });

  it("names each state as Bedrock does, and gives what the stage asks", () => {
    const s = stages(
      idea({ theoryAt: null, practisedAt: null, recall: recallState(null, [], TZ) }).facts,
    );
    const w = { now: P, timeZone: TZ };
    expect(stageWords(s[0], w)).toEqual({ state: "Open", detail: STAGE_ASKS.theory });
    expect(stageWords(s[2], w)).toEqual({ state: "Waiting", detail: STAGE_ASKS.recall });
    expect(stageWords(s[4], w)).toEqual({ state: "Not written yet", detail: STAGE_ASKS.capstone });
  });
});
