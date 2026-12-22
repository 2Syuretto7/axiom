import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";
import { allCourses, findCourse } from "../lib/curriculum";
import { loadLesson, writtenLessons, type LessonMeta } from "../lib/lessons";
import { findLesson, lessonSequence } from "../lib/units";

// No lesson stands alone: what it builds on comes earlier, what builds on it is recorded, and
// every lesson or course it names in its text exists.

const lessons = new Map<string, { course: string; meta: LessonMeta; body: string }>();
const position = new Map<string, number>();
for (const course of allCourses) {
  for (const l of lessonSequence(course.code)) position.set(l.id, position.size);
  for (const id of writtenLessons(course.code)) {
    const { data, content } = matter(fs.readFileSync(path.join("content", "lessons", course.code, `${id}.md`), "utf8"));
    lessons.set(id, { course: course.code, meta: data as LessonMeta, body: content });
  }
}
const cited = (text: string) => new Set(text.match(/\bL\d+\.\d+\.\d+\.\d+\b/g) ?? []);

function builtOn(id: string): Set<string> {
  const seen = new Set<string>();
  const queue = [...lessons.get(id)!.meta.needs];
  while (queue.length) {
    const next = queue.pop()!;
    if (seen.has(next)) continue;
    seen.add(next);
    queue.push(...(lessons.get(next)?.meta.needs ?? []));
  }
  return seen;
}

describe("connections between lessons", () => {
  it("shows the same title on the lesson and in its course", () => {
    const differ = [...lessons].filter(([id, l]) => findLesson(l.course, id)?.lesson.title !== l.meta.title);
    expect(differ.map(([id]) => id)).toEqual([]);
  });

  it("builds every lesson but the first on earlier ones", () => {
    const wrong: string[] = [];
    for (const [id, l] of lessons) {
      if (!l.meta.needs.length && id !== "L0.1.1.1") wrong.push(`${id} builds on nothing`);
      for (const n of l.meta.needs) {
        if (!lessons.has(n)) wrong.push(`${id} needs ${n}, which is not written`);
        else if (position.get(n)! >= position.get(id)!) wrong.push(`${id} needs ${n}, which comes later`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it("records each connection at both ends", () => {
    const wrong: string[] = [];
    for (const [id, l] of lessons) {
      for (const n of l.meta.needs) if (!lessons.get(n)?.meta.usedBy.includes(id)) wrong.push(`${n} is used by ${id}`);
      for (const u of l.meta.usedBy) if (!lessons.get(u)?.meta.needs.includes(id)) wrong.push(`${u} does not need ${id}`);
    }
    expect(wrong).toEqual([]);
  });

  it("names only lessons and courses that exist", () => {
    const wrong: string[] = [];
    for (const [id, l] of lessons) {
      for (const n of cited(l.body)) if (!findLesson(`C${n.slice(1).split(".").slice(0, 2).join(".")}`, n)) wrong.push(`${id} names ${n}`);
      const codes = [l.body, ...l.meta.meets].join("\n").match(/\bC\d\.\d+\b/g) ?? [];
      for (const c of new Set(codes)) if (!findCourse(c)) wrong.push(`${id} names ${c}`);
    }
    expect(wrong).toEqual([]);
  });

  it("recalls only lessons that the lesson builds on", () => {
    // Pointers ahead, and facts stated in full because their course may be taken alongside.
    const asides = new Set([
      "L0.3.1.1 L0.2.3.1",
      "L0.3.1.1 L0.2.3.4",
      "L0.3.1.4 L0.2.3.1",
      "L1.1.1.1 L0.4.4.2",
      "L1.1.2.1 L1.1.2.2",
      "L1.3.12.1 L1.3.12.3",
      "L2.1.2.3 L1.5.6.3",
    ]);
    const wrong: string[] = [];
    for (const [id, l] of lessons) {
      const recall = l.body.match(/^## Recall\n([\s\S]*?)(?=^## )/m)?.[1] ?? "";
      const on = builtOn(id);
      for (const n of cited(recall)) if (!on.has(n) && !asides.has(`${id} ${n}`)) wrong.push(`${id} recalls ${n}`);
    }
    expect(wrong).toEqual([]);
  });

  it("ends every lesson with where it leads", () => {
    expect([...lessons].filter(([, l]) => !/^## Bridge$/m.test(l.body)).map(([id]) => id)).toEqual([]);
  });
});

describe("references in the text", () => {
  it("links a lesson's number to the lesson, and leaves its own alone", async () => {
    const lesson = await loadLesson("C1.5", "L1.5.2.6");
    const html = lesson!.parts.map((p) => (p.kind === "html" ? p.html : "")).join("");
    expect(html).toContain('<a href="/courses/C1.2/L1.2.5.3" title="The fundamental theorem of calculus" class="reference">L1.2.5.3</a>');
    expect(html).not.toContain('href="/courses/C1.5/L1.5.2.6"');
  });
});
