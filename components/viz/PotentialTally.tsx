"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type V = [number, number];
type PKey = "line" | "wiggle" | "loop";
const phi = (x: number, y: number) => x * x * y + Math.sin(x) - y * y / 2;
const grad = (x: number, y: number): V => [2 * x * y + Math.cos(x), x * x - y];
const A: V = [-1, -0.5];
const B: V = [1.2, 0.8];
const PATHS: Record<PKey, { name: string; a: (t: number) => V }> = {
  line: { name: "straight", a: (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t] },
  wiggle: { name: "wiggly", a: (t) => [A[0] + (B[0] - A[0]) * t + 0.3 * Math.sin(5 * Math.PI * t), A[1] + (B[1] - A[1]) * t + 0.5 * Math.sin(3 * Math.PI * t)] },
  loop: { name: "with a loop", a: (t) => [A[0] + (B[0] - A[0]) * t + 0.5 * Math.sin(2 * Math.PI * t), A[1] + (B[1] - A[1]) * t - 0.6 * Math.sin(2 * Math.PI * t) * Math.cos(Math.PI * t)] },
};
const G = 30;

/** For f = ∇φ, the running line integral of f along any path equals φ(α(t)) − φ(a): the second fundamental theorem for line integrals. */
export function PotentialTally() {
  const [pk, setPk] = useState<PKey>("wiggle");
  const [pct, setPct] = useState(60);
  const P = PATHS[pk];
  const u = pct / 100;
  const n = 600;
  let w = 0;
  for (let i = 0; i < n; i++) {
    const t0 = (i / n) * u;
    const t1 = ((i + 1) / n) * u;
    const p0 = P.a(t0);
    const p1 = P.a(t1);
    const m: V = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    const g = grad(m[0], m[1]);
    w += g[0] * (p1[0] - p0[0]) + g[1] * (p1[1] - p0[1]);
  }
  const [px, py] = P.a(u);
  const diff = phi(px, py) - phi(A[0], A[1]);
  const cells: { x: number; y: number; v: number }[] = [];
  for (let i = 0; i < G; i++)
    for (let j = 0; j < G; j++) {
      const x = -1.8 + (3.6 * (i + 0.5)) / G;
      const y = -1.5 + (3 * (j + 0.5)) / G;
      cells.push({ x, y, v: phi(x, y) });
    }
  const wx = 3.6 / G;
  const wy = 3 / G;
  return (
    <Viz label="Work equals the change in potential">
      <Controls>
        <Choice<PKey> label="Path" value={pk} onChange={setPk} options={(Object.keys(PATHS) as PKey[]).map((k) => ({ value: k, label: PATHS[k].name }))} />
        <Stepper label="progress (%)" value={pct} min={0} max={100} step={5} onChange={setPct} />
      </Controls>
      <Plot xmin={-1.8} xmax={1.8} ymin={-1.5} ymax={1.5} width={380} height={320} label={`A map of φ(x, y) = x²y + sin x − y²/2 (blue high, red low) and a ${P.name} path from (−1, −0.5) to (1.2, 0.8).`}>
        {(s) => (
          <>
            {cells.map((c, k) => (
              <rect key={k} x={s.x(c.x - wx / 2).toFixed(1)} y={s.y(c.y + wy / 2).toFixed(1)} width={(s.x(wx) - s.x(0) + 0.5).toFixed(1)} height={(s.y(0) - s.y(wy) + 0.5).toFixed(1)} fill={c.v >= 0 ? "var(--link)" : "var(--error)"} opacity={Math.min(0.6, 0.05 + 0.25 * Math.abs(c.v)).toFixed(2)} />
            ))}
            <path d={Array.from({ length: 121 }, (_, i) => P.a(i / 120)).map(([x, y], i) => `${i ? "L" : "M"} ${s.x(x).toFixed(1)} ${s.y(y).toFixed(1)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={1.5} opacity={0.4} />
            <path d={Array.from({ length: 121 }, (_, i) => P.a((i / 120) * u)).map(([x, y], i) => `${i ? "L" : "M"} ${s.x(x).toFixed(1)} ${s.y(y).toFixed(1)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={3} />
            <circle cx={s.x(px)} cy={s.y(py)} r={5} fill="currentColor" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        ∫ ∇φ · dα so far = {fmt(w, 5)} · φ(α(t)) − φ(a) = {fmt(diff, 5)} · full path: φ(b) − φ(a) = {fmt(phi(B[0], B[1]) - phi(A[0], A[1]), 5)}
      </p>
      <Readout>
        {`At every moment the accumulated work equals the rise in φ, because d/dt φ(α(t)) = ∇φ(α(t)) · α′(t) by the chain rule. So whichever path you choose, the total is φ(b) − φ(a): the integral of a gradient depends only on the endpoints.`}
      </Readout>
    </Viz>
  );
}
