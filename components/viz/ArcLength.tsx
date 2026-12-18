"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "pow32" | "sq" | "sin" | "sqrt" | "x10";
type Ex = { name: string; f: (x: number) => number; df: (x: number) => number; a: number; b: number; win: [number, number, number, number] };
const EX: Record<Key, Ex> = {
  pow32: { name: "y = 2x^(3/2) on [0, 1]", f: (x) => 2 * Math.pow(x, 1.5), df: (x) => 3 * Math.sqrt(x), a: 0, b: 1, win: [-0.2, 1.3, -2.3, 2.3] },
  sq: { name: "y = x² on [1, 3]", f: (x) => x * x, df: (x) => 2 * x, a: 1, b: 3, win: [0, 3.4, -9.5, 9.5] },
  sin: { name: "y = sin x on [0, π]", f: Math.sin, df: Math.cos, a: 0, b: Math.PI, win: [-0.2, 3.4, -1.3, 1.3] },
  sqrt: { name: "y = √x on [1, 4]", f: Math.sqrt, df: (x) => 0.5 / Math.sqrt(x), a: 1, b: 4, win: [0, 4.4, -2.3, 2.3] },
  x10: { name: "y = x^10 on [0, 1]", f: (x) => Math.pow(x, 10), df: (x) => 10 * Math.pow(x, 9), a: 0, b: 1, win: [-0.1, 1.2, -1.2, 1.2] },
};
const NS = [1, 2, 4, 8, 16, 64];

function integral(g: (x: number) => number, a: number, b: number) {
  const n = 4000;
  const h = (b - a) / n;
  let t = 0;
  for (let i = 0; i < n; i++) t += g(a + (i + 0.5) * h);
  return t * h;
}

/** A curve approximated by a polygon: the polygon's length (or the frustum bands it sweeps out) tends to the integral. */
export function ArcLength() {
  const [key, setKey] = useState<Key>("pow32");
  const [mode, setMode] = useState<"length" | "surface">("length");
  const [ni, setNi] = useState(2);
  const E = EX[key];
  const n = NS[ni];
  const dx = (E.b - E.a) / n;
  const pts = Array.from({ length: n + 1 }, (_, i) => [E.a + i * dx, E.f(E.a + i * dx)] as const);
  let poly = 0;
  let bands = 0;
  for (let i = 1; i <= n; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    poly += seg;
    bands += Math.PI * (pts[i - 1][1] + pts[i][1]) * seg;
  }
  const L = integral((x) => Math.sqrt(1 + E.df(x) ** 2), E.a, E.b);
  const S = integral((x) => 2 * Math.PI * E.f(x) * Math.sqrt(1 + E.df(x) ** 2), E.a, E.b);
  const [x0, x1, y0, y1] = E.win;
  return (
    <Viz label="arc length and surface area">
      <Controls>
        <Choice label="Curve" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((v) => ({ value: v, label: EX[v].name }))} />
        <Choice label="Measure" value={mode} onChange={setMode} options={[{ value: "length", label: "arc length" }, { value: "surface", label: "surface area about the x-axis" }]} />
      </Controls>
      <Controls>
        <Stepper label="segments" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(i) => String(NS[i])} />
      </Controls>
      <p className="mono-line">
        {mode === "length" ? (
          <>polygon length = {fmt(poly, 5)} · <span className="hot">∫ √(1 + f′(x)²) dx = {fmt(L, 5)}</span></>
        ) : (
          <>sum of frustum areas π(r₁ + r₂)ℓ = {fmt(bands, 5)} · <span className="hot">∫ 2πf(x)√(1 + f′(x)²) dx = {fmt(S, 5)}</span></>
        )}
      </p>
      <Plot xmin={x0} xmax={x1} ymin={mode === "surface" ? y0 : Math.min(0, y0 * 0.15)} ymax={y1} width={480} height={300} label={`The curve ${E.name} with an inscribed polygon of ${n} segments.`}>
        {(s) => (
          <>
            {mode === "surface"
              ? pts.slice(1).map((p, i) => {
                  const q = pts[i];
                  return (
                    <g key={i}>
                      <polygon points={`${s.x(q[0])},${s.y(q[1])} ${s.x(p[0])},${s.y(p[1])} ${s.x(p[0])},${s.y(-p[1])} ${s.x(q[0])},${s.y(-q[1])}`} fill="var(--link)" opacity={i % 2 ? 0.18 : 0.3} />
                      <ellipse cx={s.x(p[0])} cy={s.y(0)} rx={Math.max(1.5, Math.abs(s.y(p[1]) - s.y(0)) * 0.18)} ry={Math.abs(s.y(p[1]) - s.y(0))} fill="none" stroke="var(--link)" />
                    </g>
                  );
                })
              : null}
            <path d={curve(E.f, E.a, E.b, s, 400)} fill="none" stroke="currentColor" strokeWidth={2} />
            {mode === "surface" ? <path d={curve((x) => -E.f(x), E.a, E.b, s, 400)} fill="none" stroke="currentColor" strokeWidth={1} strokeDasharray="4 3" /> : null}
            <polyline points={pts.map((p) => `${s.x(p[0])},${s.y(p[1])}`).join(" ")} fill="none" stroke="var(--error)" strokeWidth={2} />
            {pts.map((p, i) => <circle key={i} cx={s.x(p[0])} cy={s.y(p[1])} r={n > 16 ? 1.5 : 3} fill="var(--error)" />)}
          </>
        )}
      </Plot>
      <Readout>
        {mode === "length"
          ? `Each red segment has length √(Δx² + Δy²) = Δx·√(1 + (Δy/Δx)²), and by the mean value theorem Δy/Δx = f′(c) for some c in the piece. So the polygon's length is a Riemann sum for √(1 + f′²). The polygon is always a little shorter than the curve, since a straight segment is the shortest path between its ends.`
          : `Each segment, spun about the x-axis, sweeps out a band that is part of a cone (a frustum) with lateral area π(r₁ + r₂)ℓ, where r₁ and r₂ are the heights of its ends and ℓ its length. Adding the bands and refining gives the surface area.`}
      </Readout>
    </Viz>
  );
}
