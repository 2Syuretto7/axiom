import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Mono uppercase metadata label, such as "FOUNDATIONS 1 · LESSON 4". */
export function Eyebrow({
  children,
  className,
  as: Tag = "p",
}: {
  children: ReactNode;
  className?: string;
  as?: "p" | "span" | "div";
}) {
  return (
    <Tag className={cn("font-mono text-mono-label uppercase text-fg-faint", className)}>
      {children}
    </Tag>
  );
}
