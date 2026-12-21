"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { pts, rk1, type Pt } from "./ode";

const A = 5;
const STEPS = 200;

/** Hirsch, Smale and Devaney 1.4 and 1.5: the logistic equation with periodic harvesting x′ = 5x(1 − x) − h(1 + sin 2πt). The left panel follows solutions for five years; the right one draws the Poincaré map p(x0) = x(1) against the diagonal, with the cobweb of the chosen start. Fixed points of p are the periodic solutions. */
export function PoincareHarvest() {
  const [h100, setH] = useState(80);
  const [x100, setX] = useState(50);
  const h = h100 / 100;
  const x0 = x100 / 100;
  const f = (t: number, x: number) => A * x * (1 - x) - h * (1 + Math.sin(2 * Math.PI * t));
  const year = (v: number): number => {
    const r = rk1(f, 0, v, 1 / STEPS, STEPS, 50);
    return r.length === STEPS + 1 ? r[STEPS][1] : -Infinity;
  };
  const main = rk1(f, 0, x0, 1 / STEPS, 5 * STEPS, 50);
  const others = [0.05, 0.3, 0.6, 0.9, 1.2].map((v) => rk1(f, 0, v, 1 / STEPS, 5 * STEPS, 50));
  // The graph of p and its fixed points.
  const grid: Pt[] = [];
  for (let i = 0; i <= 120; i++) {
    const v = (1.2 * i) / 120;
    grid.push([v, year(v)]);
  }
  const fixed: number[] = [];
  for (let i = 0; i < grid.length - 1; i++) {
    const g0 = grid[i][1] - grid[i][0];
    const g1 = grid[i + 1][1] - grid[i + 1][0];
    if (Number.isFinite(g0) && Number.isFinite(g1) && g0 * g1 <= 0) {
      let lo = grid[i][0];
      let hi = grid[i + 1][0];
      for (let k = 0; k < 40; k++) {
        const m = (lo + hi) / 2;
        if ((year(lo) - lo) * (year(m) - m) <= 0) hi = m;
        else lo = m;
      }
      const z = (lo + hi) / 2;
      if (!fixed.some((q) => Math.abs(q - z) < 1e-3)) fixed.push(z);
    }
  }
  const cobweb: Pt[] = [[x0, 0]];
  let c = x0;
  for (let k = 0; k < 5; k++) {
    const n = year(c);
    if (!Number.isFinite(n) || n < -0.2) break;
    cobweb.push([c, n], [n, n]);
    c = n;
  }
  const p1 = year(x0);
  const dies = main[main.length - 1][0] < 5 - 1e-9 || main.some(([, v]) => v < 0);
  return (
    <Viz label="Periodic harvesting and the Poincaré map">
      <Controls>
        <Stepper label="h" value={h100} min={0} max={140} step={5} onChange={setH} format={(v) => fmt(v / 100, 2)} />
        <Stepper label="x(0)" value={x100} min={0} max={120} step={5} onChange={setX} format={(v) => fmt(v / 100, 2)} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
        <Plot xmin={0} xmax={5} ymin={-0.2} ymax={1.3} width={340} height={300} label={`Solutions of x′ = 5x(1 − x) − ${fmt(h, 2)}(1 + sin 2πt) over five years.`}>
          {(s) => (
            <>
              {[1, 2, 3, 4].map((t) => (
                <line key={t} x1={s.x(t)} x2={s.x(t)} y1={s.y(-0.2)} y2={s.y(1.3)} stroke="currentColor" opacity={0.25} strokeDasharray="3 4" />
              ))}
              {others.map((o, i) => (
                <polyline key={i} points={pts(o, s)} fill="none" stroke="currentColor" opacity={0.3} />
              ))}
              <polyline points={pts(main, s)} fill="none" stroke="var(--success)" strokeWidth={2.2} />
              {fixed.map((z, i) => (
                <circle key={i} cx={s.x(0)} cy={s.y(z)} r={4} fill="var(--link)" />
              ))}
            </>
          )}
        </Plot>
        <Plot xmin={0} xmax={1.2} ymin={0} ymax={1.2} width={300} height={300} label="The Poincaré map p against the diagonal, with the cobweb of the chosen start.">
          {(s) => (
            <>
              <line x1={s.x(0)} y1={s.y(0)} x2={s.x(1.2)} y2={s.y(1.2)} stroke="currentColor" opacity={0.5} />
              <polyline points={pts(grid.filter(([, v]) => Number.isFinite(v)), s)} fill="none" stroke="var(--link)" strokeWidth={2} />
              <polyline points={pts(cobweb, s)} fill="none" stroke="var(--success)" strokeWidth={1.5} />
              {fixed.map((z, i) => (
                <circle key={i} cx={s.x(z)} cy={s.y(z)} r={4.5} fill="var(--link)" />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        With h = {fmt(h, 2)}, {Number.isFinite(p1) && p1 > -0.2 ? `p(${fmt(x0, 2)}) = ${fmt(p1, 3)}` : `the solution from ${fmt(x0, 2)} dies out within a year`}.{" "}
        {fixed.length === 0
          ? "The graph of p lies below the diagonal: p has no fixed point, so there is no periodic solution and every population is fished out."
          : `p has ${fixed.length === 1 ? "one fixed point" : "two fixed points"}, ${fixed.map((z) => fmt(z, 3)).join(" and ")}: ${fixed.length === 1 ? "a single periodic solution, near the critical harvest h*" : "two periodic solutions of period 1, the lower repelling and the upper attracting"}.`}{" "}
        {dies && Number.isFinite(p1) && p1 > -0.2 ? "This population dies out within five years." : ""}
      </Readout>
    </Viz>
  );
}
