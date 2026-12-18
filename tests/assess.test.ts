import { describe, expect, it } from "vitest";
import { findQuestion, loadAssessment, publicQuestion, questionKey, writtenAssessments } from "../lib/assess/load";
import { isRight, nextReview, normalise, readResponse, setElements } from "../lib/assess/mark";
import { AssessmentError, parseAssessment, parseNumber, type Question } from "../lib/assess/parse";
import { units } from "../lib/units";

const sample = `Answer every question.

## 1 · choice

Which is true?

- [ ] $1 > 2$
- [x] $2 > 1$

### Why

Two is bigger.

## 2 · multi · 2 marks

Which are even?

- [x] 2
- [ ] 3
- [x] 4

### Why

2 and 4.

## 3 · number

What is $3/4$ as a decimal?

Answer: 0.75

### Why

$3 \\div 4$.

## 4 · set

List $\\{x \\in \\mathbb{N} : x < 3\\}$.

Answer: {0, 1, 2}

### Why

Natural numbers start at 0 here.

## 5 · text

Is it valid?

Answer: valid | yes

### Why

It is.

## 6 · written · 10 marks

Prove it.

### Solution

Proof.

### Mark scheme

All 10 for a proof.
`;

const a = parseAssessment({ title: "Sample", pass: 4 }, sample, "sample");
const q = (n: string) => a.questions.find((x) => x.n === n)!;

describe("parsing", () => {
  it("reads every kind of question", () => {
    expect(a.intro).toBe("Answer every question.");
    expect(a.questions.map((x) => x.type)).toEqual(["choice", "multi", "number", "set", "text", "written"]);
    expect(q("1").right).toEqual([1]);
    expect(q("2").marks).toBe(2);
    expect(q("2").right).toEqual([0, 2]);
    expect(q("3").answers).toEqual(["0.75"]);
    expect(q("3").prompt).not.toContain("Answer:");
    expect(q("5").answers).toEqual(["valid", "yes"]);
    expect(q("6").scheme).toBe("All 10 for a proof.");
    expect(q("6").why).toBe("Proof.");
  });

  it("refuses a choice question with two right options", () => {
    const bad = "## 1 · choice\n\nQ\n\n- [x] a\n- [x] b\n\n### Why\n\nW\n";
    expect(() => parseAssessment({ title: "T", pass: 1 }, bad, "bad")).toThrow(AssessmentError);
  });

  it("refuses a question without its worked answer", () => {
    expect(() => parseAssessment({ title: "T", pass: 1 }, "## 1 · number\n\nQ\n\nAnswer: 2\n", "bad")).toThrow(/Why/);
  });

  it("reads numbers and fractions", () => {
    expect(parseNumber("3/4")).toBe(0.75);
    expect(parseNumber(" -2 ")).toBe(-2);
    expect(parseNumber("1/0")).toBeNull();
    expect(parseNumber("two")).toBeNull();
  });
});

describe("marking", () => {
  const right = (n: string, raw: unknown) => isRight(q(n), readResponse(q(n), raw) ?? undefined);

  it("marks choice and multi questions", () => {
    expect(right("1", { choice: 1 })).toBe(true);
    expect(right("1", { choice: 0 })).toBe(false);
    expect(right("1", { choice: 7 })).toBe(false);
    expect(right("2", { choices: [2, 0] })).toBe(true);
    expect(right("2", { choices: [0] })).toBe(false);
  });

  it("marks numbers within tolerance and as fractions", () => {
    expect(right("3", { value: "3/4" })).toBe(true);
    expect(right("3", { value: ".75" })).toBe(true);
    expect(right("3", { value: "0.7" })).toBe(false);
  });

  it("marks sets without regard to order, repeats or braces", () => {
    expect(right("4", { value: "{2, 1, 0}" })).toBe(true);
    expect(right("4", { value: "0,1,2,2" })).toBe(true);
    expect(right("4", { value: "\\{0,1,2\\}" })).toBe(true);
    expect(right("4", { value: "{1, 2}" })).toBe(false);
    expect(setElements("{(1, 2), (2, 1)}")).toEqual(["(1,2)", "(2,1)"]);
    expect(setElements("{}")).toEqual([]);
    expect(setElements("\\emptyset")).toEqual([]);
  });

  it("marks text without regard to case and spaces", () => {
    expect(right("5", { value: " Valid " })).toBe(true);
    expect(right("5", { value: "YES" })).toBe(true);
    expect(right("5", { value: "no" })).toBe(false);
    expect(normalise("$\\lnot P$")).toBe("\\lnotp");
  });

  it("never marks a written answer instantly, and refuses malformed answers", () => {
    expect(right("6", { text: "proof", photoIds: [] })).toBe(false);
    expect(readResponse(q("6"), { text: "x", photoIds: ["not-an-id"] })).toBeNull();
    expect(readResponse(q("1"), "1")).toBeNull();
  });

  it("spaces reviews further apart after each right answer", () => {
    const now = new Date("2026-12-18T00:00:00Z");
    const first = nextReview(0, true, now);
    expect(first.box).toBe(1);
    expect(first.due.toISOString()).toBe("2026-12-20T00:00:00.000Z");
    const wrong = nextReview(4, false, now);
    expect(wrong.box).toBe(0);
    expect(wrong.due.toISOString()).toBe("2026-12-19T00:00:00.000Z");
    expect(nextReview(6, true, now).box).toBe(6);
  });
});

describe("the browser never sees an answer before marking", () => {
  it("keeps keys out of a public question", () => {
    const pub = JSON.stringify(publicQuestion("C1.1", "U1.1.1", q("3") as Question));
    expect(pub).not.toContain("0.75");
    expect(pub).not.toContain("Why");
    expect(questionKey(q("3")).answers.length).toBe(1);
  });
});

// Every assessment that is written must read, belong to a real unit, and typeset.
describe("written assessments", () => {
  for (const [course, id] of writtenAssessments()) {
    it(`${course}/${id} reads and typesets`, () => {
      const assessment = loadAssessment(course, id)!;
      expect(assessment).not.toBeNull();
      if (id !== "exam") {
        expect(units[course]?.some((u) => u.id === id)).toBe(true);
        expect(assessment.questions.every((x) => x.type !== "written")).toBe(true);
        expect(assessment.pass).toBeLessThanOrEqual(assessment.questions.length);
      } else {
        expect(assessment.minutes).toBeGreaterThan(0);
        expect(assessment.pass).toBeLessThanOrEqual(assessment.questions.reduce((s, x) => s + x.marks, 0));
      }
      for (const question of assessment.questions) {
        expect(findQuestion(`${course}/${id}/${question.n}`)?.question).toEqual(question);
        const pub = publicQuestion(course, id, question);
        const key = questionKey(question);
        const html = [pub.html, ...pub.options, key.why, key.scheme, ...key.answers].join("");
        const broken = html.match(/katex-error[^>]*>[^<]*/g) ?? [];
        expect(broken, `${course}/${id} question ${question.n}`).toEqual([]);
        // Each accepted answer must be marked right by the marker itself.
        if (question.type === "number" || question.type === "set" || question.type === "text") {
          for (const answer of question.answers) {
            expect(isRight(question, { kind: "value", value: answer }), `${id} question ${question.n}: ${answer}`).toBe(true);
          }
        }
      }
    });
  }
});

describe("the examiner", () => {
  it("keeps the mark within the question's marks and passes the paper as context", async () => {
    const { markWritten } = await import("../lib/assess/written");
    const seen: string[] = [];
    const caller = async (input: { system: string[] }) => {
      seen.push(input.system.join("\n"));
      return { text: JSON.stringify({ reading: "", marks: 14, feedback: "Good." }) };
    };
    const verdict = await markWritten(caller as never, q("6"), { text: "A proof.", photos: [] });
    expect(verdict.marks).toBe(10);
    expect(seen[0]).toContain("All 10 for a proof.");
    const low = await markWritten((async () => ({ text: JSON.stringify({ reading: "", marks: -3, feedback: "" }) })) as never, q("6"), {
      text: "",
      photos: [],
    });
    expect(low.marks).toBe(0);
  });
});
