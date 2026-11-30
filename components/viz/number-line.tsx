"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";

/** How wide an element is, kept up to date, so drawings can use real pixels and real text sizes. */
export function useWidth<T extends HTMLElement>(fallback = 320) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth || fallback);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [fallback]);
  return { ref, width };
}

export type Hop = {
  from: number;
  to: number;
  /** A hop that has nowhere to land is drawn dashed, in the warning colour. */
  lost?: boolean;
};

const HEIGHT = 96;
const BASE = 64;

/**
 * A number line from `min` to `max` with hops drawn as arcs above it. Whole
 * numbers below zero are not drawn: a hop that would land there falls off the
 * left end, which is how subtraction shows where it runs out.
 */
export function NumberLine({
  min = 0,
  max,
  hops,
  points = [],
  label,
}: {
  min?: number;
  max: number;
  hops: Hop[];
  /** Numbers to mark with a dot. */
  points?: number[];
  label: string;
}) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const arrow = `hop-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const pad = 16;
  const unit = (width - 2 * pad) / (max - min);
  const x = (n: number) => pad + (n - min) * unit;
  const everyOne = unit >= 26;
  const ticks = Array.from({ length: max - Math.max(0, min) + 1 }, (_, i) => Math.max(0, min) + i);

  return (
    <div ref={ref} className="w-full" data-testid="number-line">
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
        <line
          x1={x(Math.max(0, min))}
          y1={BASE}
          x2={x(max)}
          y2={BASE}
          stroke="currentColor"
          strokeWidth="1.5"
        />
        {ticks.map((n) => {
          const labelled = everyOne || n % 5 === 0 || points.includes(n);
          return (
            <g key={n}>
              <line
                x1={x(n)}
                y1={BASE - 5}
                x2={x(n)}
                y2={BASE + 5}
                stroke="currentColor"
                strokeWidth="1"
              />
              {labelled ? (
                <text
                  x={x(n)}
                  y={BASE + 22}
                  textAnchor="middle"
                  className="fill-fg-secondary font-mono"
                  fontSize="12"
                >
                  {n}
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
              data-lost={h.lost ? "true" : undefined}
              d={`M${a} ${BASE - 6}Q${(a + b) / 2} ${BASE - 6 - rise * 2} ${b} ${BASE - 6}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray={h.lost ? "4 4" : undefined}
              className={h.lost ? "text-warning" : "text-fg"}
              markerEnd={`url(#${arrow})`}
            />
          );
        })}
        {points.map((n) => (
          <circle key={n} cx={x(n)} cy={BASE} r="5" className="fill-focus" />
        ))}
      </svg>
    </div>
  );
}
