import type { ComponentType } from "react";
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
