/**
 * The graph rules. Every pull request must leave the content obeying all of
 * them, which is what lets the Learn button promise that each lesson builds
 * strictly on what has been learnt, and on the lesson before it.
 */
import { isLongAnswer, type WrittenSpec } from "@/lib/assess/answers";
import { isTyped, isWrong } from "@/lib/assess/choices";
import { MAX_WORDS, normaliseWord } from "@/lib/assess/word";
import { CRITERIA, numberLines, rubricVerdict } from "@/lib/assess/rubric";
import { tryParseFormula } from "@/lib/assess/logic/formula";
import type { Content, ItemInfo, LessonInfo } from "./load";
import { FORMATS_ENFORCED, formatBreaches } from "./formats";
import { HEADING_MARKUP } from "./sections";

/** Items a published batch needs for each concept, across both modes. */
export const MIN_ITEMS_PER_CONCEPT = 12;
/** Of those, at least this many fluency (choices) and reasoning (typed, short or long) items. */
export const MIN_BY_MODE = { fluency: 5, reasoning: 4 } as const;
/** Of the reasoning items, at least this many long answers (System Two): proofs or written arguments. */
export const MIN_LONG = 1;

/** Practice never asks the learner to explain or teach a lesson back. */
const BACK_PROMPT =
  /\b(?:explain|teach|summari[sz]e|retell)\b[^.?!]*\bback\b|\bin your own words\b/i;

export function validateContent(
  content: Content,
  /** Batches held to the question formats (./formats): elsewhere they are warnings. */
  formatsEnforced: ReadonlySet<string> = FORMATS_ENFORCED,
): string[] {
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

  // Each section heading is plain text and named once, so a question can say which it follows.
  for (const l of lessons) {
    const named = new Set<string>();
    for (const h of l.sections) {
      if (named.has(h)) problems.push(`lesson ${l.id} has two sections called "${h}"`);
      named.add(h);
      if (HEADING_MARKUP.test(h))
        problems.push(`lesson ${l.id} section "${h}" has markup in its heading`);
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

  problems.push(...validateItems(content, requires));
  problems.push(
    ...formatBreaches(content)
      .filter((b) => b.batch && formatsEnforced.has(b.batch))
      .map((b) => b.message),
  );
  problems.push(...validateCapstones(content, requires));
  problems.push(...uniqueAnchors(content));
  return problems;
}

/**
 * Every anchored answer is told apart by its text alone, in the grader eval
 * and in the stand-in grader the browser tests use, so no two may match.
 */
function uniqueAnchors(content: Content): string[] {
  const problems: string[] = [];
  const seen = new Map<string, string>();
  const note = (where: string, spec: WrittenSpec) => {
    for (const a of spec.anchors) {
      const text = numberLines(a.answer).join("\n");
      const first = seen.get(text);
      if (first && first !== where)
        problems.push(`${where} anchor "${a.label}" repeats an anchored answer of ${first}`);
      else seen.set(text, where);
    }
  };
  for (const item of content.items) {
    if (item.answer.kind === "written") note(`item ${item.id}`, item.answer);
  }
  for (const c of content.capstones) {
    for (const part of c.parts) note(`capstone ${c.id} part ${part.id}`, part.answer);
  }
  return problems;
}

/** Every concept a set of concepts builds on, through requires edges, the set included. */
function withAncestors(ids: string[], requires: Map<string, string[]>): Set<string> {
  const out = new Set<string>();
  const stack = [...ids];
  while (stack.length > 0) {
    const next = stack.pop()!;
    if (out.has(next)) continue;
    out.add(next);
    stack.push(...(requires.get(next) ?? []));
  }
  return out;
}

/**
 * A capstone closes concepts that exist, in its own batch or an earlier
 * one, and each part is a written answer held to the same rules as a
 * written practice item: shared criteria, anchors from right to wrong, and
 * criteria mapped only to concepts the capstone builds on.
 */
function validateCapstones(content: Content, requires: Map<string, string[]>): string[] {
  const problems: string[] = [];
  const { batches, concepts, capstones } = content;
  const batchOrder = new Map(batches.map((b) => [b.id, b.order]));
  const ids = new Set<string>();
  for (const c of capstones) {
    const at = `capstone ${c.id} (${c.file})`;
    if (ids.has(c.id)) problems.push(`capstone ${c.id} is defined twice`);
    ids.add(c.id);
    if (concepts.has(c.id)) problems.push(`${at} has the id of a concept`);
    if (!batchOrder.has(c.batch)) problems.push(`${at} belongs to unknown batch ${c.batch}`);
    for (const id of c.closes) {
      const concept = concepts.get(id);
      if (!concept) problems.push(`${at} closes unknown concept ${id}`);
      else if ((batchOrder.get(concept.batch) ?? 0) > (batchOrder.get(c.batch) ?? 0))
        problems.push(`${at} closes ${id}, from a later batch`);
    }
    if (new Set(c.closes).size !== c.closes.length) problems.push(`${at} closes a concept twice`);
    const fair = withAncestors(c.closes, requires);
    const parts = new Set<string>();
    for (const part of c.parts) {
      const where = `${at} part ${part.id}`;
      if (parts.has(part.id)) problems.push(`${at} has two parts called ${part.id}`);
      parts.add(part.id);
      if (BACK_PROMPT.test(part.prompt))
        problems.push(`${where} asks the learner to explain or teach something back`);
      problems.push(...checkWritten(where, part.answer, fair));
    }
  }
  return problems;
}

function validateItems(content: Content, requires: Map<string, string[]>): string[] {
  const problems: string[] = [];
  const { batches, concepts, items } = content;

  const ancestors = (id: string): Set<string> => {
    const out = new Set<string>();
    const stack = [...(requires.get(id) ?? [])];
    while (stack.length > 0) {
      const next = stack.pop()!;
      if (out.has(next)) continue;
      out.add(next);
      stack.push(...(requires.get(next) ?? []));
    }
    return out;
  };

  const taughtIn = new Map<string, LessonInfo>();
  for (const l of content.lessons) for (const c of l.teaches) taughtIn.set(c, l);
  const published = new Set(batches.filter((b) => b.status === "published").map((b) => b.id));

  const ids = new Set<string>();
  for (const item of items) {
    const at = `item ${item.id} (${item.file})`;
    if (ids.has(item.id)) problems.push(`item ${item.id} is defined twice`);
    ids.add(item.id);
    if (!concepts.has(item.concept)) {
      problems.push(`${at} practises unknown concept ${item.concept}`);
      continue;
    }

    // Each question sits in its lesson just after the section that teaches it, never after the last.
    const lesson = taughtIn.get(item.concept);
    if (item.after === undefined) {
      if (published.has(concepts.get(item.concept)!.batch))
        problems.push(`${at} does not say which lesson section it follows`);
    } else if (!lesson) {
      problems.push(`${at} follows section "${item.after}", but no lesson teaches ${item.concept}`);
    } else if (!lesson.sections.includes(item.after)) {
      problems.push(
        `${at} follows section "${item.after}", which lesson ${lesson.id} does not have`,
      );
    } else if (item.after === lesson.sections.at(-1)) {
      problems.push(
        `${at} follows the last section of lesson ${lesson.id}; questions follow a teaching section`,
      );
    }
    const before = ancestors(item.concept);
    for (const a of item.also) {
      if (!before.has(a))
        problems.push(`${at} brings back ${a}, which is not a prerequisite of ${item.concept}`);
    }
    if (BACK_PROMPT.test(item.prompt))
      problems.push(`${at} asks the learner to explain or teach something back`);
    if (item.hints.length > 0 && new Set(item.hints).size !== item.hints.length)
      problems.push(`${at} repeats a hint`);

    const spec = item.answer;
    switch (spec.kind) {
      case "choice": {
        const n = spec.options.length;
        if (spec.correct.some((i) => i >= n))
          problems.push(`${at} marks an option that does not exist as correct`);
        if (new Set(spec.correct).size !== spec.correct.length)
          problems.push(`${at} lists a correct option twice`);
        if (new Set(spec.options).size !== n) problems.push(`${at} repeats an option`);
        break;
      }
      case "truth-table":
        if (!tryParseFormula(spec.formula).ok)
          problems.push(`${at} has a formula that does not parse: ${spec.formula}`);
        break;
      case "validity":
      case "fitch": {
        const formulas =
          spec.kind === "validity"
            ? [...spec.premises, spec.conclusion]
            : [...spec.premises, spec.goal];
        for (const f of formulas) {
          if (!tryParseFormula(f).ok)
            problems.push(`${at} has a formula that does not parse: ${f}`);
        }
        break;
      }
      case "word": {
        const forms = [spec.expected, ...spec.accept].map(normaliseWord);
        if (forms.some((f) => f === "")) problems.push(`${at} has an empty word as an answer`);
        if (forms.some((f) => f.split(" ").length > MAX_WORDS))
          problems.push(`${at} expects more than ${MAX_WORDS} words; a word answer is a term`);
        if (new Set(forms).size !== forms.length)
          problems.push(`${at} accepts the same word twice`);
        break;
      }
      case "expression":
        break;
      case "written":
        problems.push(...validateWritten(at, item, spec, before));
        break;
    }

    // Named mistakes belong to a fluency typed answer, served as a choice, and each must be marked wrong.
    if (item.wrong) {
      if (item.mode !== "fluency" || !isTyped(spec)) {
        problems.push(
          `${at} names wrong answers, which only a fluency expression or word item has`,
        );
      } else {
        for (const w of item.wrong) {
          if (!isWrong(spec, w, true))
            problems.push(
              `${at} names "${w}" as wrong, but its marker accepts it or cannot read it`,
            );
        }
        const seen = item.wrong.map((w) =>
          spec.kind === "word" ? normaliseWord(w) : w.replace(/\s+/g, ""),
        );
        if (new Set(seen).size !== seen.length) problems.push(`${at} names a wrong answer twice`);
      }
    }
  }

  // A published batch has enough practice for every concept, in both modes and both Systems.
  for (const b of batches) {
    if (b.status !== "published") continue;
    for (const [id, c] of concepts) {
      if (c.batch !== b.id) continue;
      const mine = items.filter((i) => i.concept === id);
      if (mine.length < MIN_ITEMS_PER_CONCEPT)
        problems.push(
          `concept ${id} has ${mine.length} items; a published batch needs ${MIN_ITEMS_PER_CONCEPT}`,
        );
      for (const mode of ["fluency", "reasoning"] as const) {
        const n = mine.filter((i) => i.mode === mode).length;
        if (n < MIN_BY_MODE[mode])
          problems.push(
            `concept ${id} has ${n} ${mode} items; a published batch needs ${MIN_BY_MODE[mode]}`,
          );
      }
      // System Two: every idea is practised in a long answer too, never only in short ones.
      const long = mine.filter((i) => isLongAnswer(i.answer)).length;
      if (long < MIN_LONG)
        problems.push(
          `concept ${id} has no long answer (a proof or a written argument); a published batch needs ${MIN_LONG}`,
        );
    }
  }

  return problems;
}

/**
 * A written item's rubric uses its genre's shared criteria, once each; its
 * anchors mark every criterion and run from right to wrong; and the
 * concepts a criterion names are ones the item can fairly test.
 */
function validateWritten(
  at: string,
  item: ItemInfo,
  spec: WrittenSpec,
  ancestors: Set<string>,
): string[] {
  const problems: string[] = [];
  if (item.mode !== "reasoning") problems.push(`${at} is written, so it must be a reasoning item`);
  problems.push(...checkWritten(at, spec, new Set([item.concept, ...item.also, ...ancestors])));
  return problems;
}

function checkWritten(at: string, spec: WrittenSpec, fair: Set<string>): string[] {
  const problems: string[] = [];

  const shared = CRITERIA[spec.genre];
  const ids = spec.rubric.map((r) => r.criterion);
  for (const id of ids) {
    if (!(id in shared))
      problems.push(
        `${at} uses criterion ${id}, which is not one of the ${spec.genre} criteria (${Object.keys(shared).join(", ")})`,
      );
  }
  if (new Set(ids).size !== ids.length) problems.push(`${at} uses a rubric criterion twice`);

  for (const r of spec.rubric) {
    for (const c of r.concepts) {
      if (!fair.has(c))
        problems.push(
          `${at} maps criterion ${r.criterion} to ${c}, which this item does not build on`,
        );
    }
  }

  let passes = 0;
  let fails = 0;
  for (const a of spec.anchors) {
    const where = `${at} anchor "${a.label}"`;
    const marked = Object.keys(a.scores);
    const missing = ids.filter((id) => !(id in a.scores));
    const extra = marked.filter((id) => !ids.includes(id));
    if (missing.length) problems.push(`${where} has no mark for ${missing.join(", ")}`);
    if (extra.length) problems.push(`${where} marks ${extra.join(", ")}, not in the rubric`);
    const lines = numberLines(a.answer).length;
    if (a.failsAt !== null && a.failsAt > lines)
      problems.push(`${where} fails at line ${a.failsAt}, but has only ${lines} lines`);
    if (a.failure && a.failsAt === null)
      problems.push(`${where} names a kind of failure but no line where it fails`);
    if (
      rubricVerdict(
        ids.map((id) => a.scores[id] ?? 0),
        a.failsAt,
      )
    )
      passes++;
    else fails++;
  }
  if (passes === 0) problems.push(`${at} needs an anchor that is right`);
  if (fails === 0) problems.push(`${at} needs an anchor that is not yet right`);
  if (new Set(spec.anchors.map((a) => a.answer.trim())).size !== spec.anchors.length)
    problems.push(`${at} repeats an anchor answer`);
  return problems;
}
