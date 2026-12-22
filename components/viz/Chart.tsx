"use client";

import { useId, type ReactNode } from "react";
import type { Scale } from "./plot";

/** Round tick positions, about n of them, across [a, b]. */
function ticks(a: number, b: number, n: number): number[] {
  const raw = (b - a) / n;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((m) => m >= raw) ?? 10 * mag;
  const out: number[] = [];
  for (let k = Math.ceil(a / step - 1e-9); k * step <= b + 1e-9 * step; k++) out.push(k * step);
  return out;
}
const show = (v: number) => String(Number(v.toPrecision(6)));

/** Axes along the left and bottom with ticks at round numbers for any range, for graphs of probabilities, densities and sample paths. */
export function Chart({
  x: [x0, x1],
  y: [y0, y1],
  width = 520,
  height = 200,
  label,
  children,
}: {
  x: [number, number];
  y: [number, number];
  width?: number;
  height?: number;
  label: string;
  children: (s: Scale) => ReactNode;
}) {
  const id = useId();
  const L = 40;
  const R = 18;
  const T = 10;
  const B = 22;
  const x = (v: number) => L + ((v - x0) / (x1 - x0)) * (width - L - R);
  const y = (v: number) => height - B - ((v - y0) / (y1 - y0)) * (height - T - B);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} style={{ width: "100%", maxWidth: width, display: "block", margin: "0 auto" }}>
      <defs>
        <clipPath id={id}>
          <rect x={L} y={T - 4} width={width - L - R + 4} height={height - T - B + 4} />
        </clipPath>
      </defs>
      {ticks(x0, x1, 8).map((v) => (
        <g key={`x${v}`}>
          <line x1={x(v)} x2={x(v)} y1={T} y2={height - B} stroke="currentColor" opacity={0.08} />
          <text x={x(v)} y={height - 7} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.65}>
            {show(v)}
          </text>
        </g>
      ))}
      {ticks(y0, y1, Math.max(2, Math.round(height / 45))).map((v) => (
        <g key={`y${v}`}>
          <line x1={L} x2={width - R} y1={y(v)} y2={y(v)} stroke="currentColor" opacity={0.08} />
          <text x={L - 5} y={y(v) + 4} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.65}>
            {show(v)}
          </text>
        </g>
      ))}
      <line x1={L} x2={width - R} y1={y(Math.max(y0, Math.min(y1, 0)))} y2={y(Math.max(y0, Math.min(y1, 0)))} stroke="currentColor" opacity={0.55} />
      <line x1={L} x2={L} y1={T} y2={height - B} stroke="currentColor" opacity={0.35} />
      <g clipPath={`url(#${id})`}>{children({ x, y })}</g>
    </svg>
  );
}
