import type { ComponentType } from "react";
import Link from "next/link";
import { Book, Check } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { LessonMastery } from "@/lib/learn/ladder";

/** Each lesson state has an icon and a word as well as a colour; green only for Mastered. */
export const LESSON_LOOK: Record<
  LessonMastery,
  { icon: ComponentType<{ className?: string }>; text: string; label: string }
> = {
  incomplete: { icon: Book, text: "text-fg-faint", label: "Incomplete" },
  complete: { icon: Check, text: "text-fg", label: "Complete" },
  mastered: { icon: Check, text: "text-success", label: "Mastered" },
};

export function LessonStateLabel({
  state,
  className,
}: {
  state: LessonMastery;
  className?: string;
}) {
  const look = LESSON_LOOK[state];
  const Icon = look.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-mono-label uppercase",
        look.text,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" />
      {look.label}
    </span>
  );
}

/** A batch's lessons in order, each with its state. A row opens the lesson. */
export function LessonList({
  lessons,
}: {
  lessons: Array<{ id: string; title: string; state: LessonMastery }>;
}) {
  return (
    <ol data-testid="lesson-list" className="border-t border-line">
      {lessons.map((l, i) => (
        <li key={l.id} className="border-b border-line">
          <Link
            href={`/lessons/${l.id}`}
            data-lesson={l.id}
            className="-mx-3 flex min-h-12 items-center gap-4 px-3 py-2.5 hover:bg-raised"
          >
            <span
              aria-hidden="true"
              className="w-6 shrink-0 font-mono text-mono-label tabular-nums text-fg-faint"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 text-body text-fg">{l.title}</span>
            <LessonStateLabel state={l.state} className="w-28 shrink-0" />
          </Link>
        </li>
      ))}
    </ol>
  );
}
