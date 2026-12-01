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

export function Menu(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
    </Icon>
  );
}

export function Search(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="7" cy="7" r="4.25" />
      <path d="M10.25 10.25 13.5 13.5" />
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

/** Three linked boxes: the concept map. */
export function Nodes(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 2.5h4v3h-4zM9.5 6.5h4v3h-4zM2.5 10.5h4v3h-4z" />
      <path d="M6.5 4h1.5v4.5H9.5M6.5 12h1.5V8" />
    </Icon>
  );
}

/** Two stacked pages: the portfolio of finished work. */
export function Pages(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5.5 2.5h7v9h-7z" />
      <path d="M3.5 4.5v9h7M7.5 5.5h3M7.5 8h3" />
    </Icon>
  );
}

export function Gear(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="8" cy="8" r="2" />
      <path d="M8 1.75v2M8 12.25v2M1.75 8h2M12.25 8h2M3.6 3.6l1.4 1.4M11 11l1.4 1.4M3.6 12.4 5 11M11 5l1.4-1.4" />
    </Icon>
  );
}

/** A panel with its edge drawn in: collapse or expand the sidebar. */
export function Sidebar(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 2.5h11v11h-11zM6 2.5v11" />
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
