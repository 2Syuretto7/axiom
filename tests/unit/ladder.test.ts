/**
 * The mastery ladder (lib/learn/ladder.ts), with no database: recall windows,
 * losing and winning back Recall, idea and lesson mastery, and the
 * clean-lesson route to Practice.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  RECALL,
  cleanPractice,
  groupMastered,
  ideaMastered,
  isRightFirstTime,
  lessonMastery,
  masteredAt,
  recallState,
  stages,
  windowOpen,
  type IdeaFacts,
  type RecallAnswer,
} from "@/lib/learn/ladder";
import { localDay } from "@/lib/learn/time";

const DAY = 86_400_000;
const UTC = "UTC";
/** Practice was passed at 10:00 on 1 December, UTC. */
const P = new Date("2026-12-01T10:00:00Z");
/** An instant `days` calendar days after Practice, at the given UTC hour. */
const on = (days: number, hour = 12) => new Date(Date.UTC(2026, 11, 1 + days, hour, 0, 0));
const right = (days: number, due = false): RecallAnswer => ({ at: on(days), right: true, due });
const wrong = (days: number, due = false): RecallAnswer => ({ at: on(days), right: false, due });
const dayOf = (d: Date | null) => (d ? localDay(d, UTC) - localDay(P, UTC) : null);

describe("recall windows", () => {
  it("has not started before Practice", () => {
    expect(recallState(null, [right(5)], UTC)).toEqual({
      passed: 0,
      passedAt: [],
      nextFrom: null,
      lostAt: null,
    });
  });

  it("opens the first window on the calendar day three days after Practice, at any hour", () => {
    const r = recallState(P, [], UTC);
    expect(r.passed).toBe(0);
    expect(r.nextFrom?.toISOString()).toBe("2026-12-04T00:00:00.000Z");
    expect(windowOpen(r, new Date("2026-12-03T23:59:59Z"))).toBe(false);
    expect(windowOpen(r, new Date("2026-12-04T00:00:00Z"))).toBe(true);
    // Early in the morning of the third day counts, though fewer than 72 hours have passed.
    expect(recallState(P, [{ at: on(3, 0), right: true, due: false }], UTC).passed).toBe(1);
  });

  it("counts an early recall neither for nor against: no count, and no restart", () => {
    // Right too early: practice only.
    expect(recallState(P, [right(1)], UTC)).toMatchObject({ passed: 0 });
    expect(dayOf(recallState(P, [right(1)], UTC).nextFrom)).toBe(3);
    // Wrong too early: the window still opens on day 3, not three days after the miss.
    expect(dayOf(recallState(P, [wrong(2)], UTC).nextFrom)).toBe(3);
    // Then right in the window: the first recall, and the second window is seven days on.
    const r = recallState(P, [right(1), wrong(2), right(3)], UTC);
    expect(r.passed).toBe(1);
    expect(dayOf(r.nextFrom)).toBe(10);
    // Wrong before the second window: still one of two.
    const r2 = recallState(P, [right(3), wrong(6), right(9)], UTC);
    expect(r2.passed).toBe(1);
    expect(dayOf(r2.nextFrom)).toBe(10);
  });

  it("restarts the count after a miss inside the window, with the next window three days on", () => {
    const first = recallState(P, [wrong(4)], UTC);
    expect(first.passed).toBe(0);
    expect(dayOf(first.nextFrom)).toBe(7);
    const second = recallState(P, [right(3), wrong(11)], UTC);
    expect(second.passed).toBe(0);
    expect(dayOf(second.nextFrom)).toBe(14);
    // A recall inside the old window but before the new one is practice only.
    expect(recallState(P, [right(3), wrong(11), right(12)], UTC).passed).toBe(0);
    expect(recallState(P, [right(3), wrong(11), right(14)], UTC).passed).toBe(1);
  });

  it("passes Recall with two in a row, ten days after Practice at the earliest", () => {
    const r = recallState(P, [right(3), right(10)], UTC);
    expect(r.passed).toBe(RECALL.needed);
    expect(r.nextFrom).toBeNull();
    expect(r.passedAt.map(dayOf)).toEqual([3, 10]);
    expect(windowOpen(r, on(30))).toBe(false);
  });

  it("loses Recall on a miss while the review is due, back to 0 of 2", () => {
    const r = recallState(P, [right(3), right(10), wrong(40, true)], UTC);
    expect(r.passed).toBe(0);
    expect(r.lostAt?.toISOString()).toBe(on(40).toISOString());
    expect(dayOf(r.nextFrom)).toBe(43);
    // Won back the same way: two in a row, in their windows.
    const back = recallState(P, [right(3), right(10), wrong(40, true), right(43), right(50)], UTC);
    expect(back.passed).toBe(2);
    expect(back.lostAt).toBeNull();
  });

  it("keeps Recall on a miss while the review is not due: memory shortens, mastery stays", () => {
    const r = recallState(P, [right(3), right(10), wrong(12, false)], UTC);
    expect(r.passed).toBe(2);
    expect(r.lostAt).toBeNull();
  });

  it("leaves out answers from before Practice", () => {
    const early = { at: new Date(P.getTime() - 5 * DAY), right: false, due: false };
    expect(recallState(P, [early, right(3)], UTC).passed).toBe(1);
  });

  it("counts days in the learner's own time zone", () => {
    // 22:30 on 1 December in Kolkata, then 00:30 on 4 December there: three calendar days.
    const practised = new Date("2026-12-01T17:00:00Z");
    const answer = { at: new Date("2026-12-03T19:00:00Z"), right: true, due: false };
    expect(recallState(practised, [answer], "Asia/Kolkata").passed).toBe(1);
    // In UTC the same instants are only two days apart: too early.
    expect(recallState(practised, [answer], UTC).passed).toBe(0);
  });

  const answersArb = fc.array(
    fc.record({ day: fc.integer({ min: 0, max: 60 }), right: fc.boolean(), due: fc.boolean() }),
    { maxLength: 12 },
  );
  const toAnswers = (xs: Array<{ day: number; right: boolean; due: boolean }>) =>
    xs.map((x, i) => ({
      at: new Date(on(x.day).getTime() + i * 1000),
      right: x.right,
      due: x.due,
    }));

  it("never passes Recall sooner than ten days after Practice (property)", () => {
    fc.assert(
      fc.property(answersArb, (xs) => {
        const r = recallState(P, toAnswers(xs), UTC);
        expect(r.passed).toBeLessThanOrEqual(RECALL.needed);
        if (r.passed === RECALL.needed) expect(dayOf(r.passedAt[1])!).toBeGreaterThanOrEqual(10);
      }),
      { numRuns: 2000 },
    );
  });

  it("is unmoved by any answer before the window opens (property)", () => {
    fc.assert(
      fc.property(answersArb, fc.boolean(), fc.boolean(), (xs, isRight, due) => {
        const answers = toAnswers(xs).sort((a, b) => a.at.getTime() - b.at.getTime());
        const r = recallState(P, answers, UTC);
        if (r.passed >= RECALL.needed || !r.nextFrom) return;
        // One more answer after the last, still before the window: nothing changes.
        const last = answers.at(-1)?.at ?? P;
        const at = new Date(last.getTime() + 1000);
        if (at.getTime() >= r.nextFrom.getTime()) return;
        expect(recallState(P, [...answers, { at, right: isRight, due }], UTC)).toEqual(r);
      }),
      { numRuns: 2000 },
    );
  });
});

describe("idea mastery", () => {
  const facts = (over: Partial<IdeaFacts> = {}): IdeaFacts => ({
    theoryAt: on(0),
    practisedAt: P,
    recall: recallState(P, [right(3), right(10)], UTC),
    mini: { passedAt: on(5) },
    capstone: null,
    ...over,
  });

  it("needs Theory, Practice, Recall and the mini-capstone, and dates it by the last of them", () => {
    expect(ideaMastered(facts())).toBe(true);
    expect(masteredAt(facts())?.toISOString()).toBe(on(10).toISOString());
    expect(ideaMastered(facts({ theoryAt: null }))).toBe(false);
    expect(ideaMastered(facts({ mini: { passedAt: null } }))).toBe(false);
    expect(ideaMastered(facts({ mini: null }))).toBe(false);
    expect(ideaMastered(facts({ recall: recallState(P, [right(3)], UTC) }))).toBe(false);
    expect(masteredAt(facts({ mini: { passedAt: null } }))).toBeNull();
    // The mini-capstone passed last: that is when the idea was mastered.
    expect(masteredAt(facts({ mini: { passedAt: on(20) } }))?.toISOString()).toBe(
      on(20).toISOString(),
    );
  });

  it("is lost on a due miss and won back, while Theory, Practice and the capstone stay", () => {
    const lost = facts({ recall: recallState(P, [right(3), right(10), wrong(30, true)], UTC) });
    expect(ideaMastered(lost)).toBe(false);
    const s = stages(lost);
    expect(s.map((x) => x.state)).toEqual(["passed", "passed", "climbing", "passed", "unwritten"]);
    expect(s[2]).toMatchObject({ id: "recall", passed: 0, from: on(33, 0) });
  });

  it("shows each of the five stages", () => {
    expect(
      stages(
        facts({
          theoryAt: null,
          practisedAt: null,
          recall: recallState(null, [], UTC),
          mini: { passedAt: null },
        }),
      ).map((x) => x.state),
    ).toEqual(["open", "open", "waiting", "waiting", "unwritten"]);
    const climbing = stages(
      facts({ recall: recallState(P, [right(3)], UTC), mini: { passedAt: null } }),
    );
    expect(climbing[2]).toMatchObject({
      id: "recall",
      state: "climbing",
      passed: 1,
      from: on(10, 0),
    });
    expect(climbing[3]).toMatchObject({ id: "mini", state: "open" });
    expect(stages(facts({ capstone: { passedAt: on(40) } }))[4]).toMatchObject({
      id: "capstone",
      state: "passed",
    });
  });
});

describe("lesson, batch and stage states", () => {
  it("is Incomplete until the lesson is Complete, and Mastered once every idea it teaches is", () => {
    expect(lessonMastery(false, ["a"], () => true)).toBe("incomplete");
    expect(lessonMastery(true, ["a", "b"], (id) => id === "a")).toBe("complete");
    expect(lessonMastery(true, ["a", "b"], () => true)).toBe("mastered");
  });

  it("never drops below Complete, whatever happens to its ideas (property)", () => {
    fc.assert(
      fc.property(
        fc.array(fc.array(fc.boolean(), { minLength: 1, maxLength: 4 }), {
          minLength: 1,
          maxLength: 20,
        }),
        (history) => {
          // Each step, each idea the lesson teaches may be mastered or not.
          for (const mastered of history) {
            const teaches = mastered.map((_, i) => `c${i}`);
            const state = lessonMastery(true, teaches, (id) => mastered[Number(id.slice(1))]);
            expect(state).not.toBe("incomplete");
          }
        },
      ),
      { numRuns: 500 },
    );
  });

  it("masters a batch once every idea is, and a stage only with its capstone passed", () => {
    const all = () => true;
    expect(groupMastered(["a", "b"], all)).toBe(true);
    expect(groupMastered(["a", "b"], (id) => id === "a")).toBe(false);
    expect(groupMastered([], all)).toBe(false);
    expect(groupMastered(["a", "b"], all, false)).toBe(false);
  });
});

describe("the clean-lesson route to Practice", () => {
  it("needs a quick and a slow question, every one right first time", () => {
    const q = (mode: "fluency" | "reasoning", firstScore = 1) => ({ mode, firstScore });
    expect(cleanPractice([q("fluency"), q("reasoning"), q("fluency")])).toBe(true);
    expect(cleanPractice([q("fluency"), q("fluency")])).toBe(false);
    expect(cleanPractice([q("reasoning")])).toBe(false);
    expect(cleanPractice([])).toBe(false);
    // A hint, or a quick answer over its time, is not right first time.
    expect(cleanPractice([q("fluency", 0.5), q("reasoning")])).toBe(false);
    expect(cleanPractice([q("fluency"), q("reasoning", 0)])).toBe(false);
    expect(isRightFirstTime(1)).toBe(true);
    expect(isRightFirstTime(0.99)).toBe(false);
  });
});
