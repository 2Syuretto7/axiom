import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Alert, Check, Cross, Pause } from "./icons";

/**
 * Status is never shown by colour alone: every tag pairs an icon with a word.
 * Green is reserved for correct and mastered.
 */
export type Status = "success" | "error" | "warning" | "idle";

const styles: Record<Status, { className: string; icon: ReactNode }> = {
  success: { className: "text-success bg-success-fill", icon: <Check /> },
  error: { className: "text-error", icon: <Cross /> },
  warning: { className: "text-warning", icon: <Alert /> },
  idle: { className: "text-fg-faint", icon: <Pause /> },
};

export function StatusTag({
  status,
  children,
  className,
}: {
  status: Status;
  children: ReactNode;
  className?: string;
}) {
  const style = styles[status];
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-app border border-tag-line px-2 text-dense font-medium",
        style.className,
        className,
      )}
    >
      {style.icon}
      {children}
    </span>
  );
}

/** A small round status dot: one of the few round shapes allowed. */
export function StatusDot({ status, label }: { status: Status; label: string }) {
  const colour = {
    success: "bg-success",
    error: "bg-error",
    warning: "bg-warning",
    idle: "bg-idle",
  }[status];
  return (
    <span className="inline-flex items-center gap-2">
      {/* design-allow: round */}
      <span aria-hidden="true" className={cn("size-2 rounded-full", colour)} />
      <span>{label}</span>
    </span>
  );
}
