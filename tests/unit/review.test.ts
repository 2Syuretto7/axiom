/**
 * Recall at the top of every set (Arnav's spec, fix 1): five questions on
 * earlier ideas from two lanes, the due and the weak, never the lesson's own,
 * and never a question the learner has seen.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { ItemInfo } from "@/lib/content/load";
import type { RecallAnswer } from "@/lib/learn/ladder";
import { freshProgress, type ConceptProgress } from "@/lib/learn/mastery";
import {
  DUE_SLOTS,
  RECALLS_PER_SET,
  WEAK_SLOTS,
  chooseRecalls,
  hasEarlierIdeas,
  recallLanes,
  recallMode,
  recallRound,
} from "@/lib/learn/review";

const NOW = new Date("2026-12-10T09:00:00Z");
const DAY = 86_400_000;
const ago = (days: number) => new Date(NOW.getTime() - days * DAY);

/** Practised `practisedAgo` days ago, last reviewed `reviewedAgo` days ago. */
function practised(practisedAgo: number, reviewedAgo = practisedAgo, stability = 10) {
  return {
    ...freshProgress(),
    fluencyAttempts: 5,
    reasoningAttempts: 3,
    practisedAt: ago(practisedAgo),
    memory: { stability, difficulty: 5, lastReviewedAt: ago(reviewedAgo) },
  } satisfies ConceptProgress;
}

function learning(fluency: number, reasoning = fluency): ConceptProgress {
  return {
    ...freshProgress(),
    fluencyAttempts: 3,
    reasoningAttempts: 1,
    fluencyTheta: fluency,
    reasoningTheta: reasoning,
  };
}

const right = (daysAgo: number): RecallAnswer => ({ at: ago(daysAgo), right: true, due: false });

const lanes = (
  progress: Array<[string, ConceptProgress]>,
  recall: Array<[string, RecallAnswer[]]> = [],
  own: string[] = [],
) =>
  recallLanes({
    progress: new Map(progress),
    recall: new Map(recall),
    timeZone: "UTC",
    lessonConcepts: own,
    typical: new Map(),
    now: NOW,
  });

describe("the two lanes", () => {
  it("puts open recall windows in the due lane, the most overdue first", () => {
    // Practised 20 and 5 days ago: both first windows are open, the first longer.
    expect(
      lanes([
        ["a", practised(5)],
        ["b", practised(20)],
      ]).due,
    ).toEqual(["b", "a"]);
  });

  it("keeps an idea whose window has not opened at the back of the weak lane", () => {
    const l = lanes([
      ["fresh", practised(1)],
      ["shaky", learning(-1)],
      ["firm", learning(2)],
    ]);
    expect(l.due).toEqual([]);
    expect(l.weak).toEqual(["shaky", "firm", "fresh"]);
  });

  it("puts an idea past Recall in the due lane only once its review is due", () => {
    const recalled: Array<[string, RecallAnswer[]]> = [
      ["a", [right(37), right(30)]],
      ["b", [right(37), right(30)]],
    ];
    // a was reviewed yesterday with long stability; b's memory has faded.
    const l = lanes(
      [
        ["a", practised(40, 1, 60)],
        ["b", practised(40, 25, 10)],
      ],
      recalled,
    );
    expect(l.due).toEqual(["b"]);
    expect(l.weak).toEqual(["a"]);
  });

  it("never includes the lesson's own ideas, or ideas never met", () => {
    const l = lanes(
      [
        ["own", practised(20)],
        ["other", practised(20)],
        ["untouched", freshProgress()],
      ],
      [],
      ["own"],
    );
    expect([...l.due, ...l.weak]).toEqual(["other"]);
    expect(hasEarlierIdeas(new Map([["own", practised(2)]]), ["own"])).toBe(false);
    expect(hasEarlierIdeas(new Map([["other", learning(0)]]), ["own"])).toBe(true);
  });
});

describe("one round", () => {
  const ids = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => `${prefix}${i}`);

  it("takes up to three due ideas and at least two weak ones", () => {
    expect(recallRound({ due: ids("d", 6), weak: ids("w", 6) })).toEqual([
      "d0",
      "d1",
      "d2",
      "w0",
      "w1",
    ]);
  });

  it("gives a lane's unused slots to the other", () => {
    expect(recallRound({ due: ids("d", 1), weak: ids("w", 6) })).toEqual([
      "d0",
      "w0",
      "w1",
      "w2",
      "w3",
    ]);
    expect(recallRound({ due: ids("d", 6), weak: ids("w", 1) })).toEqual([
      "d0",
      "d1",
      "d2",
      "d3",
      "w0",
    ]);
    expect(recallRound({ due: [], weak: [] })).toEqual([]);
  });

  it("always keeps two weak slots while there are two weak ideas, and holds five (property)", () => {
    fc.assert(
      fc.property(fc.nat(9), fc.nat(9), (d, w) => {
        const round = recallRound({ due: ids("d", d), weak: ids("w", w) });
        const weak = round.filter((x) => x.startsWith("w")).length;
        const due = round.length - weak;
        expect(round).toHaveLength(Math.min(RECALLS_PER_SET, d + w));
        expect(new Set(round).size).toBe(round.length);
        expect(weak).toBeGreaterThanOrEqual(Math.min(WEAK_SLOTS, w));
        if (w >= WEAK_SLOTS) expect(due).toBeLessThanOrEqual(DUE_SLOTS);
        expect(due).toBe(Math.min(d, RECALLS_PER_SET - weak));
      }),
      { numRuns: 500 },
    );
  });

  it("asks a due idea within three sets once it is among the nine most overdue (property)", () => {
    // The due lane is a queue, the most overdue first: an idea becomes due behind every
    // idea already due, and leaves once it is asked. Three slots a set, so the nine at
    // the front are all asked within three sets, however many more are due behind them.
    fc.assert(
      fc.property(
        fc.nat(20),
        fc.array(fc.nat(6), { minLength: 1, maxLength: 15 }),
        fc.nat(9),
        (backlog, arrivals, w) => {
          let next = 0;
          const queue = Array.from({ length: backlog }, () => `d${next++}`);
          const waited = new Map<string, number>();
          for (const arriving of arrivals) {
            const round = new Set(recallRound({ due: queue, weak: ids("w", w) }));
            for (const id of queue.slice(0, 3 * DUE_SLOTS)) {
              if (round.has(id)) continue;
              waited.set(id, (waited.get(id) ?? 0) + 1);
              expect(waited.get(id)).toBeLessThanOrEqual(DUE_SLOTS - 1);
            }
            for (let i = queue.length - 1; i >= 0; i--) if (round.has(queue[i])) queue.splice(i, 1);
            for (let i = 0; i < arriving; i++) queue.push(`d${next++}`);
          }
        },
      ),
      { numRuns: 500 },
    );
  });
});

describe("the kind of question", () => {
  it("is quick once an idea is past Practice, and before that the system it lags in", () => {
    const typical = { fluency: 0, reasoning: 0 };
    expect(recallMode(practised(5), typical)).toBe("fluency");
    expect(recallMode(learning(1, -1), typical)).toBe("reasoning");
    expect(recallMode(learning(-1, 1), typical)).toBe("fluency");
  });
});

describe("the recall questions", () => {
  const item = (concept: string, n: number, mode: "fluency" | "reasoning", kind = "expression") =>
    ({ id: `${concept}.${mode}.${n}`, concept, mode, answer: { kind } }) as unknown as ItemInfo;
  const pools = new Map([
    [
      "a",
      [
        item("a", 1, "fluency"),
        item("a", 2, "fluency"),
        item("a", 3, "reasoning"),
        item("a", 4, "reasoning", "written"),
      ],
    ],
    ["b", [item("b", 1, "reasoning"), item("b", 2, "fluency")]],
    ["c", [item("c", 1, "fluency")]],
  ]);
  /** Each template has one question here, as written: once served, it is not fresh. */
  const choose = (
    round: string[],
    opts: { seen?: Set<string>; modeOf?: (c: string) => "fluency" | "reasoning" } = {},
  ) => {
    const seen = new Set(opts.seen);
    return chooseRecalls({
      round,
      modeOf: opts.modeOf ?? (() => "fluency"),
      itemsByConcept: pools,
      served: new Map(),
      random: () => 0.5,
      fresh: (i) => {
        if (seen.has(i.id)) return null;
        seen.add(i.id);
        return i.id;
      },
    }).map((r) => r.question);
  };

  it("asks each idea in turn, of the kind it should get", () => {
    expect(choose(["b", "a", "c"])).toEqual([
      "b.fluency.2",
      "a.fluency.1",
      "c.fluency.1",
      "b.reasoning.1",
      "a.fluency.2",
    ]);
    expect(choose(["b"], { modeOf: () => "reasoning" })[0]).toBe("b.reasoning.1");
  });

  it("never asks a long answer, and never a question already seen", () => {
    // a has three short questions; the fourth is a written proof, and is never asked.
    expect(choose(["a"])).toEqual(["a.fluency.1", "a.fluency.2", "a.reasoning.3"]);
    expect(choose(["a"], { seen: new Set(["a.fluency.1"]) })).toEqual([
      "a.fluency.2",
      "a.reasoning.3",
    ]);
  });

  it("passes over an idea with nothing fresh, so the rest still fill the set", () => {
    const seen = new Set(["c.fluency.1"]);
    expect(choose(["c", "a", "b"], { seen })).toEqual([
      "a.fluency.1",
      "b.fluency.2",
      "a.fluency.2",
      "b.reasoning.1",
      "a.reasoning.3",
    ]);
  });

  it("is nothing before anything is learnt", () => {
    expect(choose([])).toEqual([]);
  });
});
