"use client";

import type { ReactNode } from "react";

export type Scale = { x: (v: number) => number; y: (v: number) => number };

/** Axes with a light unit grid; children draw in mathematical coordinates through the scale. */
export function Plot({
  xmin,
  xmax,
  ymin,
  ymax,
  width = 520,
  height = 360,
  label,
  children,
}: {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  width?: number;
  height?: number;
  label: string;
  children: (s: Scale) => ReactNode;
}) {
  const pad = 24;
  const x = (v: number) => pad + ((v - xmin) / (xmax - xmin)) * (width - 2 * pad);
  const y = (v: number) => height - pad - ((v - ymin) / (ymax - ymin)) * (height - 2 * pad);
  const stepX = xmax - xmin > 24 ? 5 : 1;
  const stepY = ymax - ymin > 24 ? 5 : 1;
  const xs: number[] = [];
  for (let v = Math.ceil(xmin / stepX) * stepX; v <= xmax; v += stepX) xs.push(v);
  const ys: number[] = [];
  for (let v = Math.ceil(ymin / stepY) * stepY; v <= ymax; v += stepY) ys.push(v);
  const labelEvery = (n: number, span: number) => (span > 12 ? n % (span > 40 ? 10 : 5) === 0 : n % 2 === 0) && n !== 0;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} style={{ width: "100%", maxWidth: width }}>
      <defs>
        <clipPath id={`clip-${width}-${height}`}>
          <rect x={pad} y={pad} width={width - 2 * pad} height={height - 2 * pad} />
        </clipPath>
      </defs>
      {xs.map((v) => (
        <line key={`gx${v}`} x1={x(v)} x2={x(v)} y1={y(ymin)} y2={y(ymax)} stroke="currentColor" opacity={0.08} />
      ))}
      {ys.map((v) => (
        <line key={`gy${v}`} x1={x(xmin)} x2={x(xmax)} y1={y(v)} y2={y(v)} stroke="currentColor" opacity={0.08} />
      ))}
      {ymin <= 0 && ymax >= 0 ? <line x1={x(xmin)} x2={x(xmax)} y1={y(0)} y2={y(0)} stroke="currentColor" opacity={0.55} /> : null}
      {xmin <= 0 && xmax >= 0 ? <line x1={x(0)} x2={x(0)} y1={y(ymin)} y2={y(ymax)} stroke="currentColor" opacity={0.55} /> : null}
      {xs
        .filter((v) => labelEvery(v, xmax - xmin))
        .map((v) => (
          <text key={`lx${v}`} x={x(v)} y={Math.min(height - 6, Math.max(14, y(0) + 16))} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.6}>
            {v}
          </text>
        ))}
      {ys
        .filter((v) => labelEvery(v, ymax - ymin))
        .map((v) => (
          <text key={`ly${v}`} x={Math.max(14, Math.min(width - 6, x(0) - 6))} y={y(v) + 4} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.6}>
            {v}
          </text>
        ))}
      <g clipPath={`url(#clip-${width}-${height})`}>{children({ x, y })}</g>
    </svg>
  );
}

/** An SVG path for y = f(x) across [a, b], broken wherever f is undefined or leaves the frame by far. */
export function curve(f: (x: number) => number, a: number, b: number, s: Scale, n = 240, limit = 1e4, jump = Infinity): string {
  let d = "";
  let pen = false;
  let last = NaN;
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n;
    const v = f(t);
    if (!Number.isFinite(v) || Math.abs(v) > limit) {
      pen = false;
      continue;
    }
    // A leap between neighbouring samples larger than `jump` is a break in the graph, not a steep stretch.
    if (pen && Math.abs(v - last) > jump) pen = false;
    d += `${pen ? "L" : "M"}${s.x(t).toFixed(2)} ${s.y(v).toFixed(2)} `;
    pen = true;
    last = v;
  }
  return d;
}

/** A number written for a reader: whole numbers plainly, others to at most three decimals, minus as −. */
export function fmt(n: number, places = 3): string {
  const r = Math.round(n * 10 ** places) / 10 ** places;
  const s = Object.is(r, -0) ? "0" : String(r);
  return s.replace("-", "−");
}

/** Signed term for building expressions: " + 3", " − 3". */
export function signed(n: number): string {
  return n < 0 ? ` − ${fmt(-n)}` : ` + ${fmt(n)}`;
}
