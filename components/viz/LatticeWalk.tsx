"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

/** Ross and Peköz, section 5.4: random walks on the line, in the plane and in space; how often do they come home? */
export function LatticeWalk() {
  const [d, setD] = useState(2);
  const [k, setK] = useState(2);
  const [seed, setSeed] = useState(1);
  const n = [100, 300, 1000, 3000, 10000][k];
  const walk = (u: () => number, keep: boolean) => {
    const x = [0, 0, 0];
    const path: number[][] = [[0, 0, 0]];
    let home = 0;
    let first = 0;
    for (let i = 1; i <= n; i++) {
      const r = Math.floor(u() * 2 * d);
      x[r >> 1] += r & 1 ? 1 : -1;
      if (!x[0] && !x[1] && !x[2]) {
        home++;
        if (!first) first = i;
      }
      if (keep) path.push([...x]);
    }
    return { path, home, first };
  };
  const main = walk(rng(seed * 23 + d), true);
  const u = rng(seed * 29 + d);
  const many = Array.from({ length: Math.min(400, Math.floor(600000 / n)) }, () => walk(u, false));
  const back = many.filter((w) => w.home > 0).length / many.length;
  const flat = main.path.map((p, i) => (d === 1 ? [i, -p[0]] : d === 2 ? [p[0], p[1]] : [p[0] - 0.5 * p[2], p[1] + 0.35 * p[2]]));
  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const sc = d === 1 ? [480 / Math.max(1, x1 - x0), 230 / Math.max(1, y1 - y0)] : [1, 1].map(() => Math.min(480 / Math.max(1, x1 - x0), 230 / Math.max(1, y1 - y0)));
  const X = (x: number) => 260 + (x - (x0 + x1) / 2) * sc[0];
  const Y = (y: number) => 130 + (y - (y0 + y1) / 2) * sc[1];
  return (
    <Viz label="coming home">
      <Controls>
        <Stepper label="dimensions" value={d} min={1} max={3} onChange={setD} />
        <Stepper label="steps" value={k} min={0} max={4} onChange={setK} format={(v) => String([100, 300, 1000, 3000, 10000][v])} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          another walk
        </button>
      </Controls>
      <svg viewBox="0 0 520 260" role="img" aria-label="The path of a random walk" style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto" }}>
        {d === 1 ? <line x1={10} x2={510} y1={Y(0)} y2={Y(0)} stroke="currentColor" opacity={0.4} /> : null}
        <polyline points={flat.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={n > 2000 ? 0.7 : 1.1} opacity={0.8} />
        <circle cx={X(0)} cy={Y(0)} r={5} fill="var(--success)" />
        <circle cx={X(flat[n][0])} cy={Y(flat[n][1])} r={5} fill="var(--error)" />
      </svg>
      <Readout>
        {d === 1 ? "Position against time" : d === 2 ? "The path in the plane" : "The path in space, seen from the side"}, from the green dot to the red one. This walk came home {main.home} {main.home === 1 ? "time" : "times"}{main.first ? `, first after ${main.first} steps` : ""}. Of {many.length} walks of {n} steps, {(100 * back).toFixed(0)}% came home at least once, {(many.reduce((s, w) => s + w.home, 0) / many.length).toFixed(1)} times on average.
      </Readout>
    </Viz>
  );
}
