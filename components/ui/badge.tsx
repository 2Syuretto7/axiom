import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Square badges. Neutral for facts, accent for standing (a stage, a course),
 * strong for an achievement such as mastery. 28px tall, 0 8px padding.
 */
type Tone = "neutral" | "accent" | "strong";

const tones: Record<Tone, string> = {
  neutral: "bg-line text-fg",
  accent: "bg-badge-fill text-badge",
  strong: "bg-success-strong-fill text-success-strong",
};

export function Badge({
  tone = "neutral",
  icon,
  children,
  className,
}: {
  tone?: Tone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-app px-2 text-small font-medium",
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
