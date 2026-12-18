"use client";

import Link from "next/link";
import { StatusLabel } from "@/components/ui/Status";
import { useProgress } from "./progress";

// The parts of a course page that show the learner's own record.

/** "Complete" beside a unit's heading, once its quiz is passed. */
export function UnitComplete({ course, unit }: { course: string; unit: string }) {
  const progress = useProgress(course);
  if (!progress?.units[unit]?.passed) return null;
  return <StatusLabel state="done">Complete</StatusLabel>;
}

/** A unit quiz's row status: passed, best so far, or not taken. */
export function QuizStatus({ course, unit }: { course: string; unit: string }) {
  const progress = useProgress(course);
  const record = progress?.units[unit];
  if (progress === undefined) return <span className="font-mono text-mono-label text-ink-faint uppercase">…</span>;
  if (!record || record.attempts === 0) return <StatusLabel state="next">Not taken</StatusLabel>;
  if (record.passed) return <StatusLabel state="done">Passed</StatusLabel>;
  return (
    <StatusLabel state="started">
      Best {record.best ?? 0}/{record.outOf ?? 0}
    </StatusLabel>
  );
}

export function ExamStatus({ course }: { course: string }) {
  const progress = useProgress(course);
  const exam = progress?.exam;
  if (progress === undefined) return <span className="font-mono text-mono-label text-ink-faint uppercase">…</span>;
  if (!exam || exam.attempts === 0) return <StatusLabel state="next">Not sat</StatusLabel>;
  if (exam.passed) return <StatusLabel state="done">Passed</StatusLabel>;
  if (exam.best === null) return <StatusLabel state="started">Sat</StatusLabel>;
  return (
    <StatusLabel state="started">
      Best {exam.best}/{exam.outOf ?? 0}
    </StatusLabel>
  );
}

/** How many units of the course are complete. */
export function UnitsComplete({ course, total }: { course: string; total: number }) {
  const progress = useProgress(course);
  if (!progress) return <>–</>;
  const done = Object.values(progress.units).filter((u) => u.passed).length;
  return (
    <>
      {done} of {total}
    </>
  );
}

/** A quiet line when reviews are due. */
export function ReviewDue({ course }: { course: string }) {
  const progress = useProgress(course);
  if (!progress?.reviewDue) return null;
  return (
    <p className="mt-6 text-small text-ink-secondary">
      {progress.reviewDue} {progress.reviewDue === 1 ? "question is" : "questions are"} due for review.{" "}
      <Link href="/review" className="text-link underline-offset-4 hover:underline">
        Review now
      </Link>
    </p>
  );
}

/** A row of the course page's lists that is not a lesson: a quiz or the exam. */
export function AssessRow({
  href,
  label,
  title,
  secondary,
  status,
}: {
  href: string;
  label: string;
  title: string;
  secondary: string;
  status: React.ReactNode;
}) {
  return (
    <div className="max-w-reading border-b border-hairline">
      <Link href={href} prefetch={false} className="-mx-3 flex min-h-14 items-center gap-4 px-3 py-3 hover:bg-raised">
        <span className="w-6 shrink-0 font-mono text-mono-label text-ink-faint">{label}</span>
        <span className="min-w-0 flex-1 text-ink">{title}</span>
        <span className="hidden w-28 shrink-0 text-small text-ink-faint sm:block">{secondary}</span>
        <span className="w-28 shrink-0">{status}</span>
      </Link>
    </div>
  );
}
