import type { ComponentType } from "react";
import { ArrowRight, Book, Check, Clock, Dashes, Lock } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { STATUS_LABEL, STATUS_ORDER, type ConceptStatus } from "@/lib/map/status";

/** Each status has an icon and a word as well as a colour, never colour alone. */
export const STATUS_LOOK: Record<
  ConceptStatus,
  { icon: ComponentType<{ className?: string }>; text: string; short: string }
> = {
  mastered: { icon: Check, text: "text-success", short: "Mastered" },
  review: { icon: Clock, text: "text-warning", short: "Review due" },
  learning: { icon: Book, text: "text-link", short: "Learning" },
  ready: { icon: ArrowRight, text: "text-fg", short: "Ready" },
  locked: { icon: Lock, text: "text-fg-faint", short: "Locked" },
  unwritten: { icon: Dashes, text: "text-fg-faint", short: "To come" },
};

export function StatusLabel({
  status,
  short,
  className,
}: {
  status: ConceptStatus;
  short?: boolean;
  className?: string;
}) {
  const look = STATUS_LOOK[status];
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
      {short ? look.short : STATUS_LABEL[status]}
    </span>
  );
}

/** The key under a map: every status and what it means. */
export function StatusKey() {
  return (
    <ul aria-label="Key" className="flex flex-wrap gap-x-6 gap-y-2">
      {STATUS_ORDER.map((s) => (
        <li key={s}>
          <StatusLabel status={s} />
        </li>
      ))}
    </ul>
  );
}
