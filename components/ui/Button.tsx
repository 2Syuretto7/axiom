import Link from "next/link";
import { ArrowRight, ChevronRight } from "./Icons";

type Variant = "primary" | "secondary" | "tertiary";
type Size = "medium" | "small";

function classesFor(variant: Variant, size: Size) {
  const base = "group button";
  const v =
    variant === "primary" ? "button-primary wipe" : variant === "secondary" ? "button-secondary" : "button-tertiary";
  return `${base} ${v} ${size === "small" ? "button-small" : ""}`;
}

/** The label is rendered twice; on hover the copy rolls in (primary and secondary). */
function Label({ children, roll }: { children: React.ReactNode; roll: boolean }) {
  if (!roll) return <span>{children}</span>;
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

function Inner({ variant, children, chevron }: { variant: Variant; children: React.ReactNode; chevron: boolean }) {
  return (
    <>
      <Label roll={variant !== "tertiary"}>{children}</Label>
      {variant === "primary" && chevron ? <ChevronRight className="-mr-0.5" /> : null}
    </>
  );
}

export function Button({
  variant = "secondary",
  size = "medium",
  chevron = true,
  children,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; chevron?: boolean }) {
  return (
    <button type="button" className={`${classesFor(variant, size)} ${className}`} {...rest}>
      <Inner variant={variant} chevron={chevron}>
        {children}
      </Inner>
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "secondary",
  size = "medium",
  chevron = true,
  children,
  className = "",
  prefetch,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  chevron?: boolean;
  children: React.ReactNode;
  className?: string;
  prefetch?: boolean;
}) {
  return (
    <Link href={href} prefetch={prefetch} className={`${classesFor(variant, size)} ${className}`}>
      <Inner variant={variant} chevron={chevron}>
        {children}
      </Inner>
    </Link>
  );
}

/** A link that names its destination: link colour, a 16 px arrow that nudges right on hover. */
export function ArrowLink({ href, children, prefetch }: { href: string; children: React.ReactNode; prefetch?: boolean }) {
  return (
    <Link
      href={href}
      prefetch={prefetch}
      className="group inline-flex items-center gap-1 text-link underline-offset-4 hover:underline"
    >
      <span>{children}</span>
      <ArrowRight className="ml-0.5 shrink-0 transition-transform duration-150 ease-standard group-hover:translate-x-1" />
    </Link>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-link underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}
