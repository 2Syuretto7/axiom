/**
 * The app's view of the content: the graph and lessons, read once per server
 * process, and each lesson's body compiled on demand. The page that calls
 * renderLesson caches the result, so compilation happens at build time.
 */
import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadContent, splitFrontMatter, type Content, type LessonInfo } from "./load";
import { compileLesson } from "./mdx";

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

export function batchTitle(id: string): string {
  return getContent().batches.find((b) => b.id === id)?.title ?? id;
}

export function readLessonBody(lesson: LessonInfo): string {
  // Scoped to the content folder so the file tracer includes only that folder.
  const within = lesson.file.replace(/^content\//, "");
  return splitFrontMatter(readFileSync(join(process.cwd(), "content", within), "utf8")).body;
}

export async function compileLessonById(id: string) {
  const lesson = findLesson(id);
  if (!lesson) return null;
  return compileLesson(readLessonBody(lesson));
}
