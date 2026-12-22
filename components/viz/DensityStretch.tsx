"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { phi } from "./prob";

type Kind = "square" | "root" | "exp" | "ln";
type Map = { f: (x: number) => number; F: (x: number) => number; g: (x: number) => number; d: (x: number) => number; x: [number, number]; y: [number, number]; X: string; Y: string };
const Phi1 = (x: number) => {
  let s = 0;
  const h = (x + 5) / 400;
  for (let i = 0; i < 400; i++) s += phi(-5 + (i + 0.5) * h) * h;
  return s;
};
const M: Record<Kind, Map> = {
  square: { f: (x) => (x > 0 && x < 1 ? 1 : 0), F: (x) => Math.min(1, Math.max(0, x)), g: (x) => x * x, d: (x) => 2 * x, x: [0, 1], y: [0, 1], X: "uniform on (0, 1)", Y: "X²" },
  root: { f: (x) => (x > 0 && x < 1 ? 1 : 0), F: (x) => Math.min(1, Math.max(0, x)), g: Math.sqrt, d: (x) => 0.5 / Math.sqrt(Math.max(x, 1e-9)), x: [0, 1], y: [0, 1], X: "uniform on (0, 1)", Y: "√X" },
  exp: { f: phi, F: Phi1, g: Math.exp, d: Math.exp, x: [-2.5, 2], y: [0, 7.5], X: "standard normal", Y: "e^X" },
  ln: { f: (x) => Math.exp(-x), F: (x) => 1 - Math.exp(-x), g: (x) => Math.exp(-x), d: (x) => Math.exp(-x), x: [0, 4], y: [0, 1], X: "exponential with rate 1", Y: "e^(−X)" },
};

/** Blitzstein and Hwang, section 8.1: slabs of equal probability carried over by g; where g stretches, the density falls. */
export function DensityStretch() {
  const [kind, setKind] = useState<Kind>("square");
  const [k, setK] = useState(6);
  const m = M[kind];
  const n = 12;
  const W = 520;
  const L = 24;
  const X = (x: number) => L + ((x - m.x[0]) / (m.x[1] - m.x[0])) * (W - 2 * L);
  const Y = (y: number) => L + ((y - m.y[0]) / (m.y[1] - m.y[0])) * (W - 2 * L);
  const edge = (i: number) => m.x[0] + ((m.x[1] - m.x[0]) * i) / n;
  const slabs = Array.from({ length: n }, (_, i) => {
    const a = edge(i);
    const b = edge(i + 1);
    const p = m.F(b) - m.F(a);
    const [c, d] = [m.g(a), m.g(b)].sort((s, t) => s - t);
    return { a, b, c, d, hx: p / (b - a), hy: p / (d - c), p };
  });
  const topX = Math.max(...slabs.map((s) => s.hx));
  const topY = Math.min(4, Math.max(...slabs.map((s) => s.hy)));
  const cur = slabs[k];
  const hue = (i: number) => (i === k ? "var(--error)" : "var(--link)");
  return (
    <Viz label="stretching a density">
      <Controls>
        <Choice
          label="map"
          value={kind}
          onChange={setKind}
          options={[
            { value: "square", label: "Y = X²" },
            { value: "root", label: "Y = √X" },
            { value: "exp", label: "Y = e^X" },
            { value: "ln", label: "Y = e^(−X)" },
          ]}
        />
        <Stepper label="slab" value={k} min={0} max={n - 1} onChange={setK} format={(v) => String(v + 1)} />
      </Controls>
      <svg viewBox={`0 0 ${W} 350`} role="img" aria-label="Slabs of probability above the x-axis, carried to the y-axis" style={{ width: "100%", maxWidth: W, display: "block", margin: "0 auto" }}>
        {slabs.map((s, i) => (
          <g key={i} fill={hue(i)} opacity={i === k ? 0.85 : 0.35} stroke="var(--canvas)">
            <rect x={X(s.a)} width={X(s.b) - X(s.a)} y={125 - (110 * s.hx) / topX} height={(110 * s.hx) / topX} />
            <rect x={Y(s.c)} width={Math.max(0.5, Y(s.d) - Y(s.c))} y={325 - (110 * Math.min(topY, s.hy)) / topY} height={(110 * Math.min(topY, s.hy)) / topY} />
          </g>
        ))}
        {slabs.map((s, i) => (
          <line key={i} x1={X(s.a)} y1={127} x2={Y(m.g(s.a))} y2={209} stroke="currentColor" opacity={0.25} />
        ))}
        <polygon points={`${X(cur.a)},127 ${X(cur.b)},127 ${Y(m.g(cur.b))},209 ${Y(m.g(cur.a))},209`} fill="var(--error)" opacity={0.2} />
        <line x1={L} x2={W - L} y1={125} y2={125} stroke="currentColor" />
        <line x1={L} x2={W - L} y1={325} y2={325} stroke="currentColor" />
        <text x={6} y={60} fontSize={12} fill="currentColor">
          X
        </text>
        <text x={6} y={270} fontSize={12} fill="currentColor">
          Y
        </text>
        {[0, 1].map((e) => (
          <g key={e} fontSize={11} fill="currentColor" textAnchor="middle">
            <text x={X(m.x[e])} y={138}>
              {m.x[e]}
            </text>
            <text x={Y(m.y[e])} y={340}>
              {m.y[e]}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        X is {m.X} and Y = {m.Y}. The red slab holds probability {cur.p.toFixed(4)} above and below. Its width goes from {(cur.b - cur.a).toFixed(3)} to {(cur.d - cur.c).toFixed(3)}, a stretch by {((cur.d - cur.c) / (cur.b - cur.a)).toFixed(3)} (in the middle |g′(x)| = {m.d((cur.a + cur.b) / 2).toFixed(3)}), so its height goes from {cur.hx.toFixed(3)} to {cur.hy.toFixed(3)}.
      </Readout>
    </Viz>
  );
}
