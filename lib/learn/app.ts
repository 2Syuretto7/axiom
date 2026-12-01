/**
 * The app's view of learning: the engine graph built from the content once
 * per server process, with drafts open only where they should be.
 */
import "server-only";
import type { ItemInfo } from "@/lib/content/load";
import { getContent } from "@/lib/content/lessons";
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
