/**
 * The Learn engine: what one press of Learn does. A pure function of the
 * concept graph and the learner's state, so it can be tested on thousands of
 * simulated learners.
 *
 *  1. Finish what is open: a practice set, then an unfinished lesson.
 *  2. Warm up: if reviews are due, a short set of recall questions.
 *  2½. Mark milestones: a mini-capstone or capstone whose concepts are all
 *     mastered comes next, until it is passed. Lessons beyond a cluster
 *     wait for the capstone that closes it.
 *  3. Teach: a new lesson whose every prerequisite is mastered and still
 *     remembered (the hard gate), preferring one that shares an edge with
 *     the previous lesson (the strong rule), at most two a day by default.
 *  4. Otherwise practise: first what was just taught and is not yet
 *     mastered, then deeper practice on the weakest concepts.
 *  5. Rest, when nothing is left.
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
  newLessonsToday: number;
  dailyNewLessons: number;
  /** Time spent on recall warm-ups today, in minutes. */
  warmUpMinutesToday?: number;
  /** Capstones the learner has begun. */
  capstones?: Map<string, CapstoneStanding>;
};

export type Decision =
  | { action: "resume"; kind: "practice"; setId: string; reason: string; line: string }
  | { action: "resume"; kind: "lesson"; lessonId: string; reason: string; line: string }
  | {
      action: "review";
      conceptIds: string[];
      purpose: "recall" | "mastery" | "deepen";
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

/** After this many practice sets without mastery, Learn lets the learner move on elsewhere. */
export const MAX_SETS_BEFORE_MOVING_ON = 3;
/** Concepts in one warm-up. */
export const WARM_UP_CONCEPTS = 4;
/** Recall stays a warm-up: about this many minutes a day, then the day moves on. */
export const WARM_UP_MINUTES_PER_DAY = 15;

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

/** A capstone is ready when every concept it closes is mastered, and it is neither passed, being graded, nor resting. */
function readyCapstone(graph: EngineGraph, s: LearnerSnapshot): EngineCapstone | null {
  return (
    (graph.capstones ?? []).find((c) => {
      const st = s.capstones?.get(c.id);
      if (st?.passed || st?.waiting) return false;
      if (st?.restUntil && st.restUntil.getTime() > s.now.getTime()) return false;
      return c.closes.every((id) => !!s.progress.get(id)?.masteredAt);
    }) ?? null
  );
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

  // 2. Warm up with due reviews: the most faded first, weighted by how much
  //    builds on them, up to the day's warm-up time.
  const dependents = (id: string) =>
    graph.edges.filter((e) => e.type === "requires" && e.from === id).length;
  const urgency = (id: string, p: ConceptProgress) =>
    (1 - memoryNow(p.memory, s.now)) * (1 + Math.log1p(dependents(id)) / 2);
  const due = [...s.progress.entries()]
    .filter(
      ([id, p]) =>
        graph.concepts.has(id) && p.masteredAt && memoryNow(p.memory, s.now) <= MASTERY.reviewAt,
    )
    .sort((a, b) => urgency(b[0], b[1]) - urgency(a[0], a[1]))
    .slice(0, WARM_UP_CONCEPTS)
    .map(([id]) => id);
  if (due.length > 0 && (s.warmUpMinutesToday ?? 0) < WARM_UP_MINUTES_PER_DAY) {
    const names = listTitles(due.map((c) => title(graph, c)));
    return {
      action: "review",
      conceptIds: due,
      purpose: "recall",
      reason: `Reviews are due: ${names}.`,
      line: `Warm-up: ${names} ${due.length === 1 ? "is" : "are"} due for recall`,
    };
  }

  // 2½. A milestone: a capstone whose concepts are all mastered comes next.
  const capstone = readyCapstone(graph, s);
  if (capstone) {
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
        : `Every concept ${capstone.title} closes is mastered, so the ${kind} has unlocked.`,
      line: resume
        ? `${capstone.title}: pick up your ${kind}`
        : `${capstone.title}: the ${kind} has unlocked, about ${hours}`,
    };
  }

  // 3. A taught concept that is not yet mastered comes before anything new,
  //    unless it has already had several practice sets.
  const taught = graph.lessons.filter((l) => s.lessons.get(l.id)?.status === "completed");
  const needsWork = taught.flatMap((l) => l.teaches).filter((c) => !s.progress.get(c)?.masteredAt);
  const stuckOn = needsWork.filter(
    (c) => (s.setsByConcept.get(c) ?? 0) < MAX_SETS_BEFORE_MOVING_ON,
  );
  if (stuckOn.length > 0) {
    const c = stuckOn[stuckOn.length - 1];
    return {
      action: "review",
      conceptIds: [c],
      purpose: "mastery",
      reason: `${title(graph, c)} is taught but not yet mastered.`,
      line: `${title(graph, c)}: a little more practice to make it solid`,
    };
  }

  // 4. Teach a new lesson.
  const prev = lastLesson(graph, s);
  const candidates = graph.lessons.filter((l) => !s.lessons.has(l.id) && open(graph, s, l));
  const paceLeft = s.newLessonsToday < s.dailyNewLessons;

  if (candidates.length > 0 && paceLeft) {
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

    const mastered = [...s.progress.entries()].filter(([, p]) => p.masteredAt);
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
            return !!p?.masteredAt && s.now.getTime() - p.masteredAt.getTime() >= 7 * DAY;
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

  // 5. Practise. Shaky concepts gate what builds on them; otherwise the weakest.
  const learnt = taught.flatMap((l) => l.teaches);
  const shaky = learnt.filter((c) => isShaky(s.progress.get(c), s.now));
  const pool = shaky.length > 0 ? shaky : learnt;
  if (
    pool.length > 0 &&
    (candidates.length > 0 ||
      needsWork.length > 0 ||
      graph.lessons.some((l) => !s.lessons.has(l.id)))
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
    const weakest = [...new Set(pool)].sort((a, b) => strength(a) - strength(b)).slice(0, 2);
    const names = listTitles(weakest.map((c) => title(graph, c)));
    const why = !paceLeft
      ? "Two new lessons today is the pace; deeper practice until tomorrow."
      : "Nothing new opens until these are stronger.";
    return {
      action: "review",
      conceptIds: weakest,
      purpose: "deepen",
      reason: why,
      line: `${names}: deeper practice`,
    };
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
