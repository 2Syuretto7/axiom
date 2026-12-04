/**
 * Where the learner stands with each concept, as the map shows it.
 * Pure: the same rules the Learn button uses, read for one concept.
 */
import { prerequisitesOf, type EngineGraph, type LessonState } from "@/lib/learn/engine";
import { isSolid, type ConceptProgress } from "@/lib/learn/mastery";
import type { IdeaStanding } from "@/lib/learn/standing";

export type ConceptStatus =
  "mastered" | "practised" | "review" | "learning" | "ready" | "locked" | "unwritten";

/** Every status in the order the key lists them, with the words that name it. */
export const STATUS_LABEL: Record<ConceptStatus, string> = {
  mastered: "Mastered",
  practised: "Practised",
  review: "Review due",
  learning: "Learning",
  ready: "Ready to learn",
  locked: "Needs earlier ideas",
  unwritten: "Not yet written",
};

export const STATUS_ORDER: ConceptStatus[] = [
  "mastered",
  "practised",
  "review",
  "learning",
  "ready",
  "locked",
  "unwritten",
];

/**
 * An idea past Practice is Mastered once it has climbed the ladder
 * (lib/learn/ladder.ts), and Practised until then; either asks for a review
 * while a recall is wanted, its window open or its memory due.
 */
export function conceptStatus(
  id: string,
  s: {
    graph: EngineGraph;
    progress: Map<string, ConceptProgress>;
    lessons: Map<string, LessonState>;
    now: Date;
    /** Where each idea stands on the ladder (lib/learn/standing.ts). */
    ideas: Map<string, Pick<IdeaStanding, "mastered" | "reviewDue">>;
  },
): ConceptStatus {
  const p = s.progress.get(id);
  if (p?.practisedAt) {
    const idea = s.ideas.get(id);
    if (idea?.reviewDue) return "review";
    return idea?.mastered ? "mastered" : "practised";
  }
  const lesson = s.graph.lessons.find((l) => l.teaches.includes(id));
  if (!lesson) return "unwritten";
  if (s.lessons.has(lesson.id) || (p && p.fluencyAttempts + p.reasoningAttempts > 0)) {
    return "learning";
  }
  const ready = prerequisitesOf(s.graph, lesson).every((pre) =>
    isSolid(s.progress.get(pre), s.now),
  );
  return ready ? "ready" : "locked";
}
