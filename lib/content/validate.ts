/**
 * The graph rules. Every pull request must leave the content obeying all of
 * them, which is what lets the Learn button promise that each lesson builds
 * strictly on what has been learnt, and on the lesson before it.
 */
import type { Content } from "./load";

export function validateContent(content: Content): string[] {
  const problems = [...content.problems];
  const { batches, concepts, edges, lessons } = content;
  const batchOrder = new Map(batches.map((b) => [b.id, b.order]));

  // Batches
  const batchIds = new Set<string>();
  for (const b of batches) {
    if (batchIds.has(b.id)) problems.push(`batch ${b.id} is defined twice`);
    batchIds.add(b.id);
  }

  // Edges point at real concepts, never at themselves, and are not repeated.
  const seen = new Set<string>();
  for (const e of edges) {
    const key = `${e.from}>${e.to}>${e.type}`;
    if (seen.has(key)) problems.push(`edge ${e.from} -> ${e.to} (${e.type}) appears twice`);
    seen.add(key);
    if (!concepts.has(e.from)) problems.push(`edge from unknown concept ${e.from}`);
    if (!concepts.has(e.to)) problems.push(`edge to unknown concept ${e.to}`);
    if (e.from === e.to) problems.push(`concept ${e.from} has an edge to itself`);
  }

  const requires = new Map<string, string[]>();
  for (const id of concepts.keys()) requires.set(id, []);
  for (const e of edges) {
    if (e.type === "requires" && requires.has(e.to) && concepts.has(e.from)) {
      requires.get(e.to)!.push(e.from);
    }
  }

  // Roots are explicit: a concept with no prerequisites must be marked root, and a root has none.
  for (const [id, c] of concepts) {
    const pre = requires.get(id)!;
    if (pre.length === 0 && !c.root)
      problems.push(`concept ${id} has no prerequisites but is not marked root`);
    if (pre.length > 0 && c.root)
      problems.push(`concept ${id} is marked root but has prerequisites`);
  }

  // A concept may only require concepts from its own batch or an earlier one.
  for (const e of edges) {
    if (e.type !== "requires") continue;
    const from = concepts.get(e.from);
    const to = concepts.get(e.to);
    if (!from || !to) continue;
    if ((batchOrder.get(from.batch) ?? 0) > (batchOrder.get(to.batch) ?? 0)) {
      problems.push(`${e.to} (${to.batch}) requires ${e.from} from a later batch (${from.batch})`);
    }
  }

  // Prerequisites never loop.
  const state = new Map<string, "visiting" | "done">();
  const visit = (id: string, path: string[]): void => {
    if (state.get(id) === "done") return;
    if (state.get(id) === "visiting") {
      problems.push(`prerequisites loop: ${[...path.slice(path.indexOf(id)), id].join(" -> ")}`);
      return;
    }
    state.set(id, "visiting");
    for (const pre of requires.get(id) ?? []) visit(pre, [...path, id]);
    state.set(id, "done");
  };
  for (const id of concepts.keys()) visit(id, []);

  // Lessons
  const taughtBy = new Map<string, string>();
  const lessonIds = new Set<string>();
  for (const l of lessons) {
    if (lessonIds.has(l.id)) problems.push(`lesson ${l.id} is defined twice`);
    lessonIds.add(l.id);
    if (!batchIds.has(l.batch)) problems.push(`lesson ${l.id} is in unknown batch ${l.batch}`);
    for (const c of l.teaches) {
      const concept = concepts.get(c);
      if (!concept) {
        problems.push(`lesson ${l.id} teaches unknown concept ${c}`);
        continue;
      }
      if (concept.batch !== l.batch)
        problems.push(`lesson ${l.id} teaches ${c} from another batch`);
      if (taughtBy.has(c))
        problems.push(`concept ${c} is taught by both ${taughtBy.get(c)} and ${l.id}`);
      taughtBy.set(c, l.id);
    }
  }

  // Published batches teach every concept.
  for (const b of batches.filter((x) => x.status === "published")) {
    for (const [id, c] of concepts) {
      if (c.batch === b.id && !taughtBy.has(id))
        problems.push(`published batch ${b.id} has no lesson for ${id}`);
    }
  }

  // Lessons run in an order where every prerequisite was taught earlier.
  const sequence = [...lessons].sort(
    (a, b) => (batchOrder.get(a.batch) ?? 0) - (batchOrder.get(b.batch) ?? 0) || a.order - b.order,
  );
  const position = new Map<string, number>();
  sequence.forEach((l, i) => l.teaches.forEach((c) => position.set(c, i)));
  for (const [i, l] of sequence.entries()) {
    for (const c of l.teaches) {
      for (const pre of requires.get(c) ?? []) {
        const p = position.get(pre);
        if (p === undefined)
          problems.push(`lesson ${l.id} needs ${pre}, which no lesson teaches yet`);
        else if (p >= i)
          problems.push(`lesson ${l.id} needs ${pre}, which is taught later or in the same lesson`);
      }
    }
  }

  // Within a batch, each lesson builds on the one before: they share an edge, or the lesson carries a bridge.
  const orders = new Map<string, Set<number>>();
  for (const l of lessons) {
    const set = orders.get(l.batch) ?? new Set<number>();
    if (set.has(l.order)) problems.push(`two lessons in ${l.batch} share position ${l.order}`);
    set.add(l.order);
    orders.set(l.batch, set);
  }
  for (const [i, l] of sequence.entries()) {
    const prev = sequence[i - 1];
    if (!prev || prev.batch !== l.batch) continue;
    const linked = edges.some(
      (e) =>
        (prev.teaches.includes(e.from) && l.teaches.includes(e.to)) ||
        (l.teaches.includes(e.from) && prev.teaches.includes(e.to)),
    );
    if (!linked && !l.bridge) {
      problems.push(
        `lesson ${l.id} shares no edge with the lesson before it (${prev.id}) and has no bridge`,
      );
    }
  }

  return problems;
}
