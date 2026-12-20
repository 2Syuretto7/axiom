import { describe, expect, it } from "vitest";
import { loadCatalogue } from "../lib/plan/catalogue";
import { allCourses, findCourse } from "../lib/curriculum";
import {
  CYCLE_WEEKS,
  dayNumber,
  MAX_COURSES,
  MIN_COURSES,
  mondayOf,
  planDay,
  RETAKE_DAYS,
  weekday,
  type Records,
} from "../lib/plan/schedule";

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

  it("has no rest days: every day of the week offers a session", () => {
    for (let d = 0; d < 7; d++) {
      const today = planDay(cat, fresh(), at(d));
      expect(today.next).not.toBeNull();
      expect(today.line).not.toMatch(/rest/i);
      expect(today.tomorrow).not.toBe("rest");
    }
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
    // Each day, do any lesson the plan offers from other courses, and note whether the quiz is due.
    const quizOn = (d: number) => {
      const today = planDay(cat, rec, at(d));
      for (const s of today.steps) if (s.kind === "lesson" && !s.done) rec.finished.set(s.ref!, at(d));
      return today.steps.find((s) => s.kind === "quiz" && s.ref === "U1.1.1");
    };
    // The quiz falls on the first day C1.1 has its turn.
    const first = [0, 1, 2, 3, 4, 5].find((d) => quizOn(d));
    expect(first).toBeDefined();
    const sat = first!;
    rec.quizzes.set("U1.1.1", { passed: false, lastAt: at(sat) });
    expect(planDay(cat, rec, at(sat)).next).toBeNull();
    for (let d = sat + 1; d < sat + RETAKE_DAYS; d++) expect(quizOn(d)).toBeUndefined();
    const retake = [0, 1, 2, 3, 4, 5, 6].map((k) => sat + RETAKE_DAYS + k).find((d) => quizOn(d));
    expect(retake).toBeDefined();
    expect(planDay(cat, rec, at(retake!)).steps.find((s) => s.ref === "U1.1.1")?.label).toContain("retake");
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
  const underWay: string[][] = [];
  const openAtLesson: number[] = [];
  let days = 0;
  for (; days < 4000 && rec.finished.size < cat.lessons.size; days++) {
    const now = at(days);
    const today = planDay(cat, rec, now);
    underWay.push(today.courses);
    for (const s of today.steps) {
      if (s.done) continue;
      if (s.kind === "lesson") {
        rec.finished.set(s.ref!, now);
        order.push(s.ref!);
        courseByDay.push(s.course!);
        openAtLesson.push(today.turns.length);
      } else if (s.kind === "quiz") {
        rec.quizzes.set(s.ref!, { passed: true, lastAt: now });
        // A quiz is its course's turn for the day, as a lesson is.
        courseByDay.push(s.course!);
        openAtLesson.push(today.turns.length);
      }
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

  it("never has more than six courses under way", () => {
    expect(Math.max(...underWay.map((c) => c.length))).toBeLessThanOrEqual(MAX_COURSES);
  });

  it("runs at least four courses at once when the written lessons allow it", () => {
    expect(Math.max(...underWay.map((c) => c.length))).toBeGreaterThanOrEqual(MIN_COURSES);
  });

  it("opens new courses before the ones they draw on are finished", () => {
    // C0.2 and C0.3 both build on C0.1 and on each other only in places, so they run side by side.
    const together = underWay.some((c) => c.includes("C0.2") && c.includes("C0.3") && c.includes("C1.1"));
    expect(together).toBe(true);
  });

  it("interleaves the courses under way", () => {
    // Over any seven turns in a row (lessons and unit quizzes) taken while three or more courses had
    // work ready, at least three different courses appear. (Seven, not five: a course with a long
    // chain ahead may come round up to twice as often.)
    let checked = 0;
    for (let i = 0; i + 7 <= courseByDay.length; i++) {
      if (openAtLesson.slice(i, i + 7).some((n) => n < 3)) continue;
      checked++;
      expect(new Set(courseByDay.slice(i, i + 7)).size, `lessons ${i} to ${i + 6}`).toBeGreaterThanOrEqual(3);
    }
    expect(checked).toBeGreaterThan(100);
  });

  it("varies the order of units where the needs allow", () => {
    const units = [...new Set(order.map((id) => cat.lessons.get(id)!.unit))].filter((u) => u.startsWith("U1.2."));
    const curriculum = cat.unitOrder.filter((u) => u.startsWith("U1.2.") && units.includes(u));
    expect(units).not.toEqual(curriculum);
  });
});

describe("the course graph", () => {
  // Every course a lesson draws on must be among its course's needs, directly or through another
  // need, so the Map and course pages tell the truth about what each course builds on.
  const reach = (code: string, seen = new Set<string>()): Set<string> => {
    for (const n of findCourse(code)?.needs ?? []) if (!seen.has(n)) reach(n, seen.add(n));
    return seen;
  };
  it("lists every course a lesson draws on", () => {
    for (const course of allCourses) {
      const needs = reach(course.code);
      for (const l of cat.lessons.values()) {
        if (l.course !== course.code) continue;
        for (const n of l.needs) {
          const other = cat.lessons.get(n)?.course;
          if (other && other !== course.code) expect(needs.has(other), `${l.id} needs ${n}`).toBe(true);
        }
      }
    }
  });
});
