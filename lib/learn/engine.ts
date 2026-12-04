/**
 * The Learn engine: what one press of Learn does. A pure function of the
 * concept graph and the learner's state, so it can be tested on thousands of
 * simulated learners.
 *
 *  1. Finish what is open: a practice set, then an unfinished lesson.
 *  2. (Recall has no step of its own: five recall questions open every set
 *     of questions on a lesson's page. See ./review.)
 *  2½. Mark milestones: a capstone under way comes next, until it is passed.
 *     A mini-capstone or capstone whose concepts have all passed Practice
 *     comes next once the last lesson it closes is three days old, so that
 *     it asks what was kept rather than what was just read. Lessons beyond
 *     a cluster wait for the capstone that closes it.
 *  3. (Dropped, as in Bedrock: no more practice sets on a taught concept
 *     before anything new. The recall questions work on weak ideas.)
 *  4. Teach: a new lesson whose every prerequisite has passed Practice and
 *     is still remembered (the hard gate), preferring one that shares an
 *     edge with the previous lesson (the strong rule). There is no daily
 *     limit, as in Bedrock: however many lessons were started today, an
 *     open lesson is taught, never held back for deeper practice.
 *  4½. When no new lesson can open, a capstone whose concepts have all
 *     passed Practice comes at once, however recent its last lesson.
 *  5. Otherwise, when no new lesson can open, deeper practice on the
 *     weakest concepts. Practice is always on the page of the lesson that
 *     teaches it, so a lesson is one page and never spills onto another.
 *  5½. When recalls are due and nothing else is offered, Practise again on
 *     a finished lesson, so that its five recall questions come: recall
 *     never stalls.
 *  6. Rest, when nothing is left.
 */
import {
  MASTERY,
  isShaky,
  isSolid,
  memoryNow,
  predictSuccess,
  type ConceptProgress,
  type TypicalDifficulty,
} from "./mastery";

export type EngineConcept = { id: string; title: string; subject: "mathematics" | "philosophy" };
export type EngineEdge = { from: string; to: string; type: string };
export type EngineLesson = { id: string; title: string; teaches: string[]; bridge?: string };
export type EngineCapstone = {
  id: string;
  kind: "mini" | "full";
  title: string;
  /** The concepts it closes. */
  closes: string[];
  minutes: number;
};

export type EngineGraph = {
  concepts: Map<string, EngineConcept>;
  edges: EngineEdge[];
  /** Lessons open to the learner, in teaching order. */
  lessons: EngineLesson[];
  typical: Map<string, TypicalDifficulty>;
  /** Capstones open to the learner, in teaching order. */
  capstones?: EngineCapstone[];
};

export type CapstoneStanding = {
  started: boolean;
  passed: boolean;
  /** When it passed, if it has. */
  passedAt?: Date | null;
  /** Submitted and being graded. */
  waiting: boolean;
  /** After a round falls short, a fresh round opens at this time. */
  restUntil: Date | null;
};

export type LessonState = {
  status: "started" | "completed";
  startedAt: Date;
  completedAt: Date | null;
};

export type LearnerSnapshot = {
  now: Date;
  progress: Map<string, ConceptProgress>;
  lessons: Map<string, LessonState>;
  openSet: {
    id: string;
    context: "lesson" | "review";
    lessonId: string | null;
    conceptIds: string[];
  } | null;
  /** Practice sets finished per concept, to stop endless practice on one concept. */
  setsByConcept: Map<string, number>;
  /** Capstones the learner has begun. */
  capstones?: Map<string, CapstoneStanding>;
  /** Ideas whose recall is wanted now, the most overdue first (./review `recallLanes`). */
  recallDue?: string[];
};

export type Decision =
  | { action: "resume"; kind: "practice"; setId: string; reason: string; line: string }
  | { action: "resume"; kind: "lesson"; lessonId: string; reason: string; line: string }
  | {
      /** More practice, on the page of the lesson that teaches these concepts. */
      action: "review";
      lessonId: string;
      conceptIds: string[];
      purpose: "deepen";
      reason: string;
      line: string;
    }
  | {
      action: "lesson";
      lessonId: string;
      previousLessonId: string | null;
      bridge: boolean;
      reason: string;
      line: string;
      scores: Record<string, number>;
    }
  | { action: "milestone"; capstoneId: string; resume: boolean; reason: string; line: string }
  | { action: "rest"; reason: string; line: string };

export const WEIGHTS = {
  link: 0.35,
  unlock: 0.25,
  balance: 0.2,
  spiral: 0.1,
  readiness: 0.1,
} as const;

const HORIZONTAL = new Set(["revisits", "formalises", "applies", "contrasts"]);
const DAY = 86_400_000;

function listTitles(titles: string[]): string {
  if (titles.length <= 1) return titles[0] ?? "";
  return `${titles.slice(0, -1).join(", ")} and ${titles.at(-1)}`;
}

/** Prerequisites of a lesson: requires edges into its concepts from outside it. */
export function prerequisitesOf(graph: EngineGraph, lesson: EngineLesson): string[] {
  const inside = new Set(lesson.teaches);
  const pre = new Set<string>();
  for (const e of graph.edges) {
    if (e.type === "requires" && inside.has(e.to) && !inside.has(e.from)) pre.add(e.from);
  }
  return [...pre];
}

/** Undirected distances from a set of concepts, over every kind of edge. */
function distancesFrom(graph: EngineGraph, start: string[]): Map<string, number> {
  const neighbours = new Map<string, string[]>();
  for (const e of graph.edges) {
    neighbours.set(e.from, [...(neighbours.get(e.from) ?? []), e.to]);
    neighbours.set(e.to, [...(neighbours.get(e.to) ?? []), e.from]);
  }
  const dist = new Map<string, number>(start.map((s) => [s, 0]));
  const queue = [...start];
  while (queue.length) {
    const c = queue.shift()!;
    for (const n of neighbours.get(c) ?? []) {
      if (!dist.has(n)) {
        dist.set(n, dist.get(c)! + 1);
        queue.push(n);
      }
    }
  }
  return dist;
}

/** The strongest link between two lessons: 1 for requires, 0.8 horizontal, 0.4 two steps, else 0. */
function linkScore(graph: EngineGraph, prev: EngineLesson | null, lesson: EngineLesson): number {
  if (!prev) return 0;
  const a = new Set(prev.teaches);
  const b = new Set(lesson.teaches);
  let best = 0;
  for (const e of graph.edges) {
    const joins = (a.has(e.from) && b.has(e.to)) || (b.has(e.from) && a.has(e.to));
    if (!joins) continue;
    best = Math.max(best, e.type === "requires" ? 1 : HORIZONTAL.has(e.type) ? 0.8 : 0);
  }
  if (best > 0) return best;
  const dist = distancesFrom(graph, prev.teaches);
  return lesson.teaches.some((c) => dist.get(c) === 2) ? 0.4 : 0;
}

function sharesEdge(graph: EngineGraph, prev: EngineLesson, lesson: EngineLesson): boolean {
  const a = new Set(prev.teaches);
  const b = new Set(lesson.teaches);
  return graph.edges.some((e) => (a.has(e.from) && b.has(e.to)) || (b.has(e.from) && a.has(e.to)));
}

const title = (graph: EngineGraph, id: string) => graph.concepts.get(id)?.title ?? id;

/**
 * The capstone a lesson waits for, if any: one that closes a prerequisite of
 * the lesson, is not passed, and does not close the lesson's own concepts
 * (lessons inside a cluster lead up to its capstone, so they never wait).
 */
export function waitingFor(
  graph: EngineGraph,
  s: LearnerSnapshot,
  lesson: EngineLesson,
): EngineCapstone | null {
  const pre = prerequisitesOf(graph, lesson);
  return (
    (graph.capstones ?? []).find(
      (c) =>
        !s.capstones?.get(c.id)?.passed &&
        pre.some((p) => c.closes.includes(p)) &&
        !lesson.teaches.every((t) => c.closes.includes(t)),
    ) ?? null
  );
}

/** Every prerequisite is solid, and no capstone holds the lesson back. */
function open(graph: EngineGraph, s: LearnerSnapshot, lesson: EngineLesson): boolean {
  return (
    prerequisitesOf(graph, lesson).every((p) => isSolid(s.progress.get(p), s.now)) &&
    !waitingFor(graph, s, lesson)
  );
}

/**
 * Days from the last lesson a capstone closes to the capstone (Arnav's spec,
 * "Mini-capstones and capstones"), as in Bedrock: it asks what has been kept,
 * not what was just read. Sooner only when no new lesson can come next.
 */
export const CAPSTONE_AFTER_DAYS = 3;

/**
 * When a capstone settles: three days after the last lesson it closes was
 * finished (or started, if one is not finished yet). Null before any of its
 * lessons has been begun.
 */
export function capstoneSettlesAt(
  graph: EngineGraph,
  s: LearnerSnapshot,
  capstone: EngineCapstone,
): Date | null {
  const closes = new Set(capstone.closes);
  let last = -Infinity;
  for (const lesson of graph.lessons) {
    if (!lesson.teaches.some((c) => closes.has(c))) continue;
    const st = s.lessons.get(lesson.id);
    if (st) last = Math.max(last, (st.completedAt ?? st.startedAt).getTime());
  }
  return last === -Infinity ? null : new Date(last + CAPSTONE_AFTER_DAYS * DAY);
}

/** Three days have passed since the last lesson the capstone closes. */
function settled(graph: EngineGraph, s: LearnerSnapshot, capstone: EngineCapstone): boolean {
  const at = capstoneSettlesAt(graph, s, capstone);
  return !at || at.getTime() <= s.now.getTime();
}

/**
 * A capstone is ready when every concept it closes has passed Practice, and
 * it is neither passed, being graded, nor resting. One under way comes first.
 */
function readyCapstone(
  graph: EngineGraph,
  s: LearnerSnapshot,
  when: (c: EngineCapstone) => boolean = () => true,
): EngineCapstone | null {
  const ready = (graph.capstones ?? []).filter((c) => {
    const st = s.capstones?.get(c.id);
    if (st?.passed || st?.waiting) return false;
    if (st?.restUntil && st.restUntil.getTime() > s.now.getTime()) return false;
    return c.closes.every((id) => !!s.progress.get(id)?.practisedAt);
  });
  return ready.find((c) => s.capstones?.get(c.id)?.started) ?? ready.find((c) => when(c)) ?? null;
}

/** Learn's decision to mark a milestone: pick one up, or open it. */
function milestone(capstone: EngineCapstone, s: LearnerSnapshot, early: boolean): Decision {
  const resume = !!s.capstones?.get(capstone.id)?.started;
  const kind = capstone.kind === "mini" ? "mini-capstone" : "capstone";
  const hours =
    capstone.minutes >= 90
      ? `${Math.round(capstone.minutes / 30) / 2} hours`
      : `${capstone.minutes} minutes`;
  return {
    action: "milestone",
    capstoneId: capstone.id,
    resume,
    reason: resume
      ? `The ${kind} ${capstone.title} is under way.`
      : early
        ? `Every concept ${capstone.title} closes has passed Practice, and no new lesson can come first, so the ${kind} comes now.`
        : `Every concept ${capstone.title} closes has passed Practice, and its last lesson is ${CAPSTONE_AFTER_DAYS} days old, so the ${kind} has unlocked.`,
    line: resume
      ? `${capstone.title}: pick up your ${kind}`
      : `${capstone.title}: the ${kind} has unlocked, about ${hours}`,
  };
}

/**
 * Whether a capstone not yet begun may be: every concept it closes has
 * passed Practice, and either its last lesson is three days old or Learn
 * brings the learner to it now, because no new lesson can come first. One
 * already begun stays open.
 */
export function capstoneMayBegin(
  graph: EngineGraph,
  s: LearnerSnapshot,
  capstoneId: string,
): boolean {
  const capstone = (graph.capstones ?? []).find((c) => c.id === capstoneId);
  if (!capstone) return false;
  if (s.capstones?.get(capstone.id)?.started) return true;
  if (!capstone.closes.every((id) => !!s.progress.get(id)?.practisedAt)) return false;
  if (settled(graph, s, capstone)) return true;
  const next = decide(graph, s);
  return next.action === "milestone" && next.capstoneId === capstone.id;
}

function lastLesson(graph: EngineGraph, s: LearnerSnapshot): EngineLesson | null {
  let best: { lesson: EngineLesson; at: number } | null = null;
  for (const lesson of graph.lessons) {
    const st = s.lessons.get(lesson.id);
    if (!st) continue;
    const at = (st.completedAt ?? st.startedAt).getTime();
    if (!best || at > best.at) best = { lesson, at };
  }
  return best?.lesson ?? null;
}

/** Concepts that would open once this lesson's concepts are mastered. */
function unlocks(graph: EngineGraph, s: LearnerSnapshot, lesson: EngineLesson): string[] {
  const after = new Set(lesson.teaches);
  const opened: string[] = [];
  for (const other of graph.lessons) {
    if (other.id === lesson.id || s.lessons.has(other.id)) continue;
    const pre = prerequisitesOf(graph, other);
    if (pre.length === 0 || !pre.some((p) => after.has(p))) continue;
    if (
      pre.every((p) => after.has(p) || isSolid(s.progress.get(p), s.now)) &&
      !waitingFor(graph, s, other)
    )
      opened.push(...other.teaches);
  }
  return opened;
}

export function decide(graph: EngineGraph, s: LearnerSnapshot): Decision {
  // 1. Finish what is open.
  if (s.openSet) {
    const names = listTitles(s.openSet.conceptIds.map((c) => title(graph, c)));
    return {
      action: "resume",
      kind: "practice",
      setId: s.openSet.id,
      reason: `An open practice set on ${names}.`,
      line: `${names}: finish your practice`,
    };
  }
  for (const lesson of graph.lessons) {
    if (s.lessons.get(lesson.id)?.status === "started") {
      return {
        action: "resume",
        kind: "lesson",
        lessonId: lesson.id,
        reason: `The lesson ${lesson.title} was started and not finished.`,
        line: `${lesson.title}: pick up where you left off`,
      };
    }
  }

  // 2½. A milestone: a capstone under way, or one whose concepts have all passed
  //     Practice once its last lesson is three days old.
  const capstone = readyCapstone(graph, s, (c) => settled(graph, s, c));
  if (capstone) return milestone(capstone, s, false);

  // 3. (Dropped: the five recall questions work on taught ideas not yet past Practice.)
  const taught = graph.lessons.filter((l) => s.lessons.get(l.id)?.status === "completed");
  const needsWork = taught.flatMap((l) => l.teaches).filter((c) => !s.progress.get(c)?.practisedAt);

  // 4. Teach a new lesson.
  const prev = lastLesson(graph, s);
  const candidates = graph.lessons.filter((l) => !s.lessons.has(l.id) && open(graph, s, l));

  if (candidates.length > 0) {
    let pool = candidates;
    let bridge = false;
    if (prev) {
      const linked = candidates.filter((l) => sharesEdge(graph, prev, l));
      if (linked.length > 0) {
        pool = linked;
      } else {
        const dist = distancesFrom(graph, prev.teaches);
        const d = (l: EngineLesson) => Math.min(...l.teaches.map((c) => dist.get(c) ?? Infinity));
        const nearest = Math.min(...candidates.map(d));
        pool = candidates.filter((l) => d(l) === nearest);
        bridge = true;
      }
    }

    const mastered = [...s.progress.entries()].filter(([, p]) => p.practisedAt);
    const bySubject = { mathematics: 0, philosophy: 0 };
    for (const [id] of mastered) {
      const c = graph.concepts.get(id);
      if (c) bySubject[c.subject]++;
    }
    const lagging =
      bySubject.mathematics === bySubject.philosophy
        ? null
        : bySubject.mathematics < bySubject.philosophy
          ? "mathematics"
          : "philosophy";

    const unlockCounts = new Map(pool.map((l) => [l.id, unlocks(graph, s, l).length]));
    const maxUnlock = Math.max(1, ...unlockCounts.values());

    const scored = pool.map((l, order) => {
      const subject = graph.concepts.get(l.teaches[0])?.subject;
      const pre = prerequisitesOf(graph, l);
      const readiness =
        pre.length === 0
          ? 1
          : Math.min(
              ...pre.map((p) => {
                const pr = s.progress.get(p)!;
                const memory =
                  (memoryNow(pr.memory, s.now) - MASTERY.memoryFloor) / (1 - MASTERY.memoryFloor);
                return Math.max(0, Math.min(1, memory));
              }),
            );
      const spiral = graph.edges.some(
        (e) =>
          HORIZONTAL.has(e.type) &&
          l.teaches.includes(e.to) &&
          (() => {
            const p = s.progress.get(e.from);
            return !!p?.practisedAt && s.now.getTime() - p.practisedAt.getTime() >= 7 * DAY;
          })(),
      )
        ? 1
        : 0;
      const parts = {
        link: linkScore(graph, prev, l),
        unlock: (unlockCounts.get(l.id) ?? 0) / maxUnlock,
        balance: lagging === null ? 0.5 : subject === lagging ? 1 : 0,
        spiral,
        readiness,
      };
      const total =
        WEIGHTS.link * parts.link +
        WEIGHTS.unlock * parts.unlock +
        WEIGHTS.balance * parts.balance +
        WEIGHTS.spiral * parts.spiral +
        WEIGHTS.readiness * parts.readiness;
      return { lesson: l, total, order };
    });
    scored.sort((a, b) => b.total - a.total || a.order - b.order);
    const choice = scored[0].lesson;
    const pre = prerequisitesOf(graph, choice);
    const opens = unlocks(graph, s, choice);
    const builds = pre.length
      ? `builds on ${listTitles(pre.map((p) => title(graph, p)))}`
      : "where it all starts";
    const line = opens.length
      ? `${choice.title}: ${builds}, unlocks ${listTitles([...new Set(opens)].map((c) => title(graph, c)))}`
      : `${choice.title}: ${builds}`;
    return {
      action: "lesson",
      lessonId: choice.id,
      previousLessonId: prev?.id ?? null,
      bridge,
      reason: bridge
        ? `No open lesson shares an edge with ${prev!.title}; ${choice.title} is the nearest in the graph.`
        : prev
          ? `${choice.title} links to ${prev.title} and every prerequisite is mastered.`
          : `${choice.title} has no prerequisites.`,
      line,
      scores: Object.fromEntries(
        scored.map((x) => [x.lesson.id, Math.round(x.total * 1000) / 1000]),
      ),
    };
  }

  // 4½. No new lesson can open: a capstone whose concepts have all passed Practice
  //     comes at once, however recent its last lesson.
  const early = readyCapstone(graph, s);
  if (early) return milestone(early, s, true);

  // 5. No new lesson can open: deeper practice. Shaky concepts gate what builds
  //    on them; otherwise the weakest.
  const learnt = taught.flatMap((l) => l.teaches);
  const shaky = learnt.filter((c) => isShaky(s.progress.get(c), s.now));
  const pool = shaky.length > 0 ? shaky : learnt;
  if (
    pool.length > 0 &&
    (needsWork.length > 0 || graph.lessons.some((l) => !s.lessons.has(l.id)))
  ) {
    const strength = (c: string) => {
      const p = s.progress.get(c);
      const t = graph.typical.get(c) ?? { fluency: 0, reasoning: 0 };
      if (!p) return 0;
      return Math.min(
        predictSuccess(p.fluencyTheta, t.fluency),
        predictSuccess(p.reasoningTheta, t.reasoning),
      );
    };
    // The weakest concept, and the next weakest if its lesson teaches it too:
    // the practice sits on that one lesson's page.
    const ranked = [...new Set(pool)].sort((a, b) => strength(a) - strength(b));
    const lesson = graph.lessons.find((l) => l.teaches.includes(ranked[0]))!;
    const weakest = ranked.filter((c) => lesson.teaches.includes(c)).slice(0, 2);
    const names = listTitles(weakest.map((c) => title(graph, c)));
    return {
      action: "review",
      lessonId: lesson.id,
      conceptIds: weakest,
      purpose: "deepen",
      reason: "Nothing new opens until these are stronger.",
      line: `${names}: deeper practice`,
    };
  }

  // 5½. Recalls are due and nothing else is offered: Practise again on a finished
  //     lesson, whose set opens with them. A lesson never recalls its own ideas, so
  //     the lesson is one that does not teach the most overdue idea, the latest
  //     finished first; only when every finished lesson teaches it, that idea's own.
  const overdue = (s.recallDue ?? []).find((c) => graph.concepts.has(c));
  if (overdue) {
    const finished = [...taught].sort(
      (a, b) =>
        (s.lessons.get(b.id)?.completedAt?.getTime() ?? 0) -
        (s.lessons.get(a.id)?.completedAt?.getTime() ?? 0),
    );
    const lesson =
      finished.find((l) => !l.teaches.includes(overdue)) ??
      finished.find((l) => l.teaches.includes(overdue));
    if (lesson) {
      return {
        action: "review",
        lessonId: lesson.id,
        conceptIds: lesson.teaches,
        purpose: "deepen",
        reason: `Recall is due on ${title(graph, overdue)}, and nothing new is open.`,
        line: `${lesson.title}: practise again, with recall on ${title(graph, overdue)}`,
      };
    }
  }

  const remaining = graph.lessons.filter((l) => !s.lessons.has(l.id)).length;
  const grading = (graph.capstones ?? []).find((c) => s.capstones?.get(c.id)?.waiting);
  if (grading) {
    return {
      action: "rest",
      reason: `${grading.title} is being graded.`,
      line: `${grading.title} is being graded. The result is shown when it is ready.`,
    };
  }
  return {
    action: "rest",
    reason: remaining === 0 ? "Every open lesson is learnt." : "Nothing is ready yet.",
    line:
      remaining === 0
        ? "Everything open is learnt. New lessons arrive with the next batch."
        : "Nothing is ready yet. Come back tomorrow.",
  };
}

/**
 * For tests and logs: every requires prerequisite is solid at the moment of
 * choosing, and no capstone the lesson waits for is unpassed.
 */
export function gateHolds(graph: EngineGraph, s: LearnerSnapshot, lessonId: string): boolean {
  const lesson = graph.lessons.find((l) => l.id === lessonId);
  return !!lesson && open(graph, s, lesson);
}
