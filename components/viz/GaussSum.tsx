"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const PRIMES = ["3", "5", "7", "11", "13", "17", "19", "23", "29", "31"];

/** The partial sums of ζ^(a²), a = 0, …, p − 1: they end at √p or i√p. */
export function GaussSum({ start = "13" }: Record<string, string>) {
  const [p, setP] = useState(PRIMES.includes(start) ? start : "13");
  const n = Number(p);
  const [m, setM] = useState(n);
  const pts = [[0, 0]];
  for (let a = 0; a < n; a++) {
    const t = (2 * Math.PI * ((a * a) % n)) / n;
    const [x, y] = pts[pts.length - 1];
    pts.push([x + Math.cos(t), y + Math.sin(t)]);
  }
  const k = Math.min(m, n);
  const R = Math.sqrt(n);
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs) - 0.8, Math.max(...xs) + 0.8, Math.min(...ys) - 0.8, Math.max(...ys) + 0.8];
  const span = Math.max(x1 - x0, y1 - y0);
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const real = n % 4 === 1;
  return (
    <Viz label="adding up the squares of the clock">
      <Controls>
        <Choice label="Prime" value={p} onChange={(v) => (setP(v), setM(Number(v)))} options={PRIMES.map((v) => ({ value: v, label: v }))} />
      </Controls>
      <Controls>
        <Stepper label="terms added" value={k} min={0} max={n} onChange={setM} />
      </Controls>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <Plot xmin={cx - span / 2} xmax={cx + span / 2} ymin={cy - span / 2} ymax={cy + span / 2} width={380} height={380} label="path of the partial sums of the Gauss sum">
          {(s) => (
            <>
              <polyline points={pts.map(([x, y]) => `${s.x(x).toFixed(2)},${s.y(y).toFixed(2)}`).join(" ")} fill="none" stroke="currentColor" strokeOpacity={0.25} />
              <polyline points={pts.slice(0, k + 1).map(([x, y]) => `${s.x(x).toFixed(2)},${s.y(y).toFixed(2)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
              {pts.slice(0, k + 1).map(([x, y], i) => (
                <circle key={i} cx={s.x(x).toFixed(2)} cy={s.y(y).toFixed(2)} r={2.5} fill="var(--link)" />
              ))}
              <circle cx={s.x(real ? R : 0).toFixed(2)} cy={s.y(real ? 0 : R).toFixed(2)} r={6} fill="none" stroke="var(--error)" strokeWidth={2} />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        After {k} of {p} terms the sum is {pts[k][0].toFixed(3).replace("-", "−")} {pts[k][1] < -5e-4 ? "−" : "+"} {Math.abs(pts[k][1]).toFixed(3)}i. The red circle is at {real ? `√${p}` : `i√${p}`}, because {p} leaves the remainder {n % 4} when divided by 4. So g² = {real ? "" : "−"}
        {p}.
      </Readout>
    </Viz>
  );
}
