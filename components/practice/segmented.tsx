"use client";

import { cn } from "@/lib/cn";

/** A pair (or more) of square toggle buttons, for T/F and similar choices. */
export function Segmented<T extends string | boolean>({
  label,
  options,
  value,
  onChange,
  invalid,
}: {
  label: string;
  options: Array<{ value: T; text: string; name: string }>;
  value: T | null;
  onChange: (value: T) => void;
  invalid?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex">
      {options.map((o, i) => {
        const pressed = value === o.value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={pressed}
            aria-label={`${label}: ${o.name}`}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-9 min-w-9 border border-line-input px-2.5 font-mono text-small",
              i > 0 && "-ml-px",
              pressed
                ? "relative z-10 border-focus bg-active-fill text-fg"
                : "text-fg-secondary hover:text-fg",
              invalid && !pressed && "border-error",
              "focus-visible:relative focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-focus",
            )}
          >
            {o.text}
          </button>
        );
      })}
    </div>
  );
}

export const TRUTH = [
  { value: true, text: "T", name: "true" },
  { value: false, text: "F", name: "false" },
] as const;
