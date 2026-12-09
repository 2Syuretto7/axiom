/**
 * A lesson's practice, set into the lesson itself. Five recall questions on
 * earlier ideas open it, at the top of the page (lib/learn/review.ts). Then
 * each of the lesson's own questions appears just after the section that
 * teaches what it asks (its item's `after`), so theory
 * and practice read as one page: read a section, answer its questions, read
 * on. These parts are read per request, while the lesson text around them is
 * built once; they share one read of the learner's set through React's cache.
 */
import "server-only";
import { cache, type ComponentProps } from "react";
import { LessonStateLabel } from "@/components/map/lesson-state";
import { PageTutor } from "@/components/practice/page-tutor";
import { PracticeItem } from "@/components/practice/practice-item";
import { PractiseLessonButton } from "@/components/practice/practise-lesson-button";
import { PracticeSummary, questionProps } from "@/components/practice/set-view";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { isLongAnswer } from "@/lib/assess/answers";
import { getCurrentLearnerId } from "@/lib/auth/session";
import { findLesson, inLessonOrder } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { isOpenLesson, learning } from "@/lib/learn/app";
import { RECALLS_PER_SET, hasEarlierIdeas } from "@/lib/learn/review";
import { setShape } from "@/lib/learn/select";
import { progressOf, questionLabels, settledItems } from "@/lib/learn/settle";
import { loadStanding } from "@/lib/learn/standing";
import {
  latestLessonSetId,
  lessonStatus,
  loadProgress,
  loadSnapshot,
  readSet,
  type SetState,
} from "@/lib/learn/store";
import { tutorAvailable } from "@/lib/tutor/app";

type Question = ComponentProps<typeof PracticeItem>;

type LessonPractice =
  /** Signed out: nothing to show. */
  | { kind: "none" }
  /** A lesson with no practice open to the learner: only the tutor. */
  | { kind: "closed"; tutor: boolean }
  /** No questions yet: a way to start them. */
  | {
      kind: "start";
      tutor: boolean;
      done: boolean;
      count: { quick: number; slow: number };
      /** How many recall questions will open them: five, or none before anything is learnt. */
      reviews: number;
    }
  | {
      kind: "set";
      tutor: boolean;
      learnerId: string;
      set: SetState;
      lessonDone: boolean;
      /** The recall questions that open the lesson. */
      reviews: Question[];
      /** Questions by section index; index `sections.length` holds any without a section. */
      bySection: Map<number, Question[]>;
      total: number;
      finished: number;
      next: { instanceId: string; label: string } | null;
    };

const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const say = (n: number) => NUMBERS[n] ?? String(n);
const Say = (n: number) => say(n).replace(/^./, (c) => c.toUpperCase());

const lessonPractice = cache(async (lessonId: string): Promise<LessonPractice> => {
  const learnerId = await getCurrentLearnerId();
  if (!learnerId) return { kind: "none" };
  const lesson = findLesson(lessonId);
  const tutor = tutorAvailable();
  if (!lesson || !isOpenLesson(lessonId)) return { kind: "closed", tutor };

  const [setId, status] = await Promise.all([
    latestLessonSetId(db(), learnerId, lessonId),
    lessonStatus(db(), learnerId, lessonId),
  ]);
  const set = setId ? await readSet(db(), learnerId, setId) : null;
  const lessonDone = status === "completed";
  if (!set || set.items.length === 0) {
    const shape = setShape(lessonDone ? "deepen" : "lesson", lesson.teaches.length);
    const n = lesson.teaches.length;
    // A set carries one long answer, System Two, when the lesson's ideas have any (lib/learn/select.ts).
    const items = lesson.teaches.flatMap((c) => learning().itemsByConcept.get(c) ?? []);
    const slow = items.some((i) => isLongAnswer(i.answer)) ? 1 : 0;
    const earlier = hasEarlierIdeas(await loadProgress(db(), learnerId), lesson.teaches);
    return {
      kind: "start",
      tutor,
      reviews: earlier ? RECALLS_PER_SET : 0,
      done: lessonDone,
      count: { quick: (shape.fluency + shape.reasoning) * n - slow, slow },
    };
  }

  // The recall questions on earlier ideas come first; then the lesson's own, by
  // the section each question follows, then as the set was served, with any
  // fresh question in place of a shown solution straight after it.
  const { reviews: reviewItems, own, sectionOf } = inLessonOrder(lesson, set.items);
  const ordered = [...reviewItems, ...own];
  const closed = set.completedAt !== null;
  const labels = questionLabels(ordered);
  const settled = settledItems(set, set.items);
  const replaced = new Set(set.items.flatMap((i) => (i.replaces ? [i.replaces] : [])));
  const now = new Date();
  const props = (item: (typeof ordered)[number]) =>
    questionProps(item, {
      label: labels.get(item.instanceId)!,
      closed,
      tutor,
      now,
      freshFollows: replaced.has(item.instanceId),
    });
  const reviews = reviewItems.map(props);
  const bySection = new Map<number, Question[]>();
  for (const item of own) {
    const s = sectionOf.get(item.instanceId)!;
    bySection.set(s, [...(bySection.get(s) ?? []), props(item)]);
  }
  const next = closed ? undefined : ordered.find((i) => !settled.get(i.instanceId));
  const { total, done } = progressOf(set, set.items);
  return {
    kind: "set",
    tutor,
    learnerId,
    set,
    lessonDone,
    reviews,
    bySection,
    total,
    finished: done,
    next: next ? { instanceId: next.instanceId, label: labels.get(next.instanceId)! } : null,
  };
});

/**
 * At the top of the lesson: the five recall questions on
 * earlier ideas that open its practice. None before anything has been learnt.
 */
export async function OpeningReview({ lessonId }: { lessonId: string }) {
  const p = await lessonPractice(lessonId);
  if (p.kind !== "set" || p.reviews.length === 0) return null;
  return (
    <section aria-labelledby="recall" className="mt-10" data-testid="recall">
      <h2 id="recall" className="font-mono text-mono-section uppercase text-fg-faint">
        Recall
      </h2>
      <p className="mt-3 text-body text-fg-secondary">
        {Say(p.reviews.length)} questions on earlier ideas, the ones due and the ones you are
        weakest on, before the lesson begins. They never hold this lesson back: each needs an
        answer, not a right one, and a wrong answer shows its worked solution at once.
      </p>
      {p.reviews.map((q) => (
        <PracticeItem key={q.instanceId} {...q} />
      ))}
    </section>
  );
}

/** The questions that follow one section, or the way to start them after the first. */
export async function SectionPractice({
  lessonId,
  section,
}: {
  lessonId: string;
  /** The section's place among the lesson's headings, from 0. */
  section: number;
}) {
  const p = await lessonPractice(lessonId);
  if (p.kind === "start") {
    if (section !== 0) return null;
    return (
      <section className="lesson-frame border-t-accent-500" data-testid="start-questions">
        <p className="font-mono text-mono-label text-fg-faint uppercase">Practice</p>
        <p className="mt-5">
          {p.done
            ? "You have finished this lesson. For more practice, a fresh set of questions can sit among its sections again."
            : `${Say(p.count.quick + p.count.slow)} questions sit in this lesson, each just after the part it asks about: ${say(p.count.quick)} quick${p.count.slow ? ` and ${say(p.count.slow)} slow` : ""}. Each quick one, a choice of four or a short typed answer, is timed: it stays covered until you press Start, and its clock starts as it shows.${p.count.slow ? " The slow one is a proof or a written argument, with no clock." : ""} Only your first answer to each one counts, and the lesson is complete once every one is right.`}
          {p.reviews > 0
            ? ` ${Say(p.reviews)} recall questions on earlier ideas open them, at the top of the page.`
            : null}
        </p>
        <div className="mt-5">
          <PractiseLessonButton lessonId={lessonId} busy="Starting">
            {p.done ? "Practise again" : "Start the questions"}
          </PractiseLessonButton>
        </div>
      </section>
    );
  }
  if (p.kind !== "set") return null;
  return (p.bySection.get(section) ?? []).map((q) => <PracticeItem key={q.instanceId} {...q} />);
}

/**
 * Under the lesson's title: its state, Incomplete, Complete or Mastered. It
 * comes from its own questions and the ideas it teaches, never from how its
 * recall questions went, and once Complete it never drops below.
 */
export async function LessonState({ lessonId }: { lessonId: string }) {
  const learnerId = await getCurrentLearnerId();
  if (!learnerId || !isOpenLesson(lessonId)) return null;
  const { graph } = learning();
  const snapshot = await loadSnapshot(db(), learnerId);
  const standing = await loadStanding(db(), learnerId, graph, snapshot);
  const state = standing.lessons.get(lessonId) ?? "incomplete";
  return (
    <div className="mt-6" data-testid="lesson-state" data-state={state}>
      <LessonStateLabel state={state} />
    </div>
  );
}

/** While the lesson is being learnt, what completes it. */
const completes = (p: { set: SetState }, which: string) =>
  p.set.context === "lesson" ? `, and the lesson is complete once ${which} right` : "";

/** Under the lesson's title: how many questions the lesson holds, and where to pick up. */
export async function PracticeNote({ lessonId }: { lessonId: string }) {
  const p = await lessonPractice(lessonId);
  if (p.kind !== "set" || !p.next) return null;
  return (
    <p className="mt-6 text-body text-fg-secondary" data-testid="practice-note">
      {p.finished === 0 ? (
        p.reviews.length > 0 ? (
          <>
            {Say(p.reviews.length)} recall questions open this lesson, and{" "}
            {say(p.total - p.reviews.length)} more sit in it, each just after the part it asks
            about. Only your first answer to each one counts
            {completes(p, "its own are all")}.
          </>
        ) : (
          <>
            {Say(p.total)} questions sit in this lesson, each just after the part it asks about.
            Only your first answer to each one counts{completes(p, "every one is")}.
          </>
        )
      ) : (
        <>
          {Say(p.finished)} of {say(p.total)} questions done.{" "}
          <TextLink href={`#question-${p.next.instanceId}`}>
            Go to {p.next.label.replace(/ of \d+$/, "").toLowerCase()}
          </TextLink>
        </>
      )}
    </p>
  );
}

/**
 * After the lesson: questions with no section of their own, then how the
 * practice stands. Once every question is done, the summary and the way on.
 * The tutor for the page lives here too.
 */
export async function LessonEnd({ lessonId }: { lessonId: string }) {
  const p = await lessonPractice(lessonId);
  if (p.kind === "none") return null;
  const tutor = p.tutor ? <PageTutor lessonId={lessonId} /> : null;
  if (p.kind !== "set") return tutor;

  const lesson = findLesson(lessonId)!;
  const leftover = p.bySection.get(lesson.sections.length) ?? [];
  return (
    <>
      {leftover.length > 0 ? (
        <div className="mt-10">
          <Eyebrow>More questions</Eyebrow>
          {leftover.map((q) => (
            <PracticeItem key={q.instanceId} {...q} />
          ))}
        </div>
      ) : null}
      {/* The lesson always ends with a block (Where this goes, or a question), whose closing rule
          divides it from this, as in Bedrock: it needs no rule of its own, only a heading's
          clearance (56px). */}
      <section className="mt-14" aria-label="Practice" data-testid="lesson-end">
        {p.set.completedAt ? (
          <div className="space-y-10">
            <PracticeSummary set={p.set} learnerId={p.learnerId} />
            {p.lessonDone ? (
              <div className="space-y-4">
                <p className="max-w-measure text-body text-fg-secondary">
                  For more practice on this lesson, a fresh set of questions can take the place of
                  these.
                </p>
                <PractiseLessonButton
                  lessonId={lessonId}
                  busy="Starting"
                  variant="secondary"
                  goToFirst
                >
                  Practise again
                </PractiseLessonButton>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="max-w-measure text-body text-fg-secondary">
                  This practice was set aside before every question was right. Your answers are
                  kept, and the lesson is complete once the rest are right.
                </p>
                <PractiseLessonButton lessonId={lessonId} busy="Opening" goToFirst>
                  Pick up the questions
                </PractiseLessonButton>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <Eyebrow>Practice</Eyebrow>
            <p className="text-body text-fg-secondary">
              {Say(p.finished)} of {say(p.total)} questions done.
              {p.next ? (
                <>
                  {" "}
                  <TextLink href={`#question-${p.next.instanceId}`}>
                    Go to {p.next.label.replace(/ of \d+$/, "").toLowerCase()}
                  </TextLink>
                </>
              ) : null}
            </p>
          </div>
        )}
      </section>
      {tutor}
    </>
  );
}
