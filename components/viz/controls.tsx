"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Minus, Plus } from "@/components/ui/icons";

/**
 * The controls every visualisation shares, so they look and behave alike:
 * plain buttons at least 40px tall, a stepper for small whole numbers, a set
 * of toggle buttons for one choice among a few, and a status line that is
 * read out when it changes.
 */

const buttonLook =
  "inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-control border border-line bg-canvas px-3 text-small text-fg-secondary hover:border-fg-faint hover:text-fg disabled:cursor-not-allowed disabled:text-fg-disabled disabled:hover:border-line";

export function Control({
  icon,
  disabled = false,
  onClick,
  label,
  children,
}: {
  icon?: ReactNode;
  disabled?: boolean;
  onClick: () => void;
  /** An accessible name, when the visible text alone would be unclear. */
  label?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      className={buttonLook}
    >
      {icon}
      {children}
    </button>
  );
}

/** A small whole number, changed one at a time. */
export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center gap-2">
      <span className="text-small text-fg-secondary">{label}</span>
      <button
        type="button"
        aria-label={`Less: ${label.toLowerCase()}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={cn(buttonLook, "w-10 px-0")}
      >
        <Minus />
      </button>
      <output
        aria-live="polite"
        className="min-w-8 text-center font-mono text-body text-fg tabular-nums"
      >
        {value}
      </output>
      <button
        type="button"
        aria-label={`More: ${label.toLowerCase()}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={cn(buttonLook, "w-10 px-0")}
      >
        <Plus />
      </button>
    </div>
  );
}

/** One choice among a few, as a row of toggle buttons. */
export function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="text-small text-fg-secondary">{label}</span>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cn(
              buttonLook,
              on && "border-focus bg-active-fill text-active hover:border-focus hover:text-active",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** The sentence under a visualisation that says what it shows now. */
export function VizStatus({
  children,
  verdict,
  testId = "viz-status",
}: {
  children: ReactNode;
  verdict?: string;
  testId?: string;
}) {
  return (
    <p
      role="status"
      className="mt-5 min-h-12 text-body text-fg"
      data-testid={testId}
      data-verdict={verdict}
    >
      {children}
    </p>
  );
}

export function ControlRow({ children }: { children: ReactNode }) {
  return <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">{children}</div>;
}
