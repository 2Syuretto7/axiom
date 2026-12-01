/**
 * Turns the content folder into what the Learn engine reasons over: the
 * concepts, the edges, the lessons and capstones open to the learner in
 * teaching order, and each concept's typical item difficulty.
 */
import type { Content, ItemInfo, LessonInfo } from "@/lib/content/load";
import type { TypicalDifficulty } from "./mastery";
import type { EngineGraph } from "./engine";

/**
 * Draft batches are open in previews, in development and in tests, so work in
 * progress can be tried end to end; production opens published batches only.
 */
export function draftsVisible(env: Record<string, string | undefined> = process.env): boolean {
  if (env.AXIOM_CONTENT === "published") return false;
  return (
    env.AXIOM_CONTENT === "all" || env.VERCEL_ENV === "preview" || env.NODE_ENV !== "production"
  );
}

const median = (xs: number[]): number => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

/** The median difficulty of a concept's items in each mode: what "a typical item" means. */
export function typicalDifficulty(items: ItemInfo[]): TypicalDifficulty {
  return {
    fluency: median(items.filter((i) => i.mode === "fluency").map((i) => i.difficulty)),
    reasoning: median(items.filter((i) => i.mode === "reasoning").map((i) => i.difficulty)),
  };
}

export function itemsByConcept(content: Content): Map<string, ItemInfo[]> {
  const out = new Map<string, ItemInfo[]>();
  for (const item of content.items) {
    out.set(item.concept, [...(out.get(item.concept) ?? []), item]);
  }
  return out;
}

/** Every lesson in teaching order: by batch, then by position in the batch. */
export function teachingOrder(content: Content): LessonInfo[] {
  const batchOrder = new Map(content.batches.map((b) => [b.id, b.order]));
  return [...content.lessons].sort(
    (a, b) => (batchOrder.get(a.batch) ?? 0) - (batchOrder.get(b.batch) ?? 0) || a.order - b.order,
  );
}

/**
 * A lesson is open when its batch is (published, or drafts are visible) and
 * every concept it teaches has practice in both modes, so mastery is reachable.
 */
export function buildEngineGraph(content: Content, { drafts }: { drafts: boolean }): EngineGraph {
  const byConcept = itemsByConcept(content);
  const openBatches = new Set(
    content.batches.filter((b) => drafts || b.status === "published").map((b) => b.id),
  );
  const practised = (c: string) => {
    const items = byConcept.get(c) ?? [];
    return items.some((i) => i.mode === "fluency") && items.some((i) => i.mode === "reasoning");
  };

  const lessons = teachingOrder(content)
    .filter((l) => openBatches.has(l.batch) && l.teaches.every(practised))
    .map((l) => ({ id: l.id, title: l.title, teaches: l.teaches, bridge: l.bridge }));

  // A capstone opens with its batch, once every concept it closes is taught by an open lesson.
  const taught = new Set(lessons.flatMap((l) => l.teaches));
  const capstones = content.capstones
    .filter((c) => openBatches.has(c.batch) && c.closes.every((id) => taught.has(id)))
    .sort(
      (a, b) =>
        (content.batches.find((x) => x.id === a.batch)?.order ?? 0) -
        (content.batches.find((x) => x.id === b.batch)?.order ?? 0),
    )
    .map((c) => ({
      id: c.id,
      kind: c.kind,
      title: c.title,
      closes: c.closes,
      minutes: c.minutes,
    }));

  return {
    capstones,
    concepts: new Map(
      [...content.concepts.values()].map((c) => [
        c.id,
        { id: c.id, title: c.title, subject: c.subject },
      ]),
    ),
    edges: content.edges.map((e) => ({ from: e.from, to: e.to, type: e.type })),
    lessons,
    typical: new Map(
      [...content.concepts.keys()].map((c) => [c, typicalDifficulty(byConcept.get(c) ?? [])]),
    ),
  };
}
