"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { type Pt, pts } from "./ode";

const F = ([x, y]: Pt): Pt => [y - x * x * x + x, -x];

/** Follow the van der Pol solution from (0, y) on the positive y-axis to its first crossing of the negative y-axis, and return that crossing α(y) with the path. */
function half(y: number): { a: number; path: Pt[] } {
  let p: Pt = [0, y];
  const path: Pt[] = [p];
  const h = 0.004;
  for (let i = 0; i < 20000; i++) {
    const k1 = F(p);
    const k2 = F([p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]]);
    const k3 = F([p[0] + (h / 2) * k2[0], p[1] + (h / 2) * k2[1]]);
    const k4 = F([p[0] + h * k3[0], p[1] + h * k3[1]]);
    const q: Pt = [p[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
    if (i > 0 && q[0] <= 0) {
      const u = p[0] / (p[0] - q[0]);
      const a = p[1] + u * (q[1] - p[1]);
      path.push([0, a]);
      return { a, path };
    }
    p = q;
    path.push(p);
  }
  return { a: NaN, path };
}

/** Hirsch, Smale and Devaney section 12.3: the semi-Poincaré map α from the positive to the negative y-axis for x′ = y − x³ + x, y′ = −x, and δ(y) = (α(y)² − y²)/2, the change in W = (x² + y²)/2 over half a turn. By the odd symmetry of the field, the solution through (0, y) is periodic exactly when α(y) = −y, that is δ(y) = 0. */
export function HalfReturn() {
  const [k, setK] = useState(8);
  const y0 = k / 4;
  const { a, path } = half(y0);
  const d = (a * a - y0 * y0) / 2;
  const grid = Array.from({ length: 61 }, (_, i) => 0.1 + (3.9 * i) / 60);
  const dv = grid.map((g) => {
    const r = half(g).a;
    return (r * r - g * g) / 2;
  });
  const delta = (z: number) => {
    const i = Math.min(59, Math.max(0, Math.floor(((z - 0.1) / 3.9) * 60)));
    const t = (z - grid[i]) / (grid[i + 1] - grid[i]);
    return dv[i] + t * (dv[i + 1] - dv[i]);
  };
  let root = NaN;
  for (let i = 0; i < 60; i++) {
    if (dv[i] > 0 && dv[i + 1] <= 0) {
      let lo = grid[i];
      let hi = grid[i + 1];
      for (let j = 0; j < 30; j++) {
        const m = (lo + hi) / 2;
        const r = half(m).a;
        if ((r * r - m * m) / 2 > 0) lo = m;
        else hi = m;
      }
      root = (lo + hi) / 2;
      break;
    }
  }
  const mirror: Pt[] = path.map(([x, y]) => [-x, -y]);
  return (
    <Viz label="Half a turn of the van der Pol equation">
      <Controls>
        <Stepper label="start y" value={k} min={1} max={16} onChange={setK} format={(v) => fmt(v / 4, 2)} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Plot xmin={-3} xmax={3} ymin={-4} ymax={4} width={270} height={330} label="The solution from (0, y) to the negative y-axis, its mirror image through the origin, and the nullcline y = x³ − x.">
          {(s) => (
            <>
              <path d={curve((x) => x * x * x - x, -3, 3, s, 300, 8)} fill="none" stroke="var(--error)" strokeWidth={1.5} />
              <line x1={s.x(0)} y1={s.y(-4)} x2={s.x(0)} y2={s.y(4)} stroke="currentColor" strokeOpacity={0.4} />
              <polyline points={pts(mirror, s)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 3" />
              <polyline points={pts(path, s)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
              <circle cx={s.x(0)} cy={s.y(y0)} r={4} fill="var(--link)" />
              <circle cx={s.x(0)} cy={s.y(a)} r={4} fill="var(--error)" />
            </>
          )}
        </Plot>
        <Plot xmin={0} xmax={4} ymin={-6} ymax={2} width={270} height={330} label="The graph of δ(y), with the current start marked.">
          {(s) => (
            <>
              <path d={curve(delta, 0.1, 4, s, 200)} fill="none" stroke="var(--link)" strokeWidth={2} />
              <circle cx={s.x(y0)} cy={s.y(d)} r={4} fill="var(--error)" />
              {Number.isFinite(root) && <circle cx={s.x(root)} cy={s.y(0)} r={4} fill="var(--success)" />}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        From (0, {fmt(y0, 2)}) the solution first meets the negative y-axis at α = {fmt(a, 4)}, so δ = {fmt(d, 4)}.{" "}
        {d > 0 ? "W grew over the half turn: the solution moves outward." : "W shrank over the half turn: the solution moves inward."} δ changes sign once, near y = {fmt(root, 4)}; there α(y) = −y and
        the half turn closes up with its mirror image into the unique periodic solution.
      </Readout>
    </Viz>
  );
}
