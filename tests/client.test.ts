import { describe, expect, it } from "vitest";
import { fitSize } from "@/components/tutor/photos";
import { PACE, safeCut, step } from "@/components/tutor/reveal";
import { findQuestion, isSolutionId, parseLessonSource } from "@/lib/tutor/lesson";
import { parseTranscript, renderMarkdown, renderTranscript } from "@/lib/tutor/render";

describe("shrinking photos", () => {
  it("fits a 12 megapixel photo within 2,576 px and 4,784 tokens", () => {
    const { width, height } = fitSize(3024, 4032);
    expect(Math.max(width, height)).toBeLessThanOrEqual(2576);
    expect(Math.ceil(width / 28) * Math.ceil(height / 28)).toBeLessThanOrEqual(4784);
    expect(width).toBeGreaterThan(1600);
  });
  it("leaves a small photo alone", () => {
    expect(fitSize(800, 600)).toEqual({ width: 800, height: 600 });
  });
});

describe("the reveal", () => {
  it("never shows more than has arrived, keeps a lag while streaming, and finishes once whole", () => {
    let s = { shown: 0, rate: 0 };
    for (let i = 0; i < 6; i++) s = step(s, 300, false, 1 / 60);
    expect(s.shown).toBeLessThan(300);
    expect(s.shown).toBeGreaterThan(0);
    for (let i = 0; i < 600 && s.shown < 300; i++) s = step(s, 300, true, 1 / 60);
    expect(s.shown).toBe(300);
    // A tab coming back does not jump: one long frame counts as 0.05 s at most.
    const after = step({ shown: 0, rate: PACE.fastest }, 5000, false, 10);
    expect(after.shown).toBeLessThanOrEqual(PACE.fastest * PACE.longestFrame);
  });

  it("types formulas whole and waits on unknown marks", () => {
    const text = "So $\\frac{a}{b}$ is it.";
    expect(safeCut(text, 5, false)).toBe("So $\\frac{a}{b}$");
    expect(safeCut("So $\\frac{a", 8, false)).toBe("So ");
    expect(safeCut("Look at **line 3** now", 14, false)).toBe("Look at **line**");
    expect(safeCut("Text\n- ", 7, false)).toBe("Text\n");
    expect(safeCut("Run `x = 1` now", 8, false)).toBe("Run `x =`");
    expect(safeCut("See [the lesson](http://a.b) now", 6, false)).toBe("See [the lesson](http://a.b)");
  });

  it("shows the whole text once complete", () => {
    expect(safeCut("All $x$ done.", 100, true)).toBe("All $x$ done.");
  });
});

describe("typesetting", () => {
  it("escapes raw HTML and lets wide code scroll from the keyboard", () => {
    const html = renderMarkdown("<script>x</script>\n\n```\ncode\n```");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain('<pre tabindex="0">');
  });
  it("numbers a transcript and strikes crossed-out lines", () => {
    const html = renderTranscript("1. $2x = 8$\n2. ~~x = 3~~", "Solve $2x = 8$.");
    expect(html).toContain("<del>");
    expect(html).toContain('class="tutor-line-number" aria-hidden="true">2<');
    expect(parseTranscript("1. a\n2. b")).toEqual([
      { n: 1, text: "a" },
      { n: 2, text: "b" },
    ]);
  });
});

describe("what the tutor reads from a lesson", () => {
  const source = `## Recall

1. Is $91$ prime?

<details>
<summary>Answers</summary>

1. No.

</details>

## Exercises

### Core

1. Find five consecutive integers that are not prime.
2. Find two more perfect numbers.
   Use the table.

### Stretch problems

3. Are there more triplet primes?

<div data-viz="pascal"></div>

## Solutions

<details>
<summary>Hints</summary>

**1.** Start from a factorial.

**3.** One of them is divisible by $3$.

</details>

<details>
<summary>Worked solutions</summary>

1. $24, 25, 26, 27, 28$.

2. $496$ and $8128$.

3. No.

</details>

## Bridge

Next.`;

  it("finds each question with its hint and worked solution", () => {
    const { questions } = parseLessonSource(source);
    expect(questions.map((q) => q.number)).toEqual([1, 2, 3]);
    expect(questions[1].prompt).toBe("Find two more perfect numbers.\nUse the table.");
    expect(questions[0].hint).toBe("Start from a factorial.");
    expect(questions[1].hint).toBeNull();
    expect(questions[2].solution).toBe("No.");
  });

  it("marks the questions in place and takes every answer out", () => {
    const { markdown } = parseLessonSource(source);
    expect(markdown).toContain('<question number="2" of="3">');
    expect(markdown).not.toContain("496");
    expect(markdown).not.toContain("No.");
    expect(markdown).not.toContain("factorial");
    expect(markdown).toContain("[An interactive visualisation, pascal, sits here.]");
    expect(markdown).toContain("## Bridge");
  });

  it("finds a question from its exercise or its worked solution, and only the solution counts as solved", () => {
    const lesson = { ...parseLessonSource(source), lessonId: "C1.1/L1.1.1.1", course: "C1.1", id: "L1.1.1.1", title: "T", ideas: [] };
    expect(findQuestion(lesson, "ex-2")?.number).toBe(2);
    expect(findQuestion(lesson, "sol-2")?.number).toBe(2);
    expect(findQuestion(lesson, "sol-9")).toBeNull();
    expect(isSolutionId("sol-2")).toBe(true);
    expect(isSolutionId("ex-2")).toBe(false);
    expect(isSolutionId(null)).toBe(false);
  });
});
