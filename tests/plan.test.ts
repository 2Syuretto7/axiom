import { describe, expect, it } from "vitest";
import { loadCatalogue } from "../lib/plan/catalogue";
import { CYCLE_WEEKS, dayNumber, mondayOf, planDay, RETAKE_DAYS, weekday, type Records } from "../lib/plan/schedule";

const cat = loadCatalogue();
const DAY = 86_400_000;
// Monday 4 January 2027, 9 a.m. in India.
const MONDAY = new Date("2027-01-04T03:30:00Z");
const at = (days: number) => new Date(MONDAY.getTime() + days * DAY);

function fresh(): Records {
  return {
    finished: new Map(),
    quizzes: new Map(),
    exams: new Map(),
    reviewDue: 0,
    lastReviewAt: null,
    marks: new Set(),
    start: mondayOf(dayNumber(MONDAY)),
  };
}

describe("days", () => {
  it("knows the weekday in India", () => {
    expect(weekday(dayNumber(MONDAY))).toBe(1);
    expect(weekday(dayNumber(new Date("2027-01-03T19:00:00Z")))).toBe(1); // 00:30 Monday in India
  });
});

describe("the planner", () => {
  it("starts at the first lesson of C0.1", () => {
    const today = planDay(cat, fresh(), MONDAY);
    expect(today.next?.href).toBe("/courses/C0.1/L0.1.1.1");
    expect(today.line).toContain("C0.1");
  });

  it("puts due review first", () => {
    const today = planDay(cat, { ...fresh(), reviewDue: 4 }, MONDAY);
    expect(today.steps[0].kind).toBe("review");
    expect(today.next?.href).toBe("/review");
  });

  it("rests on Sunday", () => {
    const today = planDay(cat, fresh(), at(6));
    expect(today.rest).toBe(true);
    expect(today.next).toBeNull();
    expect(today.keepGoing?.kind).toBe("lesson");
  });

  it("is done for the day once a lesson is finished, and offers more", () => {
    const rec = fresh();
    rec.finished.set("L0.1.1.1", at(0));
    const today = planDay(cat, rec, at(0));
    expect(today.next).toBeNull();
    expect(today.line).toMatch(/^Done for today/);
    expect(today.keepGoing?.href).toBe("/courses/C0.1/L0.1.1.2");
  });

  it("asks for a unit's quiz, and waits two days after a failure", () => {
    const rec = fresh();
    const unit = cat.units.get("U1.1.1")!;
    for (const u of cat.unitOrder) {
      const x = cat.units.get(u)!;
      if (!x.course.startsWith("C0")) continue;
      x.lessons.forEach((l) => rec.finished.set(l, at(-30)));
      if (x.quiz) rec.quizzes.set(u, { passed: true, lastAt: at(-30) });
    }
    unit.lessons.forEach((l) => rec.finished.set(l, at(-1)));
    const quizOn = (d: number) => planDay(cat, rec, at(d)).steps.find((s) => s.kind === "quiz" && s.ref === "U1.1.1");
    // The quiz falls on the first day C1.1 has the slot.
    const first = [0, 1, 2, 3, 4, 5].find((d) => quizOn(d));
    expect(first).toBeDefined();
    const sat = first!;
    rec.quizzes.set("U1.1.1", { passed: false, lastAt: at(sat) });
    expect(planDay(cat, rec, at(sat)).next).toBeNull();
    for (let d = sat + 1; d < sat + RETAKE_DAYS; d++) expect(quizOn(d)).toBeUndefined();
    const retake = [0, 1, 2, 3, 4, 5, 6].map((k) => sat + RETAKE_DAYS + k).find((d) => quizOn(d));
    expect(retake).toBeDefined();
    expect(quizOn(retake!)?.label).toContain("retake");
  });

  it("has no new lessons in the eighth week", () => {
    const today = planDay(cat, fresh(), at((CYCLE_WEEKS - 1) * 7));
    expect(today.consolidation).toBe(true);
    expect(today.steps.some((s) => s.kind === "lesson")).toBe(false);
    expect(today.keepGoing).toBeNull();
  });
});

describe("a whole journey", () => {
  // Every study day, do the day's work: finish the lesson, pass the quiz, sit the exam.
  const rec = fresh();
  const order: string[] = [];
  const courseByDay: string[] = [];
  let days = 0;
  for (; days < 4000 && rec.finished.size < cat.lessons.size; days++) {
    const now = at(days);
    const today = planDay(cat, rec, now);
    for (const s of today.steps) {
      if (s.done) continue;
      if (s.kind === "lesson") {
        rec.finished.set(s.ref!, now);
        order.push(s.ref!);
        courseByDay.push(s.course!);
      } else if (s.kind === "quiz") rec.quizzes.set(s.ref!, { passed: true, lastAt: now });
      else if (s.kind === "exam") rec.exams.set(s.course!, { passed: true, lastAt: now, open: false });
      else if (s.kind === "problems") rec.marks.add(`${today.day}/problems/${s.ref}`);
    }
  }

  it("finishes every written lesson without stalling", () => {
    expect(rec.finished.size).toBe(cat.lessons.size);
  });

  it("never opens a lesson before what it needs", () => {
    const seen = new Set<string>();
    for (const id of order) {
      const lesson = cat.lessons.get(id)!;
      for (const n of lesson.needs) if (cat.planned.has(n)) expect(seen.has(n), `${id} needs ${n}`).toBe(true);
      seen.add(id);
    }
  });

  it("runs two courses side by side", () => {
    let switches = 0;
    for (let i = 1; i < courseByDay.length; i++) if (courseByDay[i] !== courseByDay[i - 1]) switches++;
    expect(switches).toBeGreaterThan(40);
  });

  it("varies the order of units where the needs allow", () => {
    const units = [...new Set(order.map((id) => cat.lessons.get(id)!.unit))].filter((u) => u.startsWith("U1.2."));
    const curriculum = cat.unitOrder.filter((u) => u.startsWith("U1.2.") && units.includes(u));
    expect(units).not.toEqual(curriculum);
  });
});
