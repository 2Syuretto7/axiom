import "server-only";
import { attemptedUnits, saveMarkedAttempt } from "@/lib/assess/store";
import type { Caller } from "@/lib/tutor/claude";
import { renderMarkdown } from "@/lib/tutor/render";
import * as tutor from "@/lib/tutor/store";
import { findCourse } from "@/lib/curriculum";
import { units } from "@/lib/units";
import { markFast, readFastResponse, type FastQuestion, type FastResponse } from "./fast";
import { fastSeeds, slowSeeds, writeFast, writeSlow } from "./generate";
import { DAY, nextFast, nextSlow, sessionShape, type Track } from "./spacing";
import * as store from "./store";

// A review session: the fast round (timed questions, each covered until Start is pressed) and
// the slow round (untimed problems worked with the tutor). Sessions are made from the topics
// due, out of questions already written and checked, so no timer ever waits on a model; the
// buffer is topped up after each request.

const key = (course: string, unit: string, track: Track) => `${course}/${unit}/${track}`;
const unitTitle = (course: string, unit: string) => units[course]?.find((u) => u.id === unit)?.title ?? unit;
export const topicLabel = (course: string, unit: string) => `${findCourse(course)?.code ?? course} · ${unitTitle(course, unit)}`;

/** How many checked questions each topic keeps ready. */
const BUFFER: Record<Track, number> = { fast: 2, slow: 1 };

/** The start of today in India Standard Time. */
export function startOfDay(now: Date) {
  const ist = 5.5 * 3_600_000;
  return new Date(Math.floor((now.getTime() + ist) / DAY) * DAY - ist);
}

const md = (s: string) => renderMarkdown(s);
const inline = (s: string) => md(s).replace(/^<p>([\s\S]*)<\/p>\s*$/, "$1");

function showAnswer(q: FastQuestion): string[] {
  if (q.type === "choice") return [];
  const show = (a: string) => {
    const s = a.trim().replace(/^\$|\$$/g, "");
    return q.type === "text" && !/[\\^_{}=<>]/.test(s) ? inline(s) : inline(`$${s}$`);
  };
  return [q.answer, ...q.alsoAccepted.slice(0, 2)].filter((a) => a.trim()).map(show);
}

export type FastView = {
  id: string;
  from: string;
  seconds: number;
  state: "covered" | "started" | "answered";
  question: { type: FastQuestion["type"]; html: string; options: string[] } | null;
  /** Milliseconds left on the timer, when started. */
  left: number | null;
  result: { right: boolean; response: FastResponse | null; rightOption: number; answers: string[]; why: string } | null;
};

export type SlowView = {
  id: string;
  from: string;
  html: string;
  lessonId: string;
  questionId: string;
  state: "open" | "solved" | "unsolved";
  hintLevel: number | null;
  solution: string | null;
};

export type SessionView = {
  fast: FastView[];
  slow: SlowView[];
  /** Topics due whose questions are still being written. */
  preparing: number;
  topics: number;
  nextDue: string | null;
};

export function fastQuestionView(q: FastQuestion) {
  return { type: q.type, html: md(q.prompt), options: q.options.map(inline) };
}

export function fastResultView(item: store.Item) {
  const q = item.body as FastQuestion;
  return { right: Boolean(item.right), response: item.response, rightOption: q.right, answers: showAnswer(q), why: md(q.why) };
}

function fastView(item: store.Item, now: Date): FastView {
  const q = item.body as FastQuestion;
  const base = { id: item.id, from: topicLabel(item.course, item.unit), seconds: q.seconds };
  if (item.status === "assigned") return { ...base, state: "covered", question: null, left: null, result: null };
  if (item.status === "started") {
    return { ...base, state: "started", question: fastQuestionView(q), left: Math.max(0, item.deadlineAt!.getTime() - now.getTime()), result: null };
  }
  return { ...base, state: "answered", question: fastQuestionView(q), left: null, result: fastResultView(item) };
}

function slowView(item: store.Item): SlowView {
  const body = item.body as store.SlowBody;
  const place = store.reviewPlace(item);
  const done = item.status === "answered" || item.status === "closed";
  return {
    id: item.id,
    from: topicLabel(item.course, item.unit),
    html: md(body.prompt),
    ...place,
    state: !done ? "open" : item.right ? "solved" : "unsolved",
    hintLevel: item.hintLevel,
    solution: done ? md(body.solution) : null,
  };
}

/** Units whose quiz has been sat and that have something to model review questions on. */
async function eligibleUnits() {
  const sat = await attemptedUnits();
  return [...sat].flatMap((k) => {
    const [course, unit] = k.split("/");
    return fastSeeds(course, unit).length || slowSeeds(course, unit).length ? [{ course, unit }] : [];
  });
}

const hasSeeds = (t: { course: string; unit: string; track: Track }) =>
  (t.track === "fast" ? fastSeeds(t.course, t.unit) : slowSeeds(t.course, t.unit)).length > 0;

/** A slow problem's tutor conversation, made once with its question and checked key. */
async function prepareTutor(item: store.Item) {
  const body = item.body as store.SlowBody;
  const conv = await tutor.openConversation(store.reviewPlace(item), body.prompt);
  // Solved with the tutor while this page was away: record it now.
  if (conv.solved) {
    await store.finishSlow(item.id, true, conv.hintLevel);
    await closeIfDone(item.course, item.unit, "slow");
    return true;
  }
  if (!conv.key) {
    await tutor.setKey(conv.id, {
      answer: body.answer,
      alsoAccepted: body.alsoAccepted,
      kind: body.kind,
      solution: body.solution,
      source: "tutor",
      confident: true,
    });
  }
  return false;
}

/** Closes a topic's session once every item in it is answered, and spaces the topic. */
async function closeIfDone(course: string, unit: string, track: Track) {
  const open = await store.openItems(course, unit, track);
  if (!open.length || open.some((i) => i.status !== "answered")) return;
  if (!(await store.closeItems(open.map((i) => i.id)))) return;
  const box = await store.topicBox(course, unit, track);
  const next =
    track === "fast"
      ? nextFast(box, open.every((i) => i.right))
      : nextSlow(box, { solved: open.every((i) => i.right), hintLevel: Math.max(0, ...open.map((i) => i.hintLevel ?? 0)) });
  await store.scheduleTopic(course, unit, track, next);
  const score = open.filter((i) => i.right).length;
  await saveMarkedAttempt({
    kind: "review",
    course,
    assessment: unit,
    answers: open.map((i) => ({
      questionId: `review/${i.id}`,
      response: null,
      marks: i.right ? 1 : 0,
      maxMarks: 1,
      status: "marked" as const,
    })),
    score,
    maxScore: open.length,
    passed: null,
  });
}

type Due = { course: string; unit: string; track: Track; open: number };

/** The topics in today's session, in order: those already under way, then the most overdue. */
function dueTopics(topics: store.Topic[], items: store.Item[], now: Date) {
  const openBy = new Map<string, number>();
  for (const i of items) if (i.status !== "closed") openBy.set(key(i.course, i.unit, i.track), (openBy.get(key(i.course, i.unit, i.track)) ?? 0) + 1);
  const due = (track: Track): Due[] =>
    topics
      .filter((t) => t.track === track && hasSeeds(t))
      .map((t) => ({ ...t, open: openBy.get(key(t.course, t.unit, track)) ?? 0 }))
      .filter((t) => t.open > 0 || t.dueAt <= now)
      .sort((a, b) => b.open - a.open || a.dueAt.getTime() - b.dueAt.getTime())
      .map(({ course, unit, track, open }) => ({ course, unit, track, open }));
  const fast = due("fast");
  const slow = due("slow");
  const shape = sessionShape(fast.length, slow.length);
  return { fast: fast.slice(0, shape.fastTopics), slow: slow.slice(0, shape.slowProblems), shape };
}

/** Today's session: made from the buffer, with what still needs writing. */
export async function loadSession(now = new Date()): Promise<{ view: SessionView; needs: Due[] }> {
  const eligible = await eligibleUnits();
  await store.addTopics(eligible, true);
  await store.expireStarted();

  let topics = await store.loadTopics();
  let items = await store.sessionItems(startOfDay(now));
  for (const t of new Set(items.filter((i) => i.status === "answered").map((i) => key(i.course, i.unit, i.track)))) {
    const [course, unit, track] = t.split("/");
    await closeIfDone(course, unit, track as Track);
  }
  topics = await store.loadTopics();
  items = await store.sessionItems(startOfDay(now));

  const { fast, slow, shape } = dueTopics(topics, items, now);
  let assigned = 0;
  for (const t of fast) if (!t.open) assigned += await store.assign(t.course, t.unit, "fast", shape.perTopic);
  for (const t of slow) if (!t.open) assigned += await store.assign(t.course, t.unit, "slow", 1);
  if (assigned) items = await store.sessionItems(startOfDay(now));
  let recorded = false;
  for (const i of items) if (i.track === "slow" && i.status === "assigned") recorded = (await prepareTutor(i)) || recorded;
  if (recorded) items = await store.sessionItems(startOfDay(now));

  const inSession = new Set(items.map((i) => key(i.course, i.unit, i.track)));
  const preparing = [...fast, ...slow].filter((t) => !inSession.has(key(t.course, t.unit, t.track))).length;

  // Keep a small buffer for topics due now or within two days.
  const [counts, writing] = await Promise.all([store.readyCounts(), store.writingNow()]);
  const soon = new Date(now.getTime() + 2 * DAY);
  const needs = topics
    .filter((t) => t.dueAt <= soon && hasSeeds(t))
    .map((t) => ({ course: t.course, unit: t.unit, track: t.track, open: 0 }))
    .filter((t) => (counts.get(key(t.course, t.unit, t.track)) ?? 0) < BUFFER[t.track] && !writing.has(key(t.course, t.unit, t.track)));
  // Due topics first, then fast before slow.
  const isDue = (t: Due) => [...fast, ...slow].some((x) => key(x.course, x.unit, x.track) === key(t.course, t.unit, t.track));
  needs.sort((a, b) => Number(isDue(b)) - Number(isDue(a)) || (a.track === b.track ? 0 : a.track === "fast" ? -1 : 1));

  const later = topics.filter((t) => t.dueAt > now && hasSeeds(t)).sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());
  return {
    view: {
      fast: items.filter((i) => i.track === "fast").map((i) => fastView(i, now)),
      slow: items.filter((i) => i.track === "slow").map(slowView),
      preparing,
      topics: new Set(topics.map((t) => `${t.course}/${t.unit}`)).size,
      nextDue: later[0]?.dueAt.toISOString() ?? null,
    },
    needs,
  };
}

/** Writes questions for topics short of their buffer, a few topics per request. */
export async function topUp(call: Caller, needs: Due[], limit = 4) {
  for (const t of needs.slice(0, limit)) {
    if (!(await store.claimWriting(t.course, t.unit, t.track))) continue;
    try {
      for (let round = 0; round < 3; round++) {
        const have = (await store.readyCounts()).get(key(t.course, t.unit, t.track)) ?? 0;
        if (have >= BUFFER[t.track]) break;
        const used = await store.writtenPrompts(t.course, t.unit, t.track);
        if (t.track === "fast") {
          const out = await writeFast(call, t, used);
          if (!out) break;
          for (const it of out.items) {
            await store.saveItem({ track: "fast", course: t.course, unit: t.unit, seed: out.seed, lessonId: null, fingerprint: it.fingerprint, body: it.body, rejected: it.rejected });
          }
        } else {
          const out = await writeSlow(call, t, used);
          if (!out) break;
          await store.saveItem({
            track: "slow",
            course: t.course,
            unit: t.unit,
            seed: out.seed,
            lessonId: out.lessonId,
            fingerprint: out.item.fingerprint,
            body: out.item.body,
            rejected: out.item.rejected,
          });
        }
      }
    } catch (error) {
      console.error("review writing failed:", error instanceof Error ? error.name : "unknown");
    } finally {
      await store.releaseWriting(t.course, t.unit, t.track);
    }
  }
}

/** Presses Start: the question, and the time left, only now. */
export async function startFast(id: string, now = new Date()) {
  const item = await store.startItem(id);
  if (!item) {
    const existing = await store.loadItem(id);
    if (existing?.status === "started") return fastView(existing, now);
    return null;
  }
  return fastView(item, now);
}

/** Marks a fast answer at once, as it stands when handed in or when time ran out. */
export async function answerFast(id: string, raw: unknown) {
  const item = await store.loadItem(id);
  if (!item || item.track !== "fast") return { error: "No such question." as const };
  const q = item.body as FastQuestion;
  const response = raw === null ? null : readFastResponse(q, raw);
  if (raw !== null && !response) return { error: "That answer could not be read." as const };
  const saved = await store.answerItem(id, response, markFast(q, response));
  let final = saved;
  if (!saved) {
    // Already answered, or too late: the timer ran out on the server.
    await store.expireStarted();
    final = await store.loadItem(id);
    if (!final || (final.status !== "answered" && final.status !== "closed")) return { error: "This question has not been started." as const };
  }
  await closeIfDone(item.course, item.unit, "fast");
  return { result: fastResultView(final!) };
}

/** A slow problem: solved (the tutor's check of the working says so), or given up. */
export async function finishSlowProblem(id: string, action: "check" | "give_up") {
  const item = await store.loadItem(id);
  if (!item || item.track !== "slow") return null;
  const conv = await tutor.findConversation(store.reviewPlace(item));
  if (item.status === "assigned") {
    if (action === "check" && !conv?.solved) return slowView(item);
    const solved = action === "check";
    await store.finishSlow(id, solved, conv?.hintLevel ?? 0);
    // Given up, the solution is shown, so the tutor may now discuss it freely.
    if (!solved && conv) await tutor.markSolved(conv.id);
    await closeIfDone(item.course, item.unit, "slow");
  }
  const after = await store.loadItem(id);
  return after ? slowView(after) : null;
}

/** For the study plan: how many review questions today's session still holds. */
export async function reviewDueCount(now = new Date()): Promise<number> {
  const [topics, items] = await Promise.all([store.loadTopics(), store.sessionItems(startOfDay(now))]);
  const { fast, slow, shape } = dueTopics(topics, items, now);
  const waiting = (t: Due) =>
    t.open ? items.filter((i) => i.status !== "closed" && i.status !== "answered" && key(i.course, i.unit, i.track) === key(t.course, t.unit, t.track)).length : 0;
  return (
    fast.reduce((n, t) => n + (t.open ? waiting(t) : shape.perTopic), 0) + slow.reduce((n, t) => n + (t.open ? waiting(t) : 1), 0)
  );
}

export { readFastResponse };
