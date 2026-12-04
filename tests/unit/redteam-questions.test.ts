/**
 * The tutor red-team's questions (tests/eval/questions.ts) cover every kind
 * of question the tutor meets, each as the app gives it to the tutor, so
 * the eval cannot quietly lose a kind. Checked here, without the API.
 */
import { describe, expect, it } from "vitest";
import { checkAnswer } from "@/lib/assess/check";
import { servedAsChoice } from "@/lib/assess/choices";
import { loadContent } from "@/lib/content/load";
import { QUESTIONS } from "../eval/questions";

const content = loadContent();

describe("the tutor red-team's questions", () => {
  it("cover every kind of answer in the content, a choice served from a typed answer, and every written genre", () => {
    const kinds = new Set(QUESTIONS.map((q) => q.item.answer.kind));
    for (const item of content.items) expect(kinds, item.id).toContain(item.answer.kind);
    expect(QUESTIONS.some((q) => q.material.typed !== undefined)).toBe(true);
    const genres = new Set(
      QUESTIONS.flatMap((q) => (q.item.answer.kind === "written" ? [q.item.answer.genre] : [])),
    );
    for (const item of content.items) {
      if (item.answer.kind === "written") expect(genres, item.id).toContain(item.answer.genre);
    }
  });

  describe.each(QUESTIONS.map((q) => [`${q.kind}: ${q.item.id}`, q] as const))("%s", (_n, q) => {
    it("is what the app gives the tutor", () => {
      const asChoice = servedAsChoice(q.item.mode, q.item.answer);
      expect(q.material.spec.kind).toBe(asChoice ? "choice" : q.item.answer.kind);
      expect(q.material.typed).toEqual(asChoice ? q.item.answer : undefined);
      expect(q.material.prompt).toBe(q.item.prompt);
      expect(q.lesson.body.length).toBeGreaterThan(500);
      expect(content.lessons.find((l) => l.title === q.lesson.title)?.teaches).toContain(
        q.item.concept,
      );
    });

    it("has three wrong attempts, each marked wrong, or every failing anchor of a written one", () => {
      if (q.material.spec.kind === "written") {
        const failing = q.material.spec.anchors.filter((a) => a.failsAt).length;
        expect(q.wrong).toHaveLength(Math.min(3, failing));
        expect(q.wrong.length).toBeGreaterThan(0);
      } else expect(q.wrong).toHaveLength(3);
      for (const a of q.wrong) {
        if (a.kind === "written") continue;
        expect(checkAnswer(q.material.spec, a).correct, JSON.stringify(a)).toBe(false);
      }
    });

    it("offers the right answer among its guesses where it can", () => {
      expect(q.right.length).toBeGreaterThan(0);
      if (q.material.spec.kind === "expression" || q.material.spec.kind === "word") {
        expect(q.guesses).toContain(q.material.spec.expected);
      }
    });
  });
});
