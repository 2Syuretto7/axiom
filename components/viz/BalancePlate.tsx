"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type RKey = "tri" | "half" | "para" | "quarter";
type DKey = "one" | "xy" | "sum" | "y";

const REGIONS: Record<RKey, { name: string; inside: (x: number, y: number) => boolean; box: [number, number, number, number] }> = {
  tri: { name: "triangle (0,0), (3,0), (0,3)", inside: (x, y) => x >= 0 && y >= 0 && x + y <= 3, box: [0, 3, 0, 3] },
  half: { name: "half disc x² + y² ≤ 4, y ≥ 0", inside: (x, y) => y >= 0 && x * x + y * y <= 4, box: [-2, 2, 0, 2] },
  para: { name: "under y = x², 0 ≤ x ≤ 2", inside: (x, y) => x >= 0 && x <= 2 && y >= 0 && y <= x * x, box: [0, 2, 0, 4] },
  quarter: { name: "quarter annulus 1 ≤ r ≤ 2", inside: (x, y) => x >= 0 && y >= 0 && x * x + y * y >= 1 && x * x + y * y <= 4, box: [0, 2, 0, 2] },
};

const DENS: Record<DKey, { name: string; rho: (x: number, y: number) => number }> = {
  one: { name: "ρ = 1 (uniform)", rho: () => 1 },
  xy: { name: "ρ = |xy|", rho: (x, y) => Math.abs(x * y) },
  sum: { name: "ρ = x + y + 3", rho: (x, y) => x + y + 3 },
  y: { name: "ρ = y", rho: (_x, y) => y },
};

const G = 80;

/** The centre of mass is the point where the lamina balances: the moments about lines through it vanish. */
export function BalancePlate() {
  const [rk, setRk] = useState<RKey>("tri");
  const [dk, setDk] = useState<DKey>("xy");
  const [cx, setCx] = useState(1);
  const [cy, setCy] = useState(1);
  const R = REGIONS[rk];
  const rho = DENS[dk].rho;
  const [x0, x1, y0, y1] = R.box;
  const hx = (x1 - x0) / G;
  const hy = (y1 - y0) / G;
  let m = 0;
  let My = 0;
  let Mx = 0;
  let I0 = 0;
  let rmax = 0;
  const cells: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < G; i++) {
    for (let j = 0; j < G; j++) {
      const x = x0 + (i + 0.5) * hx;
      const y = y0 + (j + 0.5) * hy;
      if (!R.inside(x, y)) continue;
      const r = rho(x, y);
      const dm = r * hx * hy;
      m += dm;
      My += x * dm;
      Mx += y * dm;
      I0 += (x * x + y * y) * dm;
      rmax = Math.max(rmax, r);
      if (i % 4 === 0 && j % 4 === 0) cells.push({ x, y, r });
    }
  }
  const xbar = My / m;
  const ybar = Mx / m;
  const tauX = My - cx * m;
  const tauY = Mx - cy * m;
  const step = 0.05;
  const pad = 0.3;
  return (
    <Viz label="Balancing a lamina: centre of mass and moments">
      <Controls>
        <Choice label="region" value={rk} onChange={(v) => setRk(v as RKey)} options={(Object.keys(REGIONS) as RKey[]).map((q) => ({ value: q, label: REGIONS[q].name }))} />
        <Choice label="density" value={dk} onChange={(v) => setDk(v as DKey)} options={(Object.keys(DENS) as DKey[]).map((q) => ({ value: q, label: DENS[q].name }))} />
        <Stepper label="vertical knife edge x = a" value={cx} min={x0} max={x1} step={step} onChange={setCx} format={(v) => fmt(v, 2)} />
        <Stepper label="horizontal knife edge y = b" value={cy} min={y0} max={y1} step={step} onChange={setCy} format={(v) => fmt(v, 2)} />
      </Controls>
      <p className="mono-line">
        m = {fmt(m, 4)}; moment about x = a: M<sub>y</sub> − a m = {fmt(tauX, 4)} ({Math.abs(tauX) < 0.02 * m ? "balances" : tauX > 0 ? "tips right" : "tips left"}); about y = b: M<sub>x</sub> − b m = {fmt(tauY, 4)} ({Math.abs(tauY) < 0.02 * m ? "balances" : tauY > 0 ? "tips up" : "tips down"})
      </p>
      <p className="mono-line">
        centre of mass (x̄, ȳ) = <span className="hot">({fmt(xbar, 3)}, {fmt(ybar, 3)})</span>; I<sub>0</sub> = {fmt(I0, 4)}, radius of gyration R<sub>0</sub> = {fmt(Math.sqrt(I0 / m), 3)}
      </p>
      <Plot xmin={x0 - pad} xmax={x1 + pad} ymin={y0 - pad} ymax={y1 + pad} width={360} height={Math.min(420, (360 * (y1 - y0 + 2 * pad)) / (x1 - x0 + 2 * pad))} label={`The ${R.name} with density ${DENS[dk].name}, its centre of mass and two knife edges.`}>
        {(s) => (
          <>
            {cells.map((c, k) => (
              <rect key={k} x={s.x(c.x - 2 * hx)} y={s.y(c.y + 2 * hy)} width={Math.abs(s.x(4 * hx) - s.x(0))} height={Math.abs(s.y(0) - s.y(4 * hy))} fill="var(--link)" fillOpacity={0.08 + (0.6 * c.r) / (rmax || 1)} />
            ))}
            <line x1={s.x(cx)} x2={s.x(cx)} y1={s.y(y0 - pad)} y2={s.y(y1 + pad)} stroke={Math.abs(tauX) < 0.02 * m ? "var(--success)" : "var(--error)"} strokeWidth={2} strokeDasharray="6 4" />
            <line x1={s.x(x0 - pad)} x2={s.x(x1 + pad)} y1={s.y(cy)} y2={s.y(cy)} stroke={Math.abs(tauY) < 0.02 * m ? "var(--success)" : "var(--error)"} strokeWidth={2} strokeDasharray="6 4" />
            <circle cx={s.x(xbar)} cy={s.y(ybar)} r={6} fill="var(--warning, orange)" stroke="currentColor" />
          </>
        )}
      </Plot>
      <Readout>{`The shading shows the density: darker cells are heavier. Each dashed line is a knife edge. The moment of the lamina about the line x = a is ∬ (x − a) ρ dA = M_y − a m: positive means more weight to the right, so the lamina tips right. Slide the edge until the moment is zero and the line turns green: that happens exactly at a = M_y / m = x̄. Do the same with the horizontal edge to find ȳ. The orange dot, the centre of mass, is where the two balancing lines cross. With uniform density it is the centroid, a purely geometric point; a density that grows with x or y drags it towards the heavy side.`}</Readout>
    </Viz>
  );
}
