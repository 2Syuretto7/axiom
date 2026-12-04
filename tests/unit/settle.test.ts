import { describe, expect, it } from "vitest";
import {
  isSettled,
  needingFreshQuestion,
  progressOf,
  questionLabels,
  settledItems,
  solutionShown,
  withFreshInPlace,
  type SettlingItem,
} from "@/lib/learn/settle";

const item = (instanceId: string, over: Partial<SettlingItem> = {}): SettlingItem => ({
  instanceId,
  role: "own",
  replaces: null,
  attempts: 0,
  solved: false,
  revealed: false,
  voided: false,
  ...over,
});

const lesson = { context: "lesson" as const };
const review = { context: "review" as const };

describe("settling a set", () => {
  it("needs every own question of a lesson right, a shown solution only with its fresh question", () => {
    const shown = item("q1", { attempts: 1, revealed: true });
    const wrong = item("q2", { attempts: 2 });
    const right = item("q3", { attempts: 1, solved: true });
    const faulty = item("q4", { voided: true });
    expect([...settledItems(lesson, [shown, wrong, right, faulty]).values()]).toEqual([
      false,
      false,
      true,
      true,
    ]);
    expect(needingFreshQuestion(lesson, [shown, wrong, right, faulty])).toEqual([shown]);

    const fresh = item("q1b", { replaces: "q1" });
    expect(settledItems(lesson, [shown, fresh]).get("q1")).toBe(true);
    expect(isSettled(lesson, [shown, fresh])).toBe(false);
    expect(isSettled(lesson, [shown, { ...fresh, attempts: 1, solved: true }])).toBe(true);
    expect(needingFreshQuestion(lesson, [shown, fresh])).toEqual([]);
  });

  it("needs each recall question answered, right or wrong", () => {
    const unanswered = item("r1", { role: "recall" });
    const missed = item("r2", { role: "recall", attempts: 1 });
    expect([...settledItems(lesson, [unanswered, missed]).values()]).toEqual([false, true]);
    expect(solutionShown(missed)).toBe(true);
    expect(solutionShown(unanswered)).toBe(false);
    expect(needingFreshQuestion(lesson, [{ ...missed, revealed: true }])).toEqual([]);
  });

  it("ends a question by its shown solution outside a lesson's own set", () => {
    const shown = item("q1", { attempts: 1, revealed: true });
    expect(isSettled(review, [shown])).toBe(true);
    expect(needingFreshQuestion(review, [shown])).toEqual([]);
  });
});

describe("a set on the page", () => {
  const items = [
    item("r1", { role: "recall", attempts: 1 }),
    item("q1", { attempts: 1, revealed: true }),
    item("q2", { attempts: 1, solved: true }),
    item("q1b", { replaces: "q1", attempts: 1, revealed: true }),
    item("q1c", { replaces: "q1b" }),
  ];

  it("shows each fresh question straight after the one it replaces", () => {
    const own = items.filter((i) => i.role === "own");
    const firsts = own.filter((i) => !i.replaces);
    expect(withFreshInPlace(firsts, own).map((i) => i.instanceId)).toEqual([
      "q1",
      "q1b",
      "q1c",
      "q2",
    ]);
  });

  it("names questions by those first served, and a fresh one as the same again", () => {
    const ordered = ["r1", "q1", "q1b", "q1c", "q2"].map((id) =>
      items.find((i) => i.instanceId === id)!,
    );
    expect(Object.fromEntries(questionLabels(ordered))).toEqual({
      r1: "Review 1 of 1",
      q1: "Question 1 of 2",
      q1b: "Question 1 again",
      q1c: "Question 1 again",
      q2: "Question 2 of 2",
    });
  });

  it("counts a question done once the last fresh question in its place is settled", () => {
    expect(progressOf(lesson, items)).toEqual({ total: 3, done: 2 });
    const last = items.map((i) => (i.instanceId === "q1c" ? { ...i, solved: true } : i));
    expect(progressOf(lesson, last)).toEqual({ total: 3, done: 3 });
  });
});
