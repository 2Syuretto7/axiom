import { describe, expect, it } from "vitest";
import type { CallInput, Caller } from "@/lib/tutor/claude";
import { delatex, sameFormula, valueOf } from "@/lib/review/expr";
import { disagreement, fingerprint, markFast, matches, type FastQuestion } from "@/lib/review/fast";
import { fastSeeds, slowAnswersAgree, slowSeeds, writeFast } from "@/lib/review/generate";
import { nextFast, nextSlow, sessionShape } from "@/lib/review/spacing";

const base: FastQuestion = {
  type: "number",
  prompt: "How many subsets has a set of $5$ elements?",
  options: [],
  right: -1,
  answer: "32",
  alsoAccepted: [],
  check: "2^5",
  why: "Each element is in or out: $2^5 = 32$.",
  seconds: 30,
};

describe("formulas", () => {
  it("reads LaTeX and plain text alike", () => {
    expect(delatex("\\frac{3}{4}x^{2}")).toContain("((3)/(4))");
    expect(sameFormula("\\frac{3}{4}x^{2}", "3x^2/4")).toBe(true);
    expect(sameFormula("(x+1)^2", "x^2 + 2x + 1")).toBe(true);
    expect(sameFormula("2\\sin x \\cos x", "sin(2x)")).toBe(true);
    expect(sameFormula("\\sqrt{x}/2", "0.5 sqrt(x)")).toBe(true);
    expect(sameFormula("y = 2x + 1", "1 + 2x")).toBe(true);
    expect(sameFormula("e^{2x}", "exp(x)^2")).toBe(true);
  });

  it("tells different formulas apart", () => {
    expect(sameFormula("x^2 + 2x + 1", "x^2 + 1")).toBe(false);
    expect(sameFormula("\\ln x", "\\log_{10} x")).not.toBe(true);
    expect(sameFormula("x^2", "x^3")).toBe(false);
  });

  it("works out plain arithmetic", () => {
    expect(valueOf("binom(6,2)*2^4")).toBe(240);
    expect(valueOf("5!")).toBe(120);
    expect(valueOf("gcd(84, 36)")).toBe(12);
    expect(valueOf("\\binom{5}{2}")).toBe(10);
    expect(valueOf("x + 1")).toBeNull();
  });

  it("refuses anything but arithmetic", () => {
    expect(sameFormula("alert(1)", "1")).not.toBe(true);
    expect(valueOf("process.exit()")).toBeNull();
  });
});

describe("fast questions", () => {
  it("are kept only when the independent solve agrees", () => {
    expect(disagreement(base, { answer: "32", choice: -1, confident: true })).toBeNull();
    expect(disagreement(base, { answer: "2^5", choice: -1, confident: true })).toBeNull();
    expect(disagreement(base, { answer: "31", choice: -1, confident: true })).toMatch(/differs/);
    expect(disagreement(base, { answer: "32", choice: -1, confident: false })).toMatch(/confident/);
  });

  it("are held back when the arithmetic check disagrees with the answer", () => {
    expect(disagreement({ ...base, check: "2^6" }, { answer: "32", choice: -1, confident: true })).toMatch(/check/);
  });

  it("check choice questions by the option chosen", () => {
    const q: FastQuestion = { ...base, type: "choice", options: ["$\\mathbb{N}$", "$\\mathbb{Z}$", "$\\mathbb{Q}$"], right: 2, answer: "", check: "" };
    expect(disagreement(q, { answer: "", choice: 2, confident: true })).toBeNull();
    expect(disagreement(q, { answer: "", choice: 1, confident: true })).toMatch(/option/);
    expect(disagreement({ ...q, options: ["a", "a"] , right: 0 }, { answer: "", choice: 0, confident: true })).toMatch(/same/);
  });

  it("check formula questions in code", () => {
    const q: FastQuestion = { ...base, type: "expression", prompt: "Differentiate $x^3$ in $x$.", answer: "3x^2", check: "" };
    expect(disagreement(q, { answer: "3 x^{2}", choice: -1, confident: true })).toBeNull();
    expect(disagreement(q, { answer: "3x", choice: -1, confident: true })).toMatch(/differs/);
  });

  it("mark the learner's answer", () => {
    expect(markFast(base, { kind: "value", value: "32" })).toBe(true);
    expect(markFast(base, { kind: "value", value: "64/2" })).toBe(true);
    expect(markFast(base, { kind: "value", value: "31" })).toBe(false);
    expect(markFast(base, null)).toBe(false);
    const text: FastQuestion = { ...base, type: "text", answer: "injective", alsoAccepted: ["one-to-one"], check: "" };
    expect(markFast(text, { kind: "value", value: " Injective " })).toBe(true);
    expect(markFast(text, { kind: "value", value: "one-to-one" })).toBe(true);
    expect(markFast(text, { kind: "value", value: "onto" })).toBe(false);
    const expr: FastQuestion = { ...base, type: "expression", answer: "\\frac{1}{x}", check: "" };
    expect(markFast(expr, { kind: "value", value: "1/x" })).toBe(true);
    expect(markFast(expr, { kind: "value", value: "x^-1" })).toBe(true);
    expect(matches(expr, "1/(x")).toBeNull();
    expect(markFast(expr, { kind: "value", value: "1/(x" })).toBe(false);
  });

  it("are recognised when repeated with other spacing or markup", () => {
    expect(fingerprint("How many subsets has a set of $5$ elements?")).toBe(fingerprint("How many  subsets has a set of 5 elements"));
  });
});

describe("slow problems", () => {
  it("agree when the answers are the same in value or form", () => {
    expect(slowAnswersAgree("1/2", ["0.5"])).toBe(true);
    expect(slowAnswersAgree("x^2+1", ["1 + x^{2}"])).toBe(true);
    expect(slowAnswersAgree("7", ["8"])).toBe(false);
  });
});

describe("spacing", () => {
  const now = new Date("2026-12-19T00:00:00Z");
  it("keeps fast and slow apart", () => {
    expect(nextFast(2, true, now).box).toBe(3);
    expect(nextFast(5, false, now).box).toBe(0);
    expect(nextSlow(2, { solved: true, hintLevel: 1 }, now).box).toBe(3);
    expect(nextSlow(2, { solved: true, hintLevel: 3 }, now).box).toBe(2);
    expect(nextSlow(4, { solved: false, hintLevel: 0 }, now).box).toBe(0);
    expect(nextFast(0, false, now).due.getTime() - now.getTime()).toBe(86_400_000);
  });

  it("shapes a session", () => {
    expect(sessionShape(3, 5)).toEqual({ fastTopics: 3, perTopic: 2, fastQuestions: 6, slowProblems: 2 });
    expect(sessionShape(8, 1)).toEqual({ fastTopics: 8, perTopic: 1, fastQuestions: 8, slowProblems: 1 });
    expect(sessionShape(14, 0).fastQuestions).toBe(10);
    expect(sessionShape(0, 0).fastQuestions).toBe(0);
  });
});

describe("writing fast questions", () => {
  it("finds real questions to model on", () => {
    expect(fastSeeds("C1.1", "U1.1.1").length).toBeGreaterThan(0);
    expect(slowSeeds("C1.1", "U1.1.1").length).toBeGreaterThan(0);
  });

  it("keeps only what the independent solve agrees with, and never a repeat", async () => {
    const written = {
      questions: [
        { ...base, also_accepted: [], prompt: "How many subsets has a set of $6$ elements?", answer: "64", check: "2^6" },
        { ...base, also_accepted: [], prompt: "How many subsets has a set of $4$ elements?", answer: "15", check: "" },
        { ...base, also_accepted: [], prompt: "How many subsets has a set of 3 elements" },
      ],
    };
    const solves = ["64", "16"];
    const calls: CallInput[] = [];
    const caller: Caller = async (input) => {
      calls.push(input);
      if (input.job === "review_write_fast") return { text: JSON.stringify(written) };
      return { text: JSON.stringify({ answer: solves.shift(), choice: -1, confident: true }) };
    };
    const out = await writeFast(caller, { course: "C1.1", unit: "U1.1.1" }, ["How many subsets has a set of $3$ elements?"], () => 0);
    expect(out!.items.map((i) => i.rejected === null)).toEqual([true, false, false]);
    expect(out!.items[2].rejected).toMatch(/repeats/);
    // The solver sees the question alone: never the writer's answer or worked answer.
    const solver = calls.filter((c) => c.job === "review_solve_fast");
    expect(solver).toHaveLength(2);
    expect(JSON.stringify(solver[0].messages)).not.toContain("64");
  });
});
