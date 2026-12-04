/**
 * The app's view of the content: the graph and lessons, read once per server
 * process, and each lesson's body compiled on demand. The page that calls
 * renderLesson caches the result, so compilation happens at build time.
 */
import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadContent, splitFrontMatter, type Content, type LessonInfo } from "./load";
import type { MDXContent } from "mdx/types";
import { rootOf, withFreshInPlace, type Role } from "@/lib/learn/settle";
import { compileLesson } from "./mdx";
import { splitLesson } from "./sections";

let content: Content | undefined;

export function getContent(): Content {
  content ??= loadContent();
  return content;
}

/** Every lesson, in teaching order: by batch, then by position in the batch. */
export function lessonSequence(): LessonInfo[] {
  const { batches, lessons } = getContent();
  const batchOrder = new Map(batches.map((b) => [b.id, b.order]));
  return [...lessons].sort(
    (a, b) => (batchOrder.get(a.batch) ?? 0) - (batchOrder.get(b.batch) ?? 0) || a.order - b.order,
  );
}

export function findLesson(id: string): LessonInfo | undefined {
  return getContent().lessons.find((l) => l.id === id);
}

let afterByItem: Map<string, string> | undefined;

/** The section heading a practice item follows in its lesson, if it names one. */
export function itemAfter(itemId: string): string | null {
  afterByItem ??= new Map(getContent().items.flatMap((i) => (i.after ? [[i.id, i.after]] : [])));
  return afterByItem.get(itemId) ?? null;
}

/**
 * Where a question sits in its lesson: the index of the section it follows,
 * or the number of sections (after them all) when it names none of the
 * lesson's teaching sections.
 */
export function sectionIndex(lesson: LessonInfo, itemId: string): number {
  const after = itemAfter(itemId);
  const i = after === null ? -1 : lesson.sections.indexOf(after);
  return i >= 0 && i < lesson.sections.length - 1 ? i : lesson.sections.length;
}

/** A lesson's questions in the order a reader meets them: by section, then as served. */
export function inReadingOrder<T extends { templateId: string; position: number }>(
  lesson: LessonInfo,
  items: T[],
): T[] {
  return [...items].sort(
    (a, b) =>
      sectionIndex(lesson, a.templateId) - sectionIndex(lesson, b.templateId) ||
      a.position - b.position,
  );
}

/**
 * A lesson's practice set as the reader meets it: the spaced review questions
 * on earlier ideas first, as served, then the lesson's own questions in
 * reading order, each fresh question served in place of a shown solution
 * straight after the one it replaces, in that one's section.
 */
export function inLessonOrder<
  T extends {
    instanceId: string;
    templateId: string;
    position: number;
    role: Role;
    replaces: string | null;
  },
>(lesson: LessonInfo, items: T[]): { reviews: T[]; own: T[]; sectionOf: Map<string, number> } {
  const reviews = items.filter((i) => i.role === "recall");
  const own = items.filter((i) => i.role === "own");
  const firsts = own.filter((i) => !i.replaces || !own.some((o) => o.instanceId === i.replaces));
  const ordered = withFreshInPlace(inReadingOrder(lesson, firsts), own);
  const sectionOf = new Map(
    ordered.map((i) => [
      i.instanceId,
      sectionIndex(lesson, (rootOf(own, i.instanceId) ?? i).templateId),
    ]),
  );
  return {
    reviews: reviews.sort((a, b) => a.position - b.position),
    own: ordered,
    sectionOf,
  };
}

export function batchTitle(id: string): string {
  return getContent().batches.find((b) => b.id === id)?.title ?? id;
}

export function readLessonBody(lesson: LessonInfo): string {
  // Scoped to the content folder so the file tracer includes only that folder.
  const within = lesson.file.replace(/^content\//, "");
  return splitFrontMatter(readFileSync(join(process.cwd(), "content", within), "utf8")).body;
}

const compiledParts = new Map<string, Promise<MDXContent[]>>();

/**
 * The lesson compiled part by part, the opening and then each section, so
 * the page can set practice between them. Compiled once per lesson.
 */
export function compileLessonParts(id: string): Promise<MDXContent[]> | null {
  const lesson = findLesson(id);
  if (!lesson) return null;
  let parts = compiledParts.get(id);
  if (!parts) {
    parts = Promise.all(splitLesson(readLessonBody(lesson)).map((p) => compileLesson(p.source)));
    parts.catch(() => compiledParts.delete(id));
    compiledParts.set(id, parts);
  }
  return parts;
}
