/**
 * Axiom's own line icons: 16px grid, 1.5px stroke, square caps.
 * Decorative by default; pass a title to make one meaningful.
 */
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { title?: string };

function Icon({ title, children, ...props }: IconProps) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

export function ChevronRight(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 3.5 10.5 8 6 12.5" />
    </Icon>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 8h10M9 4.5 12.5 8 9 11.5" />
    </Icon>
  );
}

export function Check(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 8.5 6.5 12 13 4.5" />
    </Icon>
  );
}

/** A flight of steps: an idea part of the way up to mastery. */
export function Steps(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 13h3.5V9.5h3.5V6h3.5V2.5" />
    </Icon>
  );
}

export function Cross(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 4l8 8M12 4l-8 8" />
    </Icon>
  );
}

export function Alert(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 2.5 14 13H2L8 2.5Z" strokeLinejoin="miter" />
      <path d="M8 6.5v3M8 11.25v.25" />
    </Icon>
  );
}

export function Pause(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M6.75 6v4M9.25 6v4" />
    </Icon>
  );
}

/** A speech mark: the tutor. */
export function Speech(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 3h11v7.5h-6L4.5 13v-2.5h-2z" />
    </Icon>
  );
}

/** An open book: learning. */
export function Book(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 4.5C6.5 3.25 4.5 3 2.5 3v9c2 0 4 .25 5.5 1.5 1.5-1.25 3.5-1.5 5.5-1.5V3c-2 0-4 .25-5.5 1.5Z" />
      <path d="M8 4.5v9" />
    </Icon>
  );
}

export function Lock(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.5 7.5h9v6h-9z" />
      <path d="M5.5 7.5V5.25a2.5 2.5 0 0 1 5 0V7.5" />
    </Icon>
  );
}

export function Clock(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 5v3.25l2 1.25" />
    </Icon>
  );
}

/** A short dashed line: still to come. */
export function Dashes(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 8h2.5M6.75 8h2.5M11 8h2.5" />
    </Icon>
  );
}

export function Plus(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 3v10M3 8h10" />
    </Icon>
  );
}

export function Minus(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 8h10" />
    </Icon>
  );
}

export function Cup(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 5h8v3.5A3.5 3.5 0 0 1 7.5 12h-1A3.5 3.5 0 0 1 3 8.5V5Z" strokeLinejoin="round" />
      <path d="M11 6.5h1a1.75 1.75 0 0 1 0 3.5h-1" />
    </Icon>
  );
}

export function Saucer(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M1.5 8.5h13" />
      <path d="M3.5 8.5C4.1 10.2 5.8 11 8 11s3.9-.8 4.5-2.5" />
    </Icon>
  );
}
