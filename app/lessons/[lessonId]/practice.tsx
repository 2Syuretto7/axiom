/**
 * A lesson's practice, set into the lesson itself. Each question appears just
 * after the section that teaches what it asks (its item's `after`), so theory
 * and practice read as one page: read a section, answer its questions, read
 * on. These parts are read per request, while the lesson text around them is
 * built once; they share one read of the learner's set through React's cache.
 */
import "server-only";
import { cache, type ComponentProps } from "react";
import { PageTutor } from "@/components/practice/page-tutor";
import { PracticeItem } from "@/components/practice/practice-item";
import { PractiseLessonButton } from "@/components/practice/practise-lesson-button";
import { isDone, PracticeSummary, questionProps } from "@/components/practice/set-view";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { getCurrentLearnerId } from "@/lib/auth/session";
import { findLesson, inReadingOrder, sectionIndex } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { isOpenLesson } from "@/lib/learn/app";
import { setShape } from "@/lib/learn/select";
import { latestLessonSetId, lessonStatus, readSet, type SetState } from "@/lib/learn/store";
import { tutorAvailable } from "@/lib/tutor/app";

type Question = ComponentProps<typeof PracticeItem>;

type LessonPractice =
  /** Signed out: nothing to show. */
  | { kind: "none" }
  /** A lesson with no practice open to the learner: only the tutor. */
  | { kind: "closed"; tutor: boolean }
  /** No questions yet: a way to start them. */
  | { kind: "start"; tutor: boolean; done: boolean; count: { quick: number; slow: number } }
  | {
      kind: "set";
      tutor: boolean;
      learnerId: string;
      set: SetState;
      lessonDone: boolean;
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
  const tutor = await tutorAvailable();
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
    return {
      kind: "start",
      tutor,
      done: lessonDone,
      count: { quick: shape.fluency * n, slow: shape.reasoning * n },
    };
  }

  // Reading order: by the section each question follows, then as the set was served.
  const ordered = inReadingOrder(lesson, set.items);
  const closed = set.completedAt !== null;
  const bySection = new Map<number, Question[]>();
  const labels = new Map<string, string>();
  ordered.forEach((item, n) => {
    const label = `Question ${n + 1} of ${ordered.length}`;
    labels.set(item.instanceId, label);
    const s = sectionIndex(lesson, item.templateId);
    bySection.set(s, [...(bySection.get(s) ?? []), questionProps(item, { label, closed, tutor })]);
  });
  const next = closed ? undefined : ordered.find((i) => !isDone(i));
  return {
    kind: "set",
    tutor,
    learnerId,
    set,
    lessonDone,
    bySection,
    total: ordered.length,
    finished: ordered.filter(isDone).length,
    next: next ? { instanceId: next.instanceId, label: labels.get(next.instanceId)! } : null,
  };
});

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
            : `${Say(p.count.quick + p.count.slow)} questions sit in this lesson, each just after the part it asks about: ${say(p.count.quick)} quick and ${say(p.count.slow)} slow. Only your first answer to each one counts.`}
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

/** Under the lesson's title: how many questions the lesson holds, and where to pick up. */
export async function PracticeNote({ lessonId }: { lessonId: string }) {
  const p = await lessonPractice(lessonId);
  if (p.kind !== "set" || !p.next) return null;
  return (
    <p className="mt-6 text-body text-fg-secondary" data-testid="practice-note">
      {p.finished === 0 ? (
        <>
          {Say(p.total)} questions sit in this lesson, each just after the part it asks about. Only
          your first answer to each one counts.
        </>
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
        <div className="mt-16">
          <Eyebrow>More questions</Eyebrow>
          {leftover.map((q) => (
            <PracticeItem key={q.instanceId} {...q} />
          ))}
        </div>
      ) : null}
      <section
        className="mt-16 border-t border-line pt-10"
        aria-label="Practice"
        data-testid="lesson-end"
      >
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
                  This practice ended before every question was answered. A new set of questions
                  will finish the lesson.
                </p>
                <PractiseLessonButton lessonId={lessonId} busy="Starting" goToFirst>
                  Start the questions again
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
