/**
 * Which items a practice set serves, and in what order. Pure, so it can be
 * tested without a database.
 *
 * A set mixes quick fluency items (System One) with slow reasoning items
 * (System Two), interleaved. Items the learner has seen least come first;
 * among those, the ones nearest the right difficulty.
 */
import type { ItemInfo } from "@/lib/content/load";
import { STARTING_MARGIN, type ConceptProgress, type TypicalDifficulty } from "./mastery";

export type SetPurpose = "lesson" | "recall" | "mastery" | "deepen";

/** Items per concept in each mode. A lesson set is five quick and four slow. */
export function setShape(
  purpose: SetPurpose,
  concepts: number,
): { fluency: number; reasoning: number } {
  const n = Math.max(1, concepts);
  switch (purpose) {
    case "lesson":
    case "mastery":
      return { fluency: Math.max(3, Math.round(5 / n)), reasoning: Math.max(2, Math.round(4 / n)) };
    case "deepen":
      return { fluency: n === 1 ? 4 : 3, reasoning: 3 };
    case "recall":
      return { fluency: n <= 2 ? 3 : 2, reasoning: 1 };
  }
}

type Pick = { item: ItemInfo; order: number };

/** Alternates the two queues, quick first, until one runs out, then the rest. */
function interleave(fluency: ItemInfo[], reasoning: ItemInfo[]): ItemInfo[] {
  const out: ItemInfo[] = [];
  const f = [...fluency];
  const r = [...reasoning];
  // Spread the scarcer kind evenly through the more plentiful one.
  while (f.length || r.length) {
    if (f.length && (f.length >= r.length || !r.length)) out.push(f.shift()!);
    if (r.length) out.push(r.shift()!);
  }
  return out;
}

/** Takes from each concept in turn, so concepts are interleaved too. */
function roundRobin(lists: ItemInfo[][]): ItemInfo[] {
  const out: ItemInfo[] = [];
  const queues = lists.map((l) => [...l]);
  while (queues.some((q) => q.length)) {
    for (const q of queues) if (q.length) out.push(q.shift()!);
  }
  return out;
}

export function chooseItems({
  purpose,
  conceptIds,
  itemsByConcept,
  served,
  progress,
  typical,
  random = Math.random,
}: {
  purpose: SetPurpose;
  conceptIds: string[];
  itemsByConcept: Map<string, ItemInfo[]>;
  /** How many times each item has been served to this learner. */
  served: Map<string, number>;
  progress: Map<string, ConceptProgress>;
  typical: Map<string, TypicalDifficulty>;
  random?: () => number;
}): ItemInfo[] {
  const shape = setShape(purpose, conceptIds.length);
  const byMode: Record<"fluency" | "reasoning", ItemInfo[][]> = { fluency: [], reasoning: [] };

  for (const c of conceptIds) {
    const items = itemsByConcept.get(c) ?? [];
    const t = typical.get(c) ?? { fluency: 0, reasoning: 0 };
    const p = progress.get(c);
    for (const mode of ["fluency", "reasoning"] as const) {
      // Aim where about three in four are answered: just below current ability.
      const attempts = p ? (mode === "fluency" ? p.fluencyAttempts : p.reasoningAttempts) : 0;
      const theta = p ? (mode === "fluency" ? p.fluencyTheta : p.reasoningTheta) : 0;
      const target =
        purpose === "lesson" || purpose === "recall" || attempts === 0
          ? t[mode]
          : theta - STARTING_MARGIN;
      const picks: Pick[] = items
        .filter((i) => i.mode === mode)
        .map((item) => ({ item, order: random() }))
        .sort(
          (a, b) =>
            (served.get(a.item.id) ?? 0) - (served.get(b.item.id) ?? 0) ||
            Math.abs(a.item.difficulty - target) - Math.abs(b.item.difficulty - target) ||
            a.order - b.order,
        );
      // Within a set, easier items come first.
      byMode[mode].push(
        picks
          .slice(0, shape[mode])
          .map((p) => p.item)
          .sort((a, b) => a.difficulty - b.difficulty),
      );
    }
  }

  return interleave(roundRobin(byMode.fluency), roundRobin(byMode.reasoning));
}
