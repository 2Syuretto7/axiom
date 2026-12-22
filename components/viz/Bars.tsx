"use client";

export type Bar = { x: number | string; h: number; h2?: number; hot?: boolean };

/** A bar chart of a distribution, with an optional second series drawn as dots over the bars. */
export function Bars({ bars, label, width = 520, height = 200, max }: { bars: Bar[]; label: string; width?: number; height?: number; max?: number }) {
  const top = max ?? Math.max(1e-12, ...bars.map((b) => Math.max(b.h, b.h2 ?? 0)));
  const base = height - 20;
  const step = (width - 20) / bars.length;
  const every = Math.max(1, Math.ceil(bars.length / 20));
  const y = (v: number) => base - (Math.min(v, top) / top) * (base - 10);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} style={{ width: "100%", maxWidth: width, display: "block", margin: "0 auto" }}>
      <line x1={10} x2={width - 10} y1={base} y2={base} stroke="currentColor" opacity={0.5} />
      {bars.map((b, i) => (
        <g key={i}>
          <rect
            x={10 + i * step + step * 0.12}
            y={y(b.h)}
            width={step * 0.76}
            height={Math.max(0, base - y(b.h))}
            fill={b.hot ? "var(--error)" : "var(--link)"}
            opacity={b.hot ? 0.9 : 0.75}
          />
          {b.h2 !== undefined ? <circle cx={10 + (i + 0.5) * step} cy={y(b.h2)} r={Math.min(4, step * 0.3)} fill="var(--success)" /> : null}
          {i % every === 0 ? (
            <text x={10 + (i + 0.5) * step} y={height - 5} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.7}>
              {b.x}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
}
