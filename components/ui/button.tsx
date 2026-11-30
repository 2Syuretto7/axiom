import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChevronRight } from "./icons";

/**
 * Buttons from the UI/UX specification.
 *
 * primary    40px, inverse fill, 2px corners, trailing chevron, colour wipe on hover
 * secondary  40px, canvas fill with a 1px border in the text colour
 * compact    36px header-sized primary
 * tertiary   40px, transparent, secondary text, leading icon
 *
 * The label is rendered twice so that it can roll vertically on hover; the
 * copy is hidden from assistive technology.
 */
type Variant = "primary" | "secondary" | "compact" | "tertiary";

const base =
  "group/button relative inline-flex items-center justify-center gap-2 whitespace-nowrap select-none rounded-control font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary:
    "button-wipe h-10 pl-5 pr-4 text-body bg-button text-button-text aria-disabled:bg-line aria-disabled:text-fg-disabled",
  secondary:
    "h-10 px-5 text-body bg-canvas text-fg border border-fg hover:bg-raised aria-disabled:border-line aria-disabled:text-fg-disabled",
  compact:
    "button-wipe h-9 px-3 text-small bg-button text-button-text aria-disabled:bg-line aria-disabled:text-fg-disabled",
  tertiary:
    "h-10 pl-1 pr-4 py-2 text-body font-normal rounded-app text-fg-secondary hover:text-fg aria-disabled:text-fg-disabled",
};

function Label({ children }: { children: ReactNode }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out-expo motion-safe:group-hover/button:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 block translate-y-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out-expo motion-safe:group-hover/button:translate-y-0"
      >
        {children}
      </span>
    </span>
  );
}

type CommonProps = {
  variant?: Variant;
  icon?: ReactNode;
  chevron?: boolean;
  children: ReactNode;
  className?: string;
};

type LinkRest = Omit<ComponentProps<typeof Link>, "children" | "className"> & {
  disabled?: boolean;
};
type ButtonRest = Omit<ComponentProps<"button">, "children" | "className"> & {
  href?: undefined;
};

export type ButtonProps = CommonProps & (LinkRest | ButtonRest);

export function Button({
  variant = "primary",
  icon,
  chevron,
  children,
  className,
  ...rest
}: ButtonProps) {
  const showChevron = chevron ?? (variant === "primary" || variant === "compact");
  const classes = cn(base, variants[variant], className);
  const content = (
    <>
      {icon ? <span className="shrink-0">{icon}</span> : null}
      <Label>{children}</Label>
      {showChevron ? <ChevronRight className="-mr-0.5 shrink-0" /> : null}
    </>
  );

  if (rest.href !== undefined) {
    const { disabled, ...linkProps } = rest as LinkRest;
    if (disabled) {
      return (
        <span role="link" aria-disabled="true" className={classes}>
          {content}
        </span>
      );
    }
    return (
      <Link {...linkProps} className={classes}>
        {content}
      </Link>
    );
  }

  const { disabled, type, onClick, ...buttonProps } = rest as ButtonRest;
  return (
    <button
      {...buttonProps}
      type={type ?? "button"}
      aria-disabled={disabled ? true : undefined}
      onClick={disabled ? undefined : onClick}
      className={classes}
    >
      {content}
    </button>
  );
}
