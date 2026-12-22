"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { expDraw, rng } from "./prob";

type T = { f: (x: number) => number; g: (x: number) => number; draw: (u: () => number) => number; b: number; y: number; best: number };
const S: Record<string, T> = {
  "a beta density": { f: (x) => (x > 0 && x < 1 ? 60 * x ** 3 * (1 - x) ** 2 : 0), g: () => 1, draw: (u) => u(), b: 1, y: 3.1, best: 60 * 0.6 ** 3 * 0.4 ** 2 },
  "half a bell": { f: (x) => Math.sqrt(2 / Math.PI) * Math.exp((-x * x) / 2), g: (x) => Math.exp(-x), draw: (u) => expDraw(u, 1), b: 4, y: 3, best: Math.sqrt((2 * Math.E) / Math.PI) },
  "two humps": { f: (x) => (x > 0 && x < 1 ? 1 - Math.cos(4 * Math.PI * x) : 0), g: () => 1, draw: (u) => u(), b: 1, y: 3.1, best: 2 },
};

/** Ross, section 10.2.2: points fall evenly under the roof c g; those under the target f are kept. */
export function RejectionSampler() {
  const [kind, setKind] = useState("a beta density");
  const [extra, setExtra] = useState(0);
  const [n, setN] = useState(200);
  const { f, g, draw, b, y, best } = S[kind];
  const c = best * (1 + extra / 10);
  const u = rng(5 + kind.length);
  const pts = Array.from({ length: n }, () => {
    const x = draw(u);
    const h = u() * c * g(x);
    return { x, h, ok: h <= f(x) };
  });
  const kept = pts.filter((p) => p.ok);
  const cells = 20;
  const w = b / cells;
  const hist = Array.from({ length: cells }, (_, i) => kept.filter((p) => p.x >= i * w && p.x < (i + 1) * w).length / Math.max(1, kept.length) / w);
  return (
    <Viz label="keep what falls under the curve">
      <Choice label="target" options={Object.keys(S).map((k) => ({ value: k, label: k }))} value={kind} onChange={(k) => { setKind(k); setN(200); }} />
      <Controls>
        <Stepper label="roof higher than needed" value={extra} min={0} max={10} step={2} format={(v) => `${v * 10}%`} onChange={setExtra} />
        <button type="button" className="viz-button" onClick={() => setN(Math.min(6400, n * 2))}>
          twice as many points
        </button>
        <button type="button" className="viz-button" onClick={() => setN(200)}>
          start again
        </button>
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <div style={{ flex: "1 1 260px" }}>
          <Chart x={[0, b]} y={[0, y]} width={320} height={230} label="Points under the roof; those under the target density are kept">
            {(s) => (
              <>
                {pts.slice(-1200).map((p, i) => (p.x <= b && p.h <= y ? <circle key={i} cx={s.x(p.x)} cy={s.y(p.h)} r={1.8} fill={p.ok ? "var(--success)" : "var(--error)"} opacity={p.ok ? 0.8 : 0.35} /> : null))}
                <path d={curve((x) => c * g(x), 0, b, s, 100, y)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeDasharray="5 4" />
                <path d={curve(f, 0, b, s, 160)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
              </>
            )}
          </Chart>
        </div>
        <div style={{ flex: "1 1 260px" }}>
          <Chart x={[0, b]} y={[0, y]} width={320} height={230} label="Histogram of the kept values, with the target density">
            {(s) => (
              <>
                {hist.map((h, i) => (
                  <rect key={i} x={s.x(i * w)} width={s.x(w) - s.x(0) - 1} y={s.y(Math.min(y, h))} height={s.y(0) - s.y(Math.min(y, h))} fill="var(--success)" opacity={0.45} />
                ))}
                <path d={curve(f, 0, b, s, 160)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
              </>
            )}
          </Chart>
        </div>
      </div>
      <Readout>
        Dashed: the roof c·g with c = {c.toFixed(3)}. Of {n} points {kept.length} are kept, {((100 * kept.length) / n).toFixed(1)} per cent; the theory says 1/c = {(100 / c).toFixed(1)} per cent. The histogram shows only the kept ones.
      </Readout>
    </Viz>
  );
}
