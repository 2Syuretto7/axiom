"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type FKey = "bump" | "wave" | "cubic";
const FS: Record<FKey, { name: string; f: (t: number) => number }> = {
  bump: { name: "a smooth bump", f: (t) => Math.exp(-12 * (t - 0.4) * (t - 0.4)) },
  wave: { name: "sin 2πt + ½ cos 6πt", f: (t) => 0.5 * Math.sin(2 * Math.PI * t) + 0.25 * Math.cos(6 * Math.PI * t) + 0.5 },
  cubic: { name: "4t²(1 − t) + ¼", f: (t) => 4 * t * t * (1 - t) + 0.25 },
};

/** Rudin 7.32 and Pugh Theorem 20 (Stone–Weierstrass), steps 3 and 4 of the proof, with the algebra of polynomials and its simplest members, lines. For each grid point x, gₓ is the maximum of the lines through (x, f(x)) and (y, f(y)); then h is the minimum of the gₓ. Max and min are available in the uniform closure of the algebra because |u| is a uniform limit of polynomials in u. */
export function LatticeApprox() {
  const [fk, setFk] = useState<FKey>("bump");
  const [m, setM] = useState(6);
  const [xi, setXi] = useState(2);
  const f = FS[fk].f;
  const grid = Array.from({ length: m + 1 }, (_, i) => i / m);
  const line = (x: number, y: number) => (t: number) => (y === x ? f(x) : f(x) + ((f(y) - f(x)) * (t - x)) / (y - x));
  const g = (x: number) => (t: number) => Math.max(...grid.map((y) => line(x, y)(t)));
  const h = (t: number) => Math.min(...grid.map((x) => g(x)(t)));
  const ts = Array.from({ length: 301 }, (_, i) => i / 300);
  const x0 = grid[Math.min(xi, m)];
  let err = 0;
  ts.forEach((t) => (err = Math.max(err, Math.abs(h(t) - f(t)))));
  return (
    <Viz label="Stone–Weierstrass: building f from max and min">
      <Controls>
        <Choice label="Function" value={fk} onChange={setFk} options={(Object.keys(FS) as FKey[]).map((k) => ({ value: k, label: FS[k].name }))} />
        <Stepper label="grid points" value={m} min={2} max={24} onChange={(v) => { setM(v); setXi(Math.min(xi, v)); }} />
        <Stepper label="x (grid index)" value={Math.min(xi, m)} min={0} max={m} onChange={setXi} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={-0.4} ymax={1.4} width={480} height={300} label={`The lines through (x, f(x)) for x = ${fmt(x0, 3)}, their maximum gₓ, and the minimum h of all the gₓ, for ${FS[fk].name}.`}>
        {(s) => (
          <>
            {grid.map((y, j) => (
              <polyline key={j} points={ts.map((t) => `${s.x(t)},${s.y(Math.max(-0.4, Math.min(1.4, line(x0, y)(t))))}`).join(" ")} fill="none" stroke="currentColor" opacity={0.18} />
            ))}
            <polyline points={ts.map((t) => `${s.x(t)},${s.y(Math.min(1.4, g(x0)(t)))}`).join(" ")} fill="none" stroke="var(--error)" strokeWidth={1.4} />
            <polyline points={ts.map((t) => `${s.x(t)},${s.y(f(t))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={2} />
            <polyline points={ts.map((t) => `${s.x(t)},${s.y(h(t))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} strokeDasharray="5 3" />
            <circle cx={s.x(x0)} cy={s.y(f(x0))} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`Red: gₓ for x = ${fmt(x0, 3)}, the maximum of the grey lines; it equals f at x and lies above f − ε nearly everywhere. Blue dashed: h = minimum of all the gₓ. Largest error |h − f| on [0, 1]: ${fmt(err, 4)}.`}
      </Readout>
    </Viz>
  );
}
