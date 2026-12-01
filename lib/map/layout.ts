/**
 * The order of a batch's concepts: each concept's step and its place within
 * the step. The map lists concepts by step, then place, so an idea always
 * comes after everything it needs. Pure, so it is tested on random graphs.
 *
 * Concepts stand in steps: a concept's step is one more than the latest of
 * its prerequisites, so every prerequisite arrow points onward. Within a step,
 * mathematics comes before philosophy, and each concept sits as close as it
 * can to the average place of its prerequisites, which keeps arrows short and
 * crossings few.
 *
 * Places are in half-slots, so a step with fewer concepts than the widest is
 * centred: the map is a grid `2 × width` half-slots across, and each concept
 * spans two. On a narrow screen the steps run down the page as rows; on a
 * wide one they run across it as columns.
 */

export type MapNode = { id: string; subject: string };
export type MapEdge = { from: string; to: string };

export type Placed = {
  id: string;
  /** Its step, from 0. */
  step: number;
  /** Where it starts across the step, in half-slots from 0. */
  start: number;
};

export type MapLayout = {
  steps: number;
  /** The most concepts in any one step. */
  width: number;
  placed: Placed[];
};

const SUBJECT_ORDER = ["mathematics", "philosophy"];
const subjectRank = (s: string) => {
  const i = SUBJECT_ORDER.indexOf(s);
  return i === -1 ? SUBJECT_ORDER.length : i;
};

/** Each concept's step: the longest run of prerequisites leading to it. */
export function stepsOf(nodes: MapNode[], edges: MapEdge[]): Map<string, number> {
  const ids = new Set(nodes.map((n) => n.id));
  const inside = edges.filter((e) => ids.has(e.from) && ids.has(e.to) && e.from !== e.to);
  const incoming = new Map(nodes.map((n) => [n.id, 0]));
  const onward = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  for (const e of inside) {
    incoming.set(e.to, incoming.get(e.to)! + 1);
    onward.get(e.from)!.push(e.to);
  }
  const step = new Map(nodes.map((n) => [n.id, 0]));
  const queue = nodes.filter((n) => incoming.get(n.id) === 0).map((n) => n.id);
  let seen = 0;
  while (queue.length) {
    const id = queue.shift()!;
    seen++;
    for (const next of onward.get(id)!) {
      step.set(next, Math.max(step.get(next)!, step.get(id)! + 1));
      incoming.set(next, incoming.get(next)! - 1);
      if (incoming.get(next) === 0) queue.push(next);
    }
  }
  if (seen !== nodes.length) throw new Error("The prerequisites run in a circle.");
  return step;
}

export function layoutMap(nodes: MapNode[], edges: MapEdge[]): MapLayout {
  if (nodes.length === 0) return { steps: 0, width: 0, placed: [] };
  const step = stepsOf(nodes, edges);
  const steps = Math.max(...step.values()) + 1;
  const order = new Map(nodes.map((n, i) => [n.id, i]));
  const subject = new Map(nodes.map((n) => [n.id, n.subject]));
  const before = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    if (step.has(e.from) && step.has(e.to) && e.from !== e.to) before.get(e.to)!.push(e.from);
  }

  const rows: string[][] = Array.from({ length: steps }, () => []);
  for (const n of nodes) rows[step.get(n.id)!].push(n.id);
  const width = Math.max(...rows.map((r) => r.length));

  // Centre of each concept, in half-slots, for the current order.
  const centre = new Map<string, number>();
  const place = (row: string[]) =>
    row.forEach((id, i) => centre.set(id, width - row.length + 2 * i + 1));

  const byKey = (key: (id: string) => number) => (a: string, b: string) =>
    subjectRank(subject.get(a)!) - subjectRank(subject.get(b)!) ||
    key(a) - key(b) ||
    order.get(a)! - order.get(b)!;

  rows[0].sort(byKey(() => 0));
  place(rows[0]);
  // Two sweeps down are plenty for graphs of this size.
  for (let sweep = 0; sweep < 2; sweep++) {
    for (let s = 1; s < steps; s++) {
      const bary = (id: string) => {
        const ps = before.get(id)!;
        return ps.length === 0
          ? (centre.get(id) ?? width)
          : ps.reduce((t, p) => t + centre.get(p)!, 0) / ps.length;
      };
      rows[s].sort(byKey(bary));
      place(rows[s]);
    }
  }

  const placed = rows.flatMap((row, s) =>
    row.map((id, i) => ({ id, step: s, start: width - row.length + 2 * i })),
  );
  return { steps, width, placed };
}
