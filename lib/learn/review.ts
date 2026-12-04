/**
 * Recall, at the top of every set of questions on a lesson's page (Arnav's
 * spec, "Axiom mastery over time", fix 1): exactly five questions on earlier
 * ideas, for a new lesson, Practise again and Learn's extra practice alike.
 * There is no separate review page. Pure, so it can be tested without a
 * database.
 *
 * Which ideas, in two lanes:
 *
 *  - Due, up to three slots: ideas whose recall window is open (./ladder),
 *    and ideas past Recall whose memory has fallen to 90 per cent, when a
 *    miss would take Recall away. The most overdue come first.
 *  - Weak, at least two slots: every other earlier idea, the lowest chance of
 *    a right answer today first. That chance is memory once an idea has
 *    passed Practice, and the prediction in its weaker system before that.
 *    An idea whose window has not opened yet sits at the back, so it fills a
 *    slot only when nothing else can.
 *
 * A lane's unused slots go to the other. Each idea gets one question a round;
 * with fewer than five earlier ideas the questions go round again, each one
 * fresh. Never the lesson's own ideas, which its own questions practise; and
 * before anything has been learnt (the very first lesson), nothing.
 *
 * Which kind: always System One, and timed. An idea past Practice gets a
 * choice; one not yet past Practice gets a choice or a short typed answer, in
 * the mode it lags in; never a long answer. Every recall question is fresh,
 * never one the learner has seen.
 */
import { isLongAnswer } from "@/lib/assess/answers";
import type { ItemInfo } from "@/lib/content/load";
import { RECALL, recallState, windowOpen, type RecallAnswer } from "./ladder";
import {
  MASTERY,
  dueAt,
  memoryNow,
  predictSuccess,
  type ConceptProgress,
  type TypicalDifficulty,
} from "./mastery";

export const RECALLS_PER_SET = 5;
/** The most slots the due lane takes while the weak lane has ideas to fill its own. */
export const DUE_SLOTS = 3;
/** The fewest slots the weak lane keeps while it has ideas to fill them. */
export const WEAK_SLOTS = RECALLS_PER_SET - DUE_SLOTS;

export type RecallLanes = {
  /** Ideas whose recall is wanted now, the most overdue first. */
  due: string[];
  /** Every other earlier idea, the weakest first, those still waiting for a window last. */
  weak: string[];
};

/** The chance of a right answer today in each system, from the mastery model. */
function chances(p: ConceptProgress, t: TypicalDifficulty) {
  return {
    fluency: predictSuccess(p.fluencyTheta, t.fluency),
    reasoning: predictSuccess(p.reasoningTheta, t.reasoning),
  };
}

/** The kind of question a recall on this idea asks: quick once past Practice, else where it lags. */
export function recallMode(
  p: ConceptProgress | undefined,
  typical: TypicalDifficulty | undefined,
): "fluency" | "reasoning" {
  if (!p || p.practisedAt) return "fluency";
  const c = chances(p, typical ?? { fluency: 0, reasoning: 0 });
  return c.reasoning < c.fluency ? "reasoning" : "fluency";
}

/** Whether any earlier idea has been met, so a set on this lesson opens with recall questions. */
export function hasEarlierIdeas(
  progress: Map<string, ConceptProgress>,
  lessonConcepts: Iterable<string>,
): boolean {
  const own = new Set(lessonConcepts);
  return [...progress].some(
    ([id, p]) => !own.has(id) && (!!p.practisedAt || p.fluencyAttempts + p.reasoningAttempts > 0),
  );
}

/** The earlier ideas, by lane. */
export function recallLanes({
  progress,
  recall,
  timeZone,
  lessonConcepts,
  typical,
  now,
}: {
  progress: Map<string, ConceptProgress>;
  /** First answers to recall questions so far, by idea. */
  recall: Map<string, RecallAnswer[]>;
  timeZone: string;
  lessonConcepts: Iterable<string>;
  typical: Map<string, TypicalDifficulty>;
  now: Date;
}): RecallLanes {
  const own = new Set(lessonConcepts);
  const due: Array<{ id: string; overdue: number }> = [];
  const weak: Array<{ id: string; waiting: boolean; chance: number }> = [];
  for (const [id, p] of progress) {
    if (own.has(id)) continue;
    if (!p.practisedAt && p.fluencyAttempts + p.reasoningAttempts === 0) continue;
    if (p.practisedAt) {
      const r = recallState(p.practisedAt, recall.get(id) ?? [], timeZone);
      const memory = memoryNow(p.memory, now);
      if (windowOpen(r, now)) {
        due.push({ id, overdue: now.getTime() - r.nextFrom!.getTime() });
        continue;
      }
      if (r.passed >= RECALL.needed && memory <= MASTERY.reviewAt) {
        const since = p.memory ? now.getTime() - dueAt(p.memory).getTime() : 0;
        due.push({ id, overdue: since });
        continue;
      }
      weak.push({ id, waiting: r.passed < RECALL.needed, chance: memory });
      continue;
    }
    const c = chances(p, typical.get(id) ?? { fluency: 0, reasoning: 0 });
    weak.push({ id, waiting: false, chance: Math.min(c.fluency, c.reasoning) });
  }
  due.sort((a, b) => b.overdue - a.overdue || a.id.localeCompare(b.id));
  weak.sort(
    (a, b) =>
      Number(a.waiting) - Number(b.waiting) || a.chance - b.chance || a.id.localeCompare(b.id),
  );
  return { due: due.map((d) => d.id), weak: weak.map((w) => w.id) };
}

/**
 * One round of ideas, one question each: up to three from the due lane, the
 * rest from the weak lane, a lane's unused slots going to the other.
 */
export function recallRound(lanes: RecallLanes, n = RECALLS_PER_SET): string[] {
  const dueCount = Math.min(lanes.due.length, Math.max(DUE_SLOTS, n - lanes.weak.length));
  const weakCount = Math.min(lanes.weak.length, n - dueCount);
  return [...lanes.due.slice(0, dueCount), ...lanes.weak.slice(0, weakCount)];
}

/**
 * The recall questions: the round's ideas in turn, going round again while
 * there are fewer than `n` ideas, each a question the learner has never
 * seen. For each idea, the kind it should get first, then the other short
 * kind; a template not yet used in this set, then the least served. `fresh`
 * turns a template into a question never served to this learner, or says
 * there is none. An idea with nothing fresh left is passed over, so a
 * question is never repeated.
 */
export function chooseRecalls<Q>({
  round,
  modeOf,
  itemsByConcept,
  served,
  fresh,
  random = Math.random,
  n = RECALLS_PER_SET,
}: {
  round: string[];
  modeOf: (conceptId: string) => "fluency" | "reasoning";
  itemsByConcept: Map<string, ItemInfo[]>;
  /** How many times each template has been served to this learner. */
  served: Map<string, number>;
  fresh: (item: ItemInfo) => Q | null;
  random?: () => number;
  n?: number;
}): Array<{ conceptId: string; item: ItemInfo; question: Q }> {
  const picked: Array<{ conceptId: string; item: ItemInfo; question: Q }> = [];
  const usedTemplates = new Set<string>();
  const exhausted = new Set<string>();
  for (let i = 0; picked.length < n && exhausted.size < round.length; i++) {
    const conceptId = round[i % round.length];
    if (exhausted.has(conceptId)) continue;
    const mode = modeOf(conceptId);
    const candidates = (itemsByConcept.get(conceptId) ?? [])
      // Recall is System One: a long answer, a proof or a written argument, never makes one.
      .filter((item) => !isLongAnswer(item.answer))
      .map((item) => ({ item, order: random() }))
      .sort(
        (a, b) =>
          Number(a.item.mode !== mode) - Number(b.item.mode !== mode) ||
          Number(usedTemplates.has(a.item.id)) - Number(usedTemplates.has(b.item.id)) ||
          (served.get(a.item.id) ?? 0) - (served.get(b.item.id) ?? 0) ||
          a.order - b.order,
      );
    let found = false;
    for (const { item } of candidates) {
      const question = fresh(item);
      if (question === null) continue;
      picked.push({ conceptId, item, question });
      usedTemplates.add(item.id);
      found = true;
      break;
    }
    if (!found) exhausted.add(conceptId);
  }
  return picked;
}
