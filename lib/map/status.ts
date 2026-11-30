/**
 * Where the learner stands with each concept, as the concept map shows it.
 * Pure: the same rules the Learn button uses, read for one concept.
 */
import { prerequisitesOf, type EngineGraph, type LessonState } from "@/lib/learn/engine";
import {
  isSolid,
  MASTERY,
  memoryNow,
  type ConceptProgress,
} from "@/lib/learn/mastery";

export type ConceptStatus = "mastered" | "review" | "learning" | "ready" | "locked" | "unwritten";

/** Every status in the order the key lists them, with the words that name it. */
export const STATUS_LABEL: Record<ConceptStatus, string> = {
  mastered: "Mastered",
  review: "Review due",
  learning: "Learning",
  ready: "Ready to learn",
  locked: "Needs earlier ideas",
  unwritten: "Not yet written",
};

export const STATUS_ORDER: ConceptStatus[] = [
  "mastered",
  "review",
  "learning",
  "ready",
  "locked",
  "unwritten",
];

export function conceptStatus(
  id: string,
  s: {
    graph: EngineGraph;
    progress: Map<string, ConceptProgress>;
    lessons: Map<string, LessonState>;
    now: Date;
  },
): ConceptStatus {
  const p = s.progress.get(id);
  if (p?.masteredAt) return memoryNow(p.memory, s.now) <= MASTERY.reviewAt ? "review" : "mastered";
  const lesson = s.graph.lessons.find((l) => l.teaches.includes(id));
  if (!lesson) return "unwritten";
  if (s.lessons.has(lesson.id) || (p && p.fluencyAttempts + p.reasoningAttempts > 0)) {
    return "learning";
  }
  const ready = prerequisitesOf(s.graph, lesson).every((pre) => isSolid(s.progress.get(pre), s.now));
  return ready ? "ready" : "locked";
}
