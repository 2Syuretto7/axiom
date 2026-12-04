/**
 * Spaced repetition, at the start of every lesson. Each time a lesson's
 * questions are set, exactly three review questions on earlier ideas open
 * them, no more and no fewer: there is no separate review page and no
 * warm-up. Pure, so it can be tested without a database.
 *
 * Which ideas: those whose memory has faded most come first (the FSRS curve
 * in ./mastery), then ideas taught but not yet mastered, weakest first. Never
 * the lesson's own ideas, which its own questions practise. With fewer than
 * three earlier ideas, the three questions go round them; before anything
 * has been learnt (the very first lesson) there is nothing to review.
 */
import type { ItemInfo } from "@/lib/content/load";
import { memoryNow, type ConceptProgress } from "./mastery";

export const REVIEWS_PER_LESSON = 3;

/** Earlier ideas in the order they are due for review. */
export function reviewOrder(
  progress: Map<string, ConceptProgress>,
  lessonConcepts: Iterable<string>,
  now: Date,
): string[] {
  const own = new Set(lessonConcepts);
  const earlier = [...progress.entries()].filter(
    ([id, p]) => !own.has(id) && (p.practisedAt || p.fluencyAttempts + p.reasoningAttempts > 0),
  );
  const mastered = earlier
    .filter(([, p]) => p.practisedAt)
    .sort(
      ([a, p], [b, q]) => memoryNow(p.memory, now) - memoryNow(q.memory, now) || a.localeCompare(b),
    );
  const learning = earlier
    .filter(([, p]) => !p.practisedAt)
    .sort(
      ([a, p], [b, q]) =>
        Math.min(p.fluencyTheta, p.reasoningTheta) - Math.min(q.fluencyTheta, q.reasoningTheta) ||
        a.localeCompare(b),
    );
  return [...mastered, ...learning].map(([id]) => id);
}

/**
 * The review questions: one from each of the most due ideas in turn, quick
 * recall before slow reasoning, the least served first, never the same
 * question twice. Exactly `n` whenever any earlier idea has a question.
 */
export function chooseReviewItems({
  order,
  itemsByConcept,
  served,
  random = Math.random,
  n = REVIEWS_PER_LESSON,
}: {
  order: string[];
  itemsByConcept: Map<string, ItemInfo[]>;
  /** How many times each item has been served to this learner. */
  served: Map<string, number>;
  random?: () => number;
  n?: number;
}): ItemInfo[] {
  const picked: ItemInfo[] = [];
  const used = new Set<string>();
  let found = true;
  while (picked.length < n && found) {
    found = false;
    for (const concept of order) {
      if (picked.length >= n) break;
      const best = (itemsByConcept.get(concept) ?? [])
        .filter((item) => !used.has(item.id))
        .map((item) => ({ item, order: random() }))
        .sort(
          (a, b) =>
            Number(a.item.mode === "reasoning") - Number(b.item.mode === "reasoning") ||
            (served.get(a.item.id) ?? 0) - (served.get(b.item.id) ?? 0) ||
            a.order - b.order,
        )[0]?.item;
      if (!best) continue;
      picked.push(best);
      used.add(best.id);
      found = true;
    }
  }
  return picked;
}
