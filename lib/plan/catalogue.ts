import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { loadExam, loadQuiz } from "@/lib/assess/load";
import { findCourse } from "@/lib/curriculum";
import { units } from "@/lib/units";

// What the study planner plans with: every written lesson, with the earlier lessons it needs (from
// its front matter), its estimated minutes, and whether it has stretch problems; and every unit,
// with whether it has a quiz. Read from the content files once and kept.

export type PlanLesson = {
  id: string;
  course: string;
  unit: string;
  /** Position in its unit, from 0. */
  index: number;
  title: string;
  /** Earlier lessons it uses, by id, as its front matter lists them. */
  needs: string[];
  minutes: number;
  /** Has a "Stretch problems" or "Challenge" set among its exercises. */
  stretch: boolean;
};

export type PlanUnit = {
  course: string;
  id: string;
  title: string;
  /** Every planned lesson, written or not, in order. */
  lessons: string[];
  quiz: boolean;
};

export type Catalogue = {
  lessons: Map<string, PlanLesson>;
  units: Map<string, PlanUnit>;
  /** Units in curriculum order. */
  unitOrder: string[];
  /** Every lesson planned in units.ts, written or not, mapped to its unit. */
  planned: Map<string, string>;
  exams: Set<string>;
  courseTitles: Map<string, string>;
};

const root = path.join(process.cwd(), "content", "lessons");
const STRETCH = /^### (Stretch problems|Challenge)\s*$/m;

let cached: Catalogue | null = null;

/**
 * For each other course that a course's written lessons draw on, the first unit (from 1) that
 * does: unit 1 means the course needs it from the start; a later unit means it can start before.
 */
export function firstUses(cat: Catalogue, course: string): Map<string, number> {
  const unitIds = cat.unitOrder.filter((u) => cat.units.get(u)!.course === course);
  const uses = new Map<string, number>();
  for (const l of cat.lessons.values()) {
    if (l.course !== course) continue;
    const at = unitIds.indexOf(l.unit) + 1;
    for (const n of l.needs) {
      const other = cat.lessons.get(n)?.course ?? cat.units.get(cat.planned.get(n) ?? "")?.course;
      if (!other || other === course) continue;
      uses.set(other, Math.min(uses.get(other) ?? Infinity, at));
    }
  }
  return uses;
}

export function loadCatalogue(): Catalogue {
  if (cached && process.env.NODE_ENV === "production") return cached;
  const lessons = new Map<string, PlanLesson>();
  const unitMap = new Map<string, PlanUnit>();
  const unitOrder: string[] = [];
  const planned = new Map<string, string>();
  const exams = new Set<string>();
  const courseTitles = new Map<string, string>();
  for (const [course, courseUnits] of Object.entries(units)) {
    courseTitles.set(course, findCourse(course)?.title ?? course);
    if (loadExam(course)) exams.add(course);
    for (const unit of courseUnits) {
      unitMap.set(unit.id, {
        course,
        id: unit.id,
        title: unit.title,
        lessons: unit.lessons.map((l) => l.id),
        quiz: !!loadQuiz(course, unit.id),
      });
      unitOrder.push(unit.id);
      unit.lessons.forEach((l, index) => {
        planned.set(l.id, unit.id);
        const file = path.join(root, course, `${l.id}.md`);
        if (!fs.existsSync(file)) return;
        const { data, content } = matter(fs.readFileSync(file, "utf8"));
        const needs = Array.isArray(data.needs) ? data.needs.map(String) : [];
        lessons.set(l.id, {
          id: l.id,
          course,
          unit: unit.id,
          index,
          title: l.title,
          needs: needs.filter((n: string) => /^L\d/.test(n) && n !== l.id),
          minutes: Number(data.minutes) > 0 ? Number(data.minutes) : 60,
          stretch: STRETCH.test(content),
        });
      });
    }
  }
  cached = { lessons, units: unitMap, unitOrder, planned, exams, courseTitles };
  return cached;
}
