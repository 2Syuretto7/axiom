import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ArrowRight } from "./icons";

/**
 * Inline link in the link colour. Arrow links name their destination and
 * carry a trailing arrow that nudges right on hover.
 */
export function TextLink({
  arrow = false,
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, "children"> & { arrow?: boolean; children: ReactNode }) {
  return (
    <Link
      {...props}
      className={cn(
        "group/link inline-flex items-center gap-1 text-link underline-offset-4 hover:underline",
        className,
      )}
    >
      <span>{children}</span>
      {arrow ? (
        <ArrowRight className="shrink-0 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover/link:translate-x-1" />
      ) : null}
    </Link>
  );
}
