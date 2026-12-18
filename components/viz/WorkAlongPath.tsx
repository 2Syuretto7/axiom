"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type V = [number, number];
type FKey = "rot" | "rad" | "mix";
type PKey = "upper" | "lower" | "line";
const FIELDS: Record<FKey, { name: string; f: (x: number, y: number) => V }> = {
  rot: { name: "(−y, x)", f: (x, y) => [-y, x] },
  rad: { name: "(x, y)", f: (x, y) => [x, y] },
  mix: { name: "(y², x)", f: (x, y) => [y * y, x] },
};
const PATHS: Record<PKey, { name: string; a: (t: number) => V; d: (t: number) => V }> = {
  upper: { name: "upper semicircle", a: (t) => [Math.cos(Math.PI * t), Math.sin(Math.PI * t)], d: (t) => [-Math.PI * Math.sin(Math.PI * t), Math.PI * Math.cos(Math.PI * t)] },
  lower: { name: "lower semicircle", a: (t) => [Math.cos(Math.PI * t), -Math.sin(Math.PI * t)], d: (t) => [-Math.PI * Math.sin(Math.PI * t), -Math.PI * Math.cos(Math.PI * t)] },
  line: { name: "segment", a: (t) => [1 - 2 * t, 0], d: () => [-2, 0] },
};

function work(f: (x: number, y: number) => V, p: (typeof PATHS)[PKey], upto: number) {
  const n = 400;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * upto;
    const [x, y] = p.a(t);
    const [fx, fy] = f(x, y);
    const [dx, dy] = p.d(t);
    s += (fx * dx + fy * dy) * (upto / n);
  }
  return s;
}

/** The line integral ∫ f · dα along three paths from (1, 0) to (−1, 0): the running total of f(α(t)) · α′(t) dt. */
export function WorkAlongPath() {
  const [fk, setFk] = useState<FKey>("rot");
  const [pk, setPk] = useState<PKey>("upper");
  const [pct, setPct] = useState(100);
  const F = FIELDS[fk];
  const P = PATHS[pk];
  const u = pct / 100;
  const now = work(F.f, P, u);
  const [px, py] = P.a(u);
  const grid: V[] = [];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) grid.push([i * 0.45, j * 0.45]);
  const totals = (Object.keys(PATHS) as PKey[]).map((k) => [PATHS[k].name, work(F.f, PATHS[k], 1)] as const);
  return (
    <Viz label="Work done along a path">
      <Controls>
        <Choice<FKey> label="Field f" value={fk} onChange={setFk} options={(Object.keys(FIELDS) as FKey[]).map((k) => ({ value: k, label: FIELDS[k].name }))} />
        <Choice<PKey> label="Path" value={pk} onChange={setPk} options={(Object.keys(PATHS) as PKey[]).map((k) => ({ value: k, label: PATHS[k].name }))} />
        <Stepper label="progress (%)" value={pct} min={0} max={100} step={5} onChange={setPct} />
      </Controls>
      <Plot xmin={-1.5} xmax={1.5} ymin={-1.4} ymax={1.4} width={380} height={340} label={`The field ${F.name} drawn as short arrows, and the ${P.name} from (1, 0) to (−1, 0), traversed ${pct} percent of the way.`}>
        {(s) => (
          <>
            {grid.map(([x, y], k) => {
              const [fx, fy] = F.f(x, y);
              const m = Math.hypot(fx, fy) || 1;
              const L = 0.16;
              return <line key={k} x1={s.x(x).toFixed(1)} y1={s.y(y).toFixed(1)} x2={s.x(x + (fx / m) * L).toFixed(1)} y2={s.y(y + (fy / m) * L).toFixed(1)} stroke="currentColor" opacity={0.35} />;
            })}
            <path d={Array.from({ length: 61 }, (_, i) => P.a(i / 60)).map(([x, y], i) => `${i ? "L" : "M"} ${s.x(x).toFixed(1)} ${s.y(y).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} opacity={0.4} />
            <path d={Array.from({ length: 61 }, (_, i) => P.a((i / 60) * u)).map(([x, y], i) => `${i ? "L" : "M"} ${s.x(x).toFixed(1)} ${s.y(y).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={3} />
            <circle cx={s.x(px)} cy={s.y(py)} r={5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <table className="viz-table">
        <thead>
          <tr>
            <th>path</th>
            <th>total work</th>
          </tr>
        </thead>
        <tbody>
          {totals.map(([name, w]) => (
            <tr key={name} className={name === P.name ? "hot" : undefined}>
              <td>{name}</td>
              <td>{fmt(w, 4)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mono-line">work so far along the {P.name}: {fmt(now, 4)}</p>
      <Readout>
        {fk === "rad"
          ? `For (x, y) = ∇(½(x² + y²)) every path gives the same work, the change in ½(x² + y²), which is 0 here because both ends lie on the unit circle. L1.3.21.2 proves that this always happens for gradients.`
          : `The three paths join the same two points, yet the work differs. The integral depends on the whole path, not only its ends; the field ${F.name} is not a gradient.`}
      </Readout>
    </Viz>
  );
}
