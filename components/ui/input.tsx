import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Text input from the specification: 40px tall, transparent, 1px border,
 * 10 by 12px padding, 14px text, square, accent focus ring.
 */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={cn(
        "block h-10 w-full rounded-app border border-line-input bg-transparent px-3 py-2.5 text-small text-fg placeholder:text-fg-disabled",
        "focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus",
        "aria-invalid:border-error",
        className,
      )}
    />
  );
}

/** Mono uppercase field label. */
export function FieldLabel({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      {...props}
      className={cn("block font-mono text-mono-label uppercase text-fg-faint", className)}
    />
  );
}
