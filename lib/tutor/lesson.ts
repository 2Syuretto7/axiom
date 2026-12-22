// What the tutor reads from a lesson. Axiom's lessons are Markdown files; their practice
// questions are the numbered items under "## Exercises", and each one's authored hint and
// worked solution sit under "## Solutions", in a <details> block each. The tutor reads the
// lesson's text with every answer taken out; each question's own key stays with that question.

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { findCourse } from "@/lib/curriculum";
import { findLesson, lessonSequence, units } from "@/lib/units";

const root = path.join(process.cwd(), "content", "lessons");

export type LessonQuestion = { number: number; prompt: string; hint: string | null; solution: string | null };

export type TutorLesson = {
  lessonId: string;
  course: string;
  id: string;
  title: string;
  /** The lesson as the tutor reads it: no answers, questions marked in place. */
  markdown: string;
  questions: LessonQuestion[];
  ideas: string[];
};

const LESSON_LIMIT = 24_000;

/** "C1.1/L1.1.1.1" → its course and lesson id, if well formed. */
export function splitLessonId(lessonId: string): { course: string; id: string } | null {
  const m = /^([A-Z]\d+\.\d+)\/([A-Za-z0-9.\-]+)$/.exec(lessonId);
  return m ? { course: m[1], id: m[2] } : null;
}

type Item = { number: number; start: number; end: number; text: string };

/** Top-level numbered items ("3. …" at the start of a line) and their continuation lines. */
function numberedItems(lines: string[], from: number, to: number): Item[] {
  const items: Item[] = [];
  let current: Item | null = null;
  let blank = false;
  for (let i = from; i < to; i++) {
    const line = lines[i];
    const m = /^(\d+)\.\s+/.exec(line);
    if (m) {
      if (current) items.push(current);
      current = { number: Number(m[1]), start: i, end: i + 1, text: line.slice(m[0].length) };
      blank = false;
      continue;
    }
    if (!current) continue;
    if (/^\s*$/.test(line)) {
      blank = true;
      continue;
    }
    if (/^#|^<\/?details|^<summary/.test(line) || (blank && !/^\s/.test(line))) {
      items.push(current);
      current = null;
      continue;
    }
    current.text += `\n${blank ? "\n" : ""}${line.replace(/^ {1,4}/, "")}`;
    current.end = i + 1;
    blank = false;
  }
  if (current) items.push(current);
  return items;
}

function sectionRange(lines: string[], heading: RegExp): [number, number] | null {
  const start = lines.findIndex((l) => heading.test(l));
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^## /.test(lines[i])) {
      end = i;
      break;
    }
  }
  return [start, end];
}

function detailsBlocks(lines: string[], from: number, to: number) {
  const blocks: { summary: string; start: number; end: number }[] = [];
  for (let i = from; i < to; i++) {
    if (!/^<details/.test(lines[i].trim())) continue;
    let summary = "";
    let j = i + 1;
    for (; j < to; j++) {
      const s = /<summary>(.*?)<\/summary>/.exec(lines[j]);
      if (s) summary = s[1].trim();
      if (/^<\/details>/.test(lines[j].trim())) break;
    }
    blocks.push({ summary, start: i, end: j });
    i = j;
  }
  return blocks;
}

function parseHints(lines: string[], from: number, to: number): Map<number, string> {
  const hints = new Map<number, string>();
  let current: number | null = null;
  for (let i = from; i < to; i++) {
    const m = /^\*\*(\d+)\.\*\*\s*(.*)$/.exec(lines[i]);
    if (m) {
      current = Number(m[1]);
      hints.set(current, m[2]);
    } else if (current !== null && lines[i].trim() && !/^<\/?(details|summary)/.test(lines[i].trim())) {
      hints.set(current, `${hints.get(current)}\n\n${lines[i]}`);
    }
  }
  return hints;
}

export function parseLessonSource(source: string): { markdown: string; questions: LessonQuestion[] } {
  const lines = source.split("\n");
  const exercises = sectionRange(lines, /^## Exercises\b/);
  const solutions = sectionRange(lines, /^## Solutions\b/);

  const hints = new Map<number, string>();
  const worked = new Map<number, string>();
  if (solutions) {
    for (const block of detailsBlocks(lines, solutions[0], solutions[1])) {
      if (/hint/i.test(block.summary)) {
        for (const [n, h] of parseHints(lines, block.start, block.end)) hints.set(n, h.trim());
      } else {
        for (const item of numberedItems(lines, block.start + 1, block.end)) worked.set(item.number, item.text.trim());
      }
    }
  }

  const items = exercises ? numberedItems(lines, exercises[0] + 1, exercises[1]) : [];
  const questions = items.map((item) => ({
    number: item.number,
    prompt: item.text.trim(),
    hint: hints.get(item.number) ?? null,
    solution: worked.get(item.number) ?? null,
  }));

  // The tutor's copy: the questions marked in place, then every answer taken out.
  const out = [...lines];
  for (const item of [...items].reverse()) {
    out.splice(item.end, 0, "</question>");
    out.splice(item.start, 0, `<question number="${item.number}" of="${items.length}">`);
  }
  let markdown = out.join("\n");
  markdown = markdown.replace(/\n## Solutions\b[\s\S]*?(?=\n## |$)/, "\n");
  markdown = markdown.replace(/<details>[\s\S]*?<\/details>/g, "");
  markdown = markdown.replace(/<div data-viz="([a-z0-9-]+)"[^>]*><\/div>/g, "[An interactive visualisation, $1, sits here.]");
  markdown = markdown.replace(/\n{3,}/g, "\n\n").trim();
  if (markdown.length > LESSON_LIMIT) markdown = `${markdown.slice(0, LESSON_LIMIT)}\n[…]`;
  return { markdown, questions };
}

function lessonTitle(id: string): string | null {
  for (const code of Object.keys(units)) {
    const found = findLesson(code, id);
    if (found) return found.lesson.title;
  }
  return null;
}

const cache = new Map<string, TutorLesson | null>();

export function loadTutorLesson(lessonId: string): TutorLesson | null {
  if (cache.has(lessonId)) return cache.get(lessonId)!;
  const parts = splitLessonId(lessonId);
  let result: TutorLesson | null = null;
  if (parts && findCourse(parts.course)) {
    const file = path.join(root, parts.course, `${parts.id}.md`);
    const place = findLesson(parts.course, parts.id);
    if (place && fs.existsSync(file)) {
      const { data, content } = matter(fs.readFileSync(file, "utf8"));
      const parsed = parseLessonSource(content);
      // Ideas met: the lessons of this course up to this one, and what this lesson builds on.
      const sequence = lessonSequence(parts.course);
      const upTo = sequence.slice(0, sequence.findIndex((l) => l.id === parts.id) + 1).map((l) => l.title);
      const needs = ((data.needs as string[] | undefined) ?? []).map(lessonTitle).filter((t): t is string => !!t);
      const ideas = [...new Set([...needs, ...upTo])].slice(-80);
      result = { lessonId, ...parts, title: place.lesson.title, ...parsed, ideas };
    }
  }
  cache.set(lessonId, result);
  return result;
}

export function findQuestion(lesson: TutorLesson, questionId: string): LessonQuestion | null {
  const m = /^(?:ex|sol)-(\d+)$/.exec(questionId);
  if (!m) return null;
  return lesson.questions.find((q) => q.number === Number(m[1])) ?? null;
}

/**
 * A lesson question asked about from its worked solution ("sol-4") rather than from the
 * exercise ("ex-4"). The learner is reading the solution, so the question counts as solved and
 * the tutor discusses the solution freely. From the exercise, it stays unsolved: hints only.
 */
export const isSolutionId = (questionId: string | null) => questionId !== null && /^sol-\d+$/.test(questionId);

/** A question the learner brings themselves (from a photo or a message) has an id like this. */
export const isOwnQuestionId = (questionId: string) => /^own-[a-z0-9]{6,32}$/.test(questionId);

/** A slow review problem, worked with the tutor beside the lesson it was modelled on. */
export const isReviewQuestionId = (questionId: string) => /^rv-[0-9a-f]{32}$/.test(questionId);
