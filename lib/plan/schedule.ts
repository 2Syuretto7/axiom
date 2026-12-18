import type { Catalogue, PlanLesson } from "./catalogue";

// The study planner. Given what has been done, it says what today's session is: due review first,
// then one piece of work from one of two courses run side by side, chosen by the day of the week.
// It is a pure function of the records and the date, so the same day always gives the same plan.
//
// - Order. A lesson is ready when the lesson before it in its unit is finished and every lesson in
//   its front matter's `needs` is finished, and, for a need in another unit, that unit is complete
//   (its quiz passed, or every lesson finished if it has no quiz). Units inside a course go in any
//   order the needs allow; on finishing one, the planner prefers a unit that does not build on it,
//   so separate strands take turns.
// - Two courses. The main course is the one with the longest chain of work still ahead of it
//   (estimated minutes along the needs); the companion is the next. A new course waits while two
//   others under way have work ready. Main on Monday, Tuesday and
//   Thursday, companion on Wednesday and Friday, stretch problems on Saturday, rest on Sunday.
// - Gates. A unit whose lessons are all finished asks for its quiz. A failed quiz is retaken two
//   days later; meanwhile its missed questions come back in review.
// - Rhythm. Every eighth week has no new lessons: review, stretch problems, quiz retakes and any
//   course exam that is due. A course's exam waits for the next such week.

export const IST_OFFSET_MINUTES = 330;
const DAY = 86_400_000;

/** Days since 1 January 1970 in India Standard Time. */
export function dayNumber(at: Date): number {
  return Math.floor((at.getTime() + IST_OFFSET_MINUTES * 60_000) / DAY);
}

export const dayKey = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);

/** 0 is Sunday. Day 0 was a Thursday. */
export const weekday = (day: number) => (day + 4) % 7;

/** The Monday on or before a day. */
export const mondayOf = (day: number) => day - ((weekday(day) + 6) % 7);

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
type Slot = "rest" | "main" | "companion" | "problems";
const SLOTS: Slot[] = ["rest", "main", "main", "companion", "main", "companion", "problems"];

export const RETAKE_DAYS = 2;
export const CYCLE_WEEKS = 8;

export type Records = {
  /** Finished lessons, with when. */
  finished: Map<string, Date>;
  /** Each unit's quiz record, by unit id. */
  quizzes: Map<string, { passed: boolean; lastAt: Date }>;
  /** Each course's exam record. `open` is an exam started and not yet handed in. */
  exams: Map<string, { passed: boolean; lastAt: Date | null; open: boolean }>;
  /** Review questions due now. */
  reviewDue: number;
  /** When a review was last handed in. */
  lastReviewAt: Date | null;
  /** Planner marks, as "<day>/<kind>/<ref>", for work that has no other record (stretch problems). */
  marks: Set<string>;
  /** The day number of the plan's first Monday. */
  start: number;
};

export type StepKind = "review" | "lesson" | "quiz" | "exam" | "problems";

export type Step = {
  kind: StepKind;
  label: string;
  href: string;
  done: boolean;
  course?: string;
  /** The lesson, for lesson and problems steps; the unit, for quizzes. */
  ref?: string;
};

export type Today = {
  day: string;
  weekday: string;
  /** Week of the plan, from 1. */
  week: number;
  /** A week with no new lessons. */
  consolidation: boolean;
  rest: boolean;
  steps: Step[];
  /** The first step not done, if any. */
  next: Step | null;
  /** When today is done or a rest day: more work, if wanted. */
  keepGoing: Step | null;
  /** One line for the home page. */
  line: string;
  /** Tomorrow's work, in a few words. */
  tomorrow: string;
  main: string | null;
  companion: string | null;
  pace: { doneMinutes: number; totalMinutes: number; weeksLeft: number | null };
};

// The chain of work after each lesson, in minutes, for choosing which course leads.

const chains = new WeakMap<Catalogue, Map<string, number>>();

function chainMinutes(cat: Catalogue): Map<string, number> {
  const known = chains.get(cat);
  if (known) return known;
  const after = new Map<string, string[]>();
  const link = (from: string, to: string) => after.set(from, [...(after.get(from) ?? []), to]);
  for (const l of cat.lessons.values()) {
    for (const n of l.needs) link(n, l.id);
    const next = cat.units.get(l.unit)?.lessons[l.index + 1];
    if (next) link(l.id, next);
  }
  const memo = new Map<string, number>();
  const visit = (id: string, depth: number): number => {
    if (memo.has(id)) return memo.get(id)!;
    if (depth > 2000) return 0;
    const own = cat.lessons.get(id)?.minutes ?? 60;
    const rest = Math.max(0, ...(after.get(id) ?? []).map((x) => visit(x, depth + 1)));
    memo.set(id, own + rest);
    return own + rest;
  };
  for (const id of cat.lessons.keys()) visit(id, 0);
  chains.set(cat, memo);
  return memo;
}

type Item =
  | { kind: "lesson"; lesson: PlanLesson }
  | { kind: "quiz"; course: string; unit: string };

class Planner {
  readonly chain: Map<string, number>;
  constructor(
    readonly cat: Catalogue,
    readonly rec: Records,
    readonly today: number,
  ) {
    this.chain = chainMinutes(cat);
  }

  finished = (id: string) => this.rec.finished.has(id);

  lessonsDone(unitId: string): boolean {
    const unit = this.cat.units.get(unitId);
    return !!unit && unit.lessons.every((id) => this.cat.lessons.has(id) && this.finished(id));
  }

  unitComplete(unitId: string): boolean {
    const unit = this.cat.units.get(unitId);
    if (!unit || !this.lessonsDone(unitId)) return false;
    return !unit.quiz || !!this.rec.quizzes.get(unitId)?.passed;
  }

  needMet(lesson: PlanLesson, need: string): boolean {
    const unit = this.cat.planned.get(need);
    if (!unit) return true;
    if (!this.cat.lessons.has(need) || !this.finished(need)) return false;
    return unit === lesson.unit || this.unitComplete(unit);
  }

  ready(lesson: PlanLesson): boolean {
    if (this.finished(lesson.id)) return false;
    const unit = this.cat.units.get(lesson.unit)!;
    if (lesson.index > 0 && !this.finished(unit.lessons[lesson.index - 1])) return false;
    return lesson.needs.every((n) => this.needMet(lesson, n));
  }

  courseUnits(course: string) {
    return this.cat.unitOrder.filter((u) => this.cat.units.get(u)!.course === course);
  }

  /** A quiz the course is ready to sit, honouring the wait after a failure. */
  quizDue(course: string, day = this.today): string | null {
    for (const u of this.courseUnits(course)) {
      const unit = this.cat.units.get(u)!;
      if (!unit.quiz || !this.lessonsDone(u)) continue;
      const record = this.rec.quizzes.get(u);
      if (record?.passed) continue;
      if (record && dayNumber(record.lastAt) + RETAKE_DAYS > day) continue;
      return u;
    }
    return null;
  }

  /** The course's next piece of work: a due quiz, the open unit's next lesson, or a new unit. */
  courseItem(course: string, allowLessons = true): Item | null {
    const quiz = this.quizDue(course);
    if (quiz) return { kind: "quiz", course, unit: quiz };
    if (!allowLessons) return null;
    const units = this.courseUnits(course);
    const nextOf = (u: string) => {
      const unit = this.cat.units.get(u)!;
      const id = unit.lessons.find((l) => !this.finished(l));
      const lesson = id ? this.cat.lessons.get(id) : undefined;
      return lesson && this.ready(lesson) ? lesson : null;
    };
    const byChain = (a: PlanLesson, b: PlanLesson) => (this.chain.get(b.id) ?? 0) - (this.chain.get(a.id) ?? 0);

    const open = units
      .filter((u) => this.cat.units.get(u)!.lessons.some((l) => this.finished(l)))
      .map(nextOf)
      .filter((l): l is PlanLesson => !!l)
      .sort(byChain);
    if (open.length) return { kind: "lesson", lesson: open[0] };

    const fresh = units
      .filter((u) => !this.cat.units.get(u)!.lessons.some((l) => this.finished(l)))
      .map(nextOf)
      .filter((l): l is PlanLesson => !!l)
      .sort(byChain);
    if (!fresh.length) return null;
    const last = this.lastUnit(course);
    if (last) {
      const lastLessons = new Set(this.cat.units.get(last)!.lessons);
      const apart = fresh.filter((first) => {
        const unit = this.cat.units.get(first.unit)!;
        return !unit.lessons.some((id) => this.cat.lessons.get(id)?.needs.some((n) => lastLessons.has(n)));
      });
      if (apart.length) return { kind: "lesson", lesson: apart[0] };
    }
    return { kind: "lesson", lesson: fresh[0] };
  }

  lastUnit(course: string): string | null {
    let best: { unit: string; at: number } | null = null;
    for (const [id, at] of this.rec.finished) {
      const lesson = this.cat.lessons.get(id);
      if (lesson?.course !== course) continue;
      if (!best || at.getTime() > best.at) best = { unit: lesson.unit, at: at.getTime() };
    }
    return best?.unit ?? null;
  }

  /** Courses with work available, the one with the longest chain ahead first. */
  streams(allowLessons = true): { course: string; item: Item }[] {
    const lead = new Map<string, number>();
    for (const l of this.cat.lessons.values()) {
      if (this.finished(l.id)) continue;
      lead.set(l.course, Math.max(lead.get(l.course) ?? 0, this.chain.get(l.id) ?? 0));
    }
    const courses = [...new Set([...this.cat.unitOrder].map((u) => this.cat.units.get(u)!.course))];
    const open = courses
      .map((course) => ({ course, item: this.courseItem(course, allowLessons) }))
      .filter((s): s is { course: string; item: Item } => !!s.item);
    // Two courses at a time: a new course waits while two that are under way have work ready.
    const started = (course: string) =>
      [...this.rec.finished.keys()].some((id) => this.cat.lessons.get(id)?.course === course);
    const going = open.filter((s) => started(s.course));
    return (going.length >= 2 ? going : open).sort((a, b) => (lead.get(b.course) ?? 0) - (lead.get(a.course) ?? 0));
  }

  examsDue(): string[] {
    return [...this.cat.exams].filter((course) => {
      const record = this.rec.exams.get(course);
      if (record?.passed) return false;
      return this.courseUnits(course).every((u) => this.unitComplete(u));
    });
  }

  /** Finished lessons with stretch problems from the last eight weeks, oldest first. */
  recentStretch(): PlanLesson[] {
    const since = this.today - CYCLE_WEEKS * 7;
    return [...this.rec.finished.entries()]
      .filter(([id, at]) => this.cat.lessons.get(id)?.stretch && dayNumber(at) >= since)
      .sort((a, b) => a[1].getTime() - b[1].getTime())
      .map(([id]) => this.cat.lessons.get(id)!);
  }

  step(item: Item): Step {
    if (item.kind === "quiz") {
      const unit = this.cat.units.get(item.unit)!;
      const record = this.rec.quizzes.get(item.unit);
      return {
        kind: "quiz",
        course: item.course,
        ref: item.unit,
        label: `${item.course} unit quiz: ${unit.title}${record ? " (retake)" : ""}`,
        href: `/courses/${item.course}/quiz/${item.unit}`,
        done: !!record && dayNumber(record.lastAt) === this.today,
      };
    }
    const l = item.lesson;
    return {
      kind: "lesson",
      course: l.course,
      ref: l.id,
      label: `${l.course} · ${l.title}`,
      href: `/courses/${l.course}/${l.id}`,
      done: false,
    };
  }

  problems(): Step | null {
    const list = this.recentStretch();
    if (!list.length) return null;
    const lesson = list[this.today % list.length];
    return {
      kind: "problems",
      course: lesson.course,
      ref: lesson.id,
      label: `Stretch problems from ${lesson.course} · ${lesson.title}`,
      href: `/courses/${lesson.course}/${lesson.id}#stretch`,
      done: this.rec.marks.has(`${dayKey(this.today)}/problems/${lesson.id}`),
    };
  }

  /** Work done today on lessons, quizzes or exams. */
  workedToday(): boolean {
    const t = this.today;
    for (const at of this.rec.finished.values()) if (dayNumber(at) === t) return true;
    for (const q of this.rec.quizzes.values()) if (dayNumber(q.lastAt) === t) return true;
    for (const e of this.rec.exams.values()) if (e.lastAt && dayNumber(e.lastAt) === t) return true;
    return false;
  }
}

function weekOf(rec: Records, day: number) {
  const index = Math.max(0, Math.floor((day - rec.start) / 7));
  return { week: index + 1, consolidation: index % CYCLE_WEEKS === CYCLE_WEEKS - 1 };
}

/** The work a day holds, without review, for the tomorrow line. */
function dayWork(p: Planner, day: number): Step[] {
  const { consolidation } = weekOf(p.rec, day);
  const slot = SLOTS[weekday(day)];
  if (slot === "rest") return [];
  const steps: Step[] = [];
  for (const [course, exam] of p.rec.exams) {
    if (exam.open) steps.push(examStep(p, course));
  }
  if (consolidation) {
    for (const course of p.examsDue()) if (!steps.some((s) => s.course === course && s.kind === "exam")) steps.push(examStep(p, course));
    const quizzes = p.streams(false);
    if (quizzes.length) steps.push(p.step(quizzes[0].item));
    const problems = p.problems();
    if (problems) steps.push(problems);
    return steps;
  }
  const streams = p.streams();
  const main = streams[0];
  const companion = streams[1];
  if (slot === "problems") {
    const problems = p.problems();
    if (problems) {
      steps.push(problems);
      return steps;
    }
  }
  const chosen = slot === "companion" ? (companion ?? main) : (main ?? companion);
  if (chosen) steps.push(p.step(chosen.item));
  return steps;
}

function examStep(p: Planner, course: string): Step {
  const record = p.rec.exams.get(course);
  return {
    kind: "exam",
    course,
    ref: course,
    label: `${course} course exam: ${p.cat.courseTitles.get(course) ?? course}${record?.open ? " (in progress)" : ""}`,
    href: `/courses/${course}/exam`,
    done: !!record && !record.open && !!record.lastAt && dayNumber(record.lastAt) === p.today,
  };
}

// "Stretch problems" becomes "stretch problems" mid-sentence; a course code such as "C0.1" stays.
const lower = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

export function planDay(cat: Catalogue, rec: Records, now: Date): Today {
  const today = dayNumber(now);
  const p = new Planner(cat, rec, today);
  const { week, consolidation } = weekOf(rec, today);
  const rest = SLOTS[weekday(today)] === "rest";
  const streams = p.streams();

  const steps: Step[] = [];
  const reviewedToday = !!rec.lastReviewAt && dayNumber(rec.lastReviewAt) === today;
  if (!rest && (rec.reviewDue > 0 || reviewedToday)) {
    steps.push({
      kind: "review",
      label: rec.reviewDue > 0 ? `${rec.reviewDue} review question${rec.reviewDue === 1 ? "" : "s"}` : "Review",
      href: "/review",
      done: rec.reviewDue === 0,
    });
  }
  const work = dayWork(p, today);
  // A lesson step is done once any work was handed in or finished today: one lesson a day is the pace.
  const worked = p.workedToday();
  for (const s of work) steps.push(s.kind === "lesson" ? { ...s, done: worked } : s);
  // An exam already open comes first, whatever the day.
  const inProgress = (s: Step) => Number(s.kind === "exam" && !!rec.exams.get(s.course ?? "")?.open);
  steps.sort((a, b) => inProgress(b) - inProgress(a));

  const next = steps.find((s) => !s.done) ?? null;
  // More work when today is done: the main course's next piece, but never a new lesson in a review week.
  const more = consolidation ? p.streams(false) : streams;
  const keepGoing = next || !more.length ? null : p.step(more[0].item);

  const tomorrowWork = dayWork(new Planner(cat, rec, today + 1), today + 1);
  const tomorrow =
    SLOTS[weekday(today + 1)] === "rest"
      ? "rest"
      : tomorrowWork.length
        ? tomorrowWork.map((s) => s.label).join(", then ")
        : "review";

  let line: string;
  if (rest) line = `${WEEKDAYS[weekday(today)]} is a rest day. Tomorrow: ${lower(tomorrow)}.`;
  else if (next) {
    const todo = steps.filter((s) => !s.done).map((s, i) => (i === 0 ? s.label : lower(s.label)));
    line = `${consolidation ? "Review week. " : ""}Today: ${todo.join(", then ")}.`;
  } else if (steps.length) line = `Done for today. Tomorrow: ${lower(tomorrow)}.`;
  else if (!streams.length) line = "Nothing is ready yet: the next lessons are still being written.";
  else line = `${consolidation ? "Review week: no new lessons. " : ""}Nothing is due today. Tomorrow: ${lower(tomorrow)}.`;

  // Pace, from the minutes of finished lessons per week since the first one.
  let doneMinutes = 0;
  let totalMinutes = 0;
  let first = Infinity;
  for (const l of cat.lessons.values()) {
    totalMinutes += l.minutes;
    const at = rec.finished.get(l.id);
    if (at) {
      doneMinutes += l.minutes;
      first = Math.min(first, dayNumber(at));
    }
  }
  const weeks = (today - first + 1) / 7;
  const weeksLeft = weeks >= 2 && doneMinutes > 0 ? Math.ceil((totalMinutes - doneMinutes) / (doneMinutes / weeks)) : null;

  return {
    day: dayKey(today),
    weekday: WEEKDAYS[weekday(today)],
    week,
    consolidation,
    rest,
    steps,
    next,
    keepGoing,
    line,
    tomorrow,
    main: streams[0]?.course ?? null,
    companion: streams[1]?.course ?? null,
    pace: { doneMinutes, totalMinutes, weeksLeft },
  };
}
