import { describe, expect, it } from "vitest";
import {
  BATCHES,
  BATCH_CONCEPTS,
  COURSES,
  conceptCount,
  course,
  MATHEMATICS,
  nextBatch,
  PHILOSOPHY,
  planBatches,
  STAGES,
  UNITS,
  unit,
  unitReady,
  WRITTEN,
} from "@/lib/content/curriculum";
import { loadContent } from "@/lib/content/load";

/*
 * Axiom's whole plan in code (lib/content/curriculum.ts), held to the build
 * plan's shape and to what has been written: every unit taught once, never
 * before what it requires, and the written batches matching their graph and
 * lessons.
 */

const content = loadContent();

describe("the syllabus", () => {
  it("has the plan's 38 mathematics and 29 philosophy courses, each coded by subject and stage", () => {
    expect(MATHEMATICS).toHaveLength(38);
    expect(PHILOSOPHY).toHaveLength(29);
    expect(new Set(COURSES.map((c) => c.code)).size).toBe(COURSES.length);
    for (const c of COURSES) {
      expect(c.code, c.code).toMatch(
        new RegExp(`^${c.subject === "mathematics" ? "M" : "P"}${c.stage}\\.\\d+$`),
      );
      expect(c.units.length, c.code).toBeGreaterThan(0);
      expect(c.capstone.length, c.code).toBeGreaterThan(10);
    }
  });

  it("has about as many concepts as the plan says: about 770 in mathematics and 460 in philosophy", () => {
    const total = (subject: string) =>
      UNITS.filter((u) => u.course.subject === subject).reduce((n, u) => n + u.concepts, 0);
    expect(Math.abs(total("mathematics") - 770)).toBeLessThan(40);
    expect(Math.abs(total("philosophy") - 460)).toBeLessThan(25);
  });

  it("requires only real courses and units, never from a later stage", () => {
    for (const c of COURSES) {
      for (const r of c.requires) {
        if ("anyOf" in r) {
          expect(c.stage, c.code).toBe(3);
          continue;
        }
        const needed = course(r.course);
        expect(needed.stage, `${c.code} requires ${r.course}`).toBeLessThanOrEqual(c.stage);
        expect(needed.code).not.toBe(c.code);
        if (r.units) {
          const [from, to] = r.units;
          expect(from).toBeGreaterThanOrEqual(1);
          expect(to, `${c.code} requires ${r.course} units ${from} to ${to}`).toBeLessThanOrEqual(
            needed.units.length,
          );
        }
      }
    }
  });

  it("counts concepts by commas, or by semicolons where a concept has commas of its own", () => {
    expect(conceptCount("counting and the natural numbers, addition, even and odd")).toBe(3);
    expect(conceptCount("statements; not, and, or; definitions")).toBe(3);
    expect(conceptCount("perception (direct realism, indirect realism, idealism), memory")).toBe(2);
  });
});

describe("the batches", () => {
  it("teach every unit of the plan exactly once", () => {
    const taught = BATCHES.flatMap((b) => b.units);
    expect(new Set(taught).size).toBe(taught.length);
    expect([...taught].sort()).toEqual(UNITS.map((u) => u.id).sort());
  });

  it("never teach a unit before what it requires, or before the unit before it", () => {
    const placed = new Set<string>();
    for (const b of BATCHES) {
      for (const id of b.units) {
        expect(unitReady(unit(id), placed), `${b.title}: ${id}`).toBe(true);
        placed.add(id);
      }
    }
  });

  it("go stage by stage, numbered in order, each about a dozen concepts", () => {
    BATCHES.forEach((b, i) => expect(b.number).toBe(i + 1));
    const stages = BATCHES.map((b) => b.stage);
    expect([...stages].sort()).toEqual(stages);
    for (const b of BATCHES) {
      for (const id of b.units) expect(unit(id).course.stage, `${b.title}: ${id}`).toBe(b.stage);
    }
    for (const stage of STAGES) {
      const mine = BATCHES.filter((b) => b.stage === stage.number);
      expect(mine.length, stage.title).toBeGreaterThan(0);
      // Only a stage's last batch may fall short: it takes what is left.
      for (const b of mine.slice(0, -1)) {
        const size = b.units.reduce((n, id) => n + unit(id).concepts, 0);
        expect(size, b.title).toBeGreaterThanOrEqual(BATCH_CONCEPTS);
      }
    }
    expect(new Set(BATCHES.map((b) => b.id)).size).toBe(BATCHES.length);
  });

  it("start with the batches written so far, which the plan's own rule would have made", () => {
    expect(BATCHES.slice(0, WRITTEN.length).map((b) => [b.id, b.status, b.units])).toEqual(
      WRITTEN.map((w) => [w.id, "written", w.units]),
    );
    expect(BATCHES.slice(WRITTEN.length).every((b) => b.status === "planned")).toBe(true);
    const byRule = planBatches([]);
    expect(byRule.slice(0, WRITTEN.length).map((b) => b.units)).toEqual(
      WRITTEN.map((w) => w.units),
    );
    expect(byRule.map((b) => b.title)).toEqual(BATCHES.map((b) => b.title));
  });

  it("name the next batch to write: Foundations 7, units 1 and 2 of M0.2 beside unit 1 of P0.2", () => {
    expect(nextBatch()).toMatchObject({
      title: "Foundations 7",
      units: ["M0.2.1", "P0.2.1", "M0.2.2"],
    });
  });
});

describe("the written batches", () => {
  it("are the content's batches, in order", () => {
    expect(WRITTEN.map((w) => w.id)).toEqual(content.batches.map((b) => b.id));
    BATCHES.slice(0, WRITTEN.length).forEach((b, i) => {
      expect(b.title).toBe(content.batches[i].title);
    });
  });

  it("are linked to their lessons, in teaching order", () => {
    for (const w of WRITTEN) {
      const lessons = content.lessons
        .filter((l) => l.batch === w.id)
        .sort((a, b) => a.order - b.order)
        .map((l) => l.id);
      expect(w.lessons, w.id).toEqual(lessons);
    }
  });

  it("place every concept written so far in a course of the syllabus", () => {
    for (const concept of content.concepts.values()) {
      expect(() => course(concept.course), concept.id).not.toThrow();
    }
  });
});
