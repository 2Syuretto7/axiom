/**
 * The app's view of learning: the engine graph built from the content once
 * per server process, with drafts open only where they should be.
 */
import "server-only";
import { mayCall } from "@/lib/ai/budget";
import { hasAi } from "@/lib/ai/client";
import { currentSpend } from "@/lib/ai/usage";
import type { ItemInfo } from "@/lib/content/load";
import { getContent } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { buildEngineGraph, draftsVisible, itemsByConcept } from "./content-graph";
import type { EngineGraph } from "./engine";

type Learning = { graph: EngineGraph; itemsByConcept: Map<string, ItemInfo[]> };

let cached: Learning | undefined;

export function learning(): Learning {
  if (!cached) {
    const content = getContent();
    cached = {
      graph: buildEngineGraph(content, { drafts: draftsVisible() }),
      itemsByConcept: itemsByConcept(content),
    };
  }
  return cached;
}

export function isOpenLesson(lessonId: string): boolean {
  return learning().graph.lessons.some((l) => l.id === lessonId);
}

export function conceptTitles(ids: string[]): string {
  const titles = ids.map((id) => learning().graph.concepts.get(id)?.title ?? id);
  if (titles.length <= 1) return titles[0] ?? "";
  return `${titles.slice(0, -1).join(", ")} and ${titles.at(-1)}`;
}

/** Written answers can be graded now: the grader is set up and spending allows it. */
export async function gradingAvailable(now = new Date()): Promise<boolean> {
  if (!hasAi()) return false;
  const { state } = await currentSpend(db(), now);
  return mayCall("grading", state);
}

/**
 * The items a new practice set may use. Written items need the grader, so
 * they wait while it is unavailable, and code-marked items fill the set.
 */
export async function practiceItems(): Promise<Map<string, ItemInfo[]>> {
  const all = learning().itemsByConcept;
  if (await gradingAvailable()) return all;
  return new Map(
    [...all].map(([concept, items]) => [concept, items.filter((i) => i.answer.kind !== "written")]),
  );
}
