"use client";

import { useId } from "react";
import { signed, type Step } from "@/lib/viz/integers";
import { useWidth } from "./number-line";

const HEIGHT = 104;
const BASE = 64;

/**
 * The integer number line, from `min` to `max` with zero among them: the
 * whole-number line of Foundations 1 run on to the left. Hops are arcs
 * above it, points are dots on it, and a span is a thick stretch of it, so
 * a distance can be shown as well as a move.
 */
export function IntegerLine({
  min,
  max,
  hops = [],
  points = [],
  span,
  label,
}: {
  min: number;
  max: number;
  hops?: Step[];
  /** Numbers to mark with a dot. */
  points?: number[];
  /** A stretch of the line to draw thick, such as the distance between two points. */
  span?: [number, number];
  label: string;
}) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const arrow = `int-hop-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const pad = 16;
  const unit = (width - 2 * pad) / (max - min);
  const x = (n: number) => pad + (n - min) * unit;
  const everyOne = unit >= 26;
  const ticks = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <div ref={ref} className="w-full" data-testid="integer-line">
      <svg
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="img"
        aria-label={label}
        className="block text-fg-secondary"
      >
        <defs>
          <marker
            id={arrow}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 8 4 0 8z" fill="currentColor" />
          </marker>
        </defs>
        <line x1={x(min)} y1={BASE} x2={x(max)} y2={BASE} stroke="currentColor" strokeWidth="1.5" />
        {span ? (
          <line
            data-testid="span"
            data-from={Math.min(...span)}
            data-to={Math.max(...span)}
            x1={x(Math.min(...span))}
            y1={BASE}
            x2={x(Math.max(...span))}
            y2={BASE}
            strokeWidth="5"
            className="stroke-focus"
          />
        ) : null}
        {ticks.map((n) => {
          const labelled = everyOne || n % 5 === 0 || points.includes(n);
          return (
            <g key={n}>
              <line
                x1={x(n)}
                y1={BASE - (n === 0 ? 8 : 5)}
                x2={x(n)}
                y2={BASE + (n === 0 ? 8 : 5)}
                stroke="currentColor"
                strokeWidth={n === 0 ? 1.5 : 1}
              />
              {labelled ? (
                <text
                  x={x(n)}
                  y={BASE + 24}
                  textAnchor="middle"
                  className="fill-fg-secondary font-mono"
                  fontSize="12"
                >
                  {signed(n)}
                </text>
              ) : null}
            </g>
          );
        })}
        {hops.map((h, i) => {
          const a = x(h.from);
          const b = x(h.to);
          const rise = Math.min(40, 10 + Math.abs(b - a) * 0.6);
          return (
            <path
              key={i}
              data-hop={`${h.from}>${h.to}`}
              d={`M${a} ${BASE - 6}Q${(a + b) / 2} ${BASE - 6 - rise * 2} ${b} ${BASE - 6}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-fg"
              markerEnd={`url(#${arrow})`}
            />
          );
        })}
        {points.map((n) => (
          <circle key={n} data-point={n} cx={x(n)} cy={BASE} r="5" className="fill-focus" />
        ))}
      </svg>
    </div>
  );
}
