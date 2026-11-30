/**
 * Choosing the worked example for a stuck learner: a sibling of their
 * question, never the question itself. Pure, so it is tested without a
 * database.
 */
import type { ItemInfo } from "@/lib/content/load";

/** Attempts that differ from one another: sending the same answer again does not count twice. */
export function genuineAttempts(answers: unknown[]): number {
  return new Set(answers.map((a) => JSON.stringify(a))).size;
}

/**
 * The sibling to work through. It must be a different question on the same
 * concept, and not one the learner has open now, whose solution would give
 * that one away. Among the rest, the closest match comes first: the same
 * kind of answer, the same mode, the one seen least, the nearest difficulty.
 */
export function pickSibling(
  items: ItemInfo[],
  current: {
    templateId: string;
    mode: "fluency" | "reasoning";
    kind: string;
    difficulty: number;
    /** Questions the learner has served and not yet finished. */
    open: Set<string>;
    served: Map<string, number>;
  },
): ItemInfo | null {
  const candidates = items.filter((i) => i.id !== current.templateId && !current.open.has(i.id));
  const rank = (i: ItemInfo) => [
    i.answer.kind === current.kind ? 0 : 1,
    i.mode === current.mode ? 0 : 1,
    current.served.get(i.id) ?? 0,
    Math.abs(i.difficulty - current.difficulty),
  ];
  return (
    candidates.sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      for (let k = 0; k < ra.length; k++) if (ra[k] !== rb[k]) return ra[k] - rb[k];
      return a.id.localeCompare(b.id);
    })[0] ?? null
  );
}
