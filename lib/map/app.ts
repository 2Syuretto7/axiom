/**
 * The map's view of the content and the learner: every concept in
 * the batches open to them, where it stands on the map, and where they stand
 * with it.
 */
import "server-only";
import { getContent, lessonSequence } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { learning } from "@/lib/learn/app";
import { draftsVisible } from "@/lib/learn/content-graph";
import type { EngineGraph } from "@/lib/learn/engine";
import { groupMastered, type LessonMastery, type Stage } from "@/lib/learn/ladder";
import { dueAt, memoryNow } from "@/lib/learn/mastery";
import { loadStanding } from "@/lib/learn/standing";
import { loadSnapshot } from "@/lib/learn/store";
import { layoutMap, type MapEdge } from "./layout";
import { conceptStatus, type ConceptStatus } from "./status";

export type MapConcept = {
  id: string;
  title: string;
  subject: "mathematics" | "philosophy";
  course: string;
  summary: string;
  batch: string;
  status: ConceptStatus;
  /** Mastered: past Theory, Practice, Recall and its mini-capstone. */
  mastered: boolean;
  step: number;
  /** Where it starts across its step, in half-slots. */
  start: number;
  /** The lesson that teaches it, once one is open. */
  lessonId: string | null;
  /** Chance of recall today, once mastered. */
  recall: number | null;
  nextReview: Date | null;
};

export type MapBatch = {
  id: string;
  title: string;
  summary: string;
  /** Once every idea in it is mastered, its mini-capstone included. */
  mastered: boolean;
  /** Its lessons in order, each Incomplete, Complete or Mastered. */
  lessons: Array<{ id: string; title: string; state: LessonMastery }>;
  steps: number;
  width: number;
  concepts: MapConcept[];
  /** Prerequisite arrows between this batch's concepts, and how many steps each spans. */
  edges: Array<MapEdge & { span: number }>;
};

export type Connection = {
  concept: { id: string; title: string; status: ConceptStatus };
  type: string;
  note: string | null;
};

export type ConceptDetail = MapConcept & {
  batchTitle: string;
  /** The learner's time zone, for dates. */
  timeZone: string;
  /** Its five stages, in order. */
  stages: Stage[];
  masteredAt: Date | null;
  /** When a missed recall, due for review, last took Recall away, until it is won back. */
  lostAt: Date | null;
  requires: Connection[];
  unlocks: Connection[];
  /** Links of other kinds, either way: revisits, applies, contrasts, formalises. */
  related: Array<Connection & { direction: "from" | "to" }>;
};

function openBatchIds(): Set<string> {
  const drafts = draftsVisible();
  return new Set(
    getContent()
      .batches.filter((b) => drafts || b.status === "published")
      .map((b) => b.id),
  );
}

async function learnerView(learnerId: string, now: Date) {
  const { graph } = learning();
  const s = await loadSnapshot(db(), learnerId, now);
  const standing = await loadStanding(db(), learnerId, graph, s);
  const status = (id: string) => conceptStatus(id, { graph, ...s, ideas: standing.ideas });
  return { graph, s, standing, status };
}

function lessonFor(graph: EngineGraph, id: string): string | null {
  return graph.lessons.find((l) => l.teaches.includes(id))?.id ?? null;
}

export async function loadMap(learnerId: string, now = new Date()): Promise<MapBatch[]> {
  const content = getContent();
  const open = openBatchIds();
  const { graph, s, standing, status } = await learnerView(learnerId, now);
  const mastered = (id: string) => standing.ideas.get(id)?.mastered ?? false;

  return [...content.batches]
    .filter((b) => open.has(b.id))
    .sort((a, b) => a.order - b.order)
    .map((b) => {
      const concepts = [...content.concepts.values()].filter((c) => c.batch === b.id);
      const ids = new Set(concepts.map((c) => c.id));
      const edges = content.edges
        .filter((e) => e.type === "requires" && ids.has(e.from) && ids.has(e.to))
        .map((e) => ({ from: e.from, to: e.to }));
      const layout = layoutMap(concepts, edges);
      const at = new Map(layout.placed.map((p) => [p.id, p]));
      const spanned = edges.map((e) => ({ ...e, span: at.get(e.to)!.step - at.get(e.from)!.step }));
      return {
        id: b.id,
        title: b.title,
        summary: b.summary,
        mastered: groupMastered([...ids], mastered),
        lessons: lessonSequence()
          .filter((l) => l.batch === b.id)
          .map((l) => ({
            id: l.id,
            title: l.title,
            state: standing.lessons.get(l.id) ?? "incomplete",
          })),
        steps: layout.steps,
        width: layout.width,
        edges: spanned,
        concepts: layout.placed.map((p) => {
          const c = content.concepts.get(p.id)!;
          const progress = s.progress.get(c.id);
          const memory = progress?.practisedAt && progress.memory ? progress.memory : null;
          return {
            id: c.id,
            title: c.title,
            subject: c.subject,
            course: c.course,
            summary: c.summary,
            batch: c.batch,
            status: status(c.id),
            mastered: mastered(c.id),
            step: at.get(c.id)!.step,
            start: at.get(c.id)!.start,
            lessonId: lessonFor(graph, c.id),
            recall: memory ? memoryNow(memory, now) : null,
            nextReview: memory ? dueAt(memory) : null,
          };
        }),
      };
    });
}

export async function loadConcept(
  learnerId: string,
  id: string,
  now = new Date(),
): Promise<ConceptDetail | null> {
  const content = getContent();
  const c = content.concepts.get(id);
  if (!c || !openBatchIds().has(c.batch)) return null;
  const batch = (await loadMap(learnerId, now)).find((b) => b.id === c.batch);
  const here = batch?.concepts.find((x) => x.id === id);
  if (!batch || !here) return null;

  const open = openBatchIds();
  const { status, standing } = await learnerView(learnerId, now);
  const idea = standing.ideas.get(id);
  const visible = (other: string) => {
    const o = content.concepts.get(other);
    return o && open.has(o.batch) ? o : null;
  };
  const connection = (other: string, type: string, note?: string): Connection | null => {
    const o = visible(other);
    return o
      ? { concept: { id: o.id, title: o.title, status: status(o.id) }, type, note: note ?? null }
      : null;
  };

  const requires = content.edges
    .filter((e) => e.type === "requires" && e.to === id)
    .map((e) => connection(e.from, e.type, e.note))
    .filter((x): x is Connection => x !== null);
  const unlocks = content.edges
    .filter((e) => e.type === "requires" && e.from === id)
    .map((e) => connection(e.to, e.type, e.note))
    .filter((x): x is Connection => x !== null);
  const related = content.edges
    .filter((e) => e.type !== "requires" && (e.from === id || e.to === id))
    .flatMap((e) => {
      const from = e.to === id;
      const x = connection(from ? e.from : e.to, e.type, e.note);
      return x ? [{ ...x, direction: from ? ("from" as const) : ("to" as const) }] : [];
    });

  return {
    ...here,
    batchTitle: batch.title,
    timeZone: standing.timeZone,
    stages: idea?.stages ?? [],
    masteredAt: idea?.masteredAt ?? null,
    lostAt: idea?.facts.recall.lostAt ?? null,
    requires,
    unlocks,
    related,
  };
}
