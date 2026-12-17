// Line icons: 1.5 px stroke, square caps, no fill, currentColor, hidden from screen readers.
// Status and control glyphs sit on a 16 px grid.

type IconProps = { size?: number; className?: string };

function Icon({ size = 16, className, children, mitre = false }: IconProps & { children: React.ReactNode; mitre?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin={mitre ? "miter" : undefined}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export const ChevronRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 3.5 10.5 8 6 12.5" />
  </Icon>
);
export const ArrowRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2.5 8h10M9 4.5 12.5 8 9 11.5" />
  </Icon>
);
export const Check = (p: IconProps) => (
  <Icon {...p}>
    <path d="m3 8.5 3 3 7-7" />
  </Icon>
);
export const Cross = (p: IconProps) => (
  <Icon {...p}>
    <path d="m4 4 8 8M12 4l-8 8" />
  </Icon>
);
export const Close = Cross;
export const Lock = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.5 7.5h9v6h-9zM5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5" />
  </Icon>
);
export const Clock = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="8" cy="8" r="5.75" />
    <path d="M8 4.75V8l2 1.5" />
  </Icon>
);
export const Pause = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="8" cy="8" r="5.75" />
    <path d="M6.5 6v4M9.5 6v4" />
  </Icon>
);
export const Alert = (p: IconProps) => (
  <Icon {...p} mitre>
    <path d="M8 2 14.5 13.5h-13z" />
    <path d="M8 6.5v3M8 11.25v.5" />
  </Icon>
);
export const Book = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2.5 3.5h4A1.5 1.5 0 0 1 8 5v8a1.5 1.5 0 0 0-1.5-1.5h-4zM13.5 3.5h-4A1.5 1.5 0 0 0 8 5v8a1.5 1.5 0 0 1 1.5-1.5h4z" />
  </Icon>
);
export const HalfCircle = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="8" cy="8" r="5.75" />
    <path d="M8 2.25v11.5A5.75 5.75 0 0 0 8 2.25z" fill="currentColor" stroke="none" />
  </Icon>
);
export const Spinner = ({ size = 16, className }: IconProps) => (
  <Icon size={size} className={`motion-safe:animate-spin-status ${className ?? ""}`}>
    <path d="M8 2.25A5.75 5.75 0 1 1 2.25 8" />
  </Icon>
);
