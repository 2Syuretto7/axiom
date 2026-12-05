import { cn } from "@/lib/cn";
import { show, type Frac } from "@/lib/viz/fractions";

/** Above this many parts, the cuts are too close to draw, and only the shaded length shows. */
const MOST_CUTS = 40;

/**
 * One whole as a strip cut into `d` equal parts, the first `n` of them
 * shaded: the picture of a fraction no more than 1. The shaded length is
 * n/d of the strip whatever d is, so equal fractions shade equal lengths.
 * A label at the left names the fraction.
 */
export function FractionStrip({
  n,
  d,
  label,
  strong = false,
  testId,
}: {
  n: number;
  d: number;
  label?: string;
  /** Shade in the accent colour, for the result of a sum or a product. */
  strong?: boolean;
  testId?: string;
}) {
  const share = Math.min(1, n / d);
  return (
    <div className="flex items-center gap-3" data-testid={testId}>
      {label !== undefined ? (
        <span className="w-14 shrink-0 font-mono text-small text-fg-secondary tabular-nums">
          {label}
        </span>
      ) : null}
      <div
        aria-hidden="true"
        data-strip=""
        data-parts={d}
        data-shaded={Math.min(n, d)}
        data-share={show({ n: Math.min(n, d), d } satisfies Frac)}
        className="relative h-8 min-w-0 flex-1 border border-fg-secondary"
      >
        <div
          data-fill=""
          className={cn("absolute inset-y-0 left-0", strong ? "bg-accent-500" : "bg-active-fill")}
          style={{ width: `${share * 100}%` }}
        />
        {d <= MOST_CUTS
          ? Array.from({ length: d - 1 }, (_, i) => (
              <span
                key={i}
                data-cut=""
                className="absolute inset-y-0 w-px bg-fg-secondary"
                style={{ left: `${((i + 1) / d) * 100}%` }}
              />
            ))
          : null}
      </div>
    </div>
  );
}
