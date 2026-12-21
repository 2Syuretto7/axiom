"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { type Pt, pts } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; text: string; W: number; xs: [number, number] };

const CASES: Record<string, Case> = {
  logistic: {
    label: "r′ = r(1 − r)",
    F: ([x, y]) => {
      const r = Math.hypot(x, y);
      return [x * (1 - r) - y, y * (1 - r) + x];
    },
    text: "r′ = r(1 − r), θ′ = 1",
    W: 2.2,
    xs: [0.05, 2],
  },
  vanderpol: {
    label: "van der Pol",
    F: ([x, y]) => [y, -x + (1 - x * x) * y],
    text: "x″ − (1 − x²)x′ + x = 0",
    W: 4,
    xs: [0.1, 3.5],
  },
  centre: {
    label: "centre",
    F: ([x, y]) => [-y, x],
    text: "x′ = −y, y′ = x",
    W: 2.2,
    xs: [0.05, 2],
  },
};

/** Hirsch, Smale and Devaney section 10.3: the Poincaré map. Take the positive x-axis as a local section; P(x) is where the solution starting at (x, 0) next comes back to it, going clockwise for the van der Pol equation and counterclockwise otherwise. A closed orbit is a fixed point of P, and it attracts when |P′| < 1 there. The right panel is the graph of P with a cobweb of successive returns. */
export function PoincareReturn({ system = "logistic" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[system] ? system : "logistic");
  const C = CASES[key];
  const [k, setK] = useState(2);
  // Integrate from (x, 0) until the solution crosses the positive x-axis again, in either direction of rotation.
  const ret = (x: number): { p: number; path: Pt[] } => {
    let p: Pt = [x, 0];
    const path: Pt[] = [p];
    const h = 0.005;
    let angle = 0;
    for (let i = 0; i < 20000; i++) {
      const k1 = C.F(p);
      const k2 = C.F([p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]]);
      const k3 = C.F([p[0] + (h / 2) * k2[0], p[1] + (h / 2) * k2[1]]);
      const k4 = C.F([p[0] + h * k3[0], p[1] + h * k3[1]]);
      const q: Pt = [p[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
      let d = Math.atan2(q[1], q[0]) - Math.atan2(p[1], p[0]);
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      angle += d;
      if (Math.abs(angle) >= 2 * Math.PI) {
        const u = p[1] / (p[1] - q[1]);
        const xr = p[0] + u * (q[0] - p[0]);
        path.push([xr, 0]);
        return { p: xr, path };
      }
      p = q;
      path.push(p);
    }
    return { p: NaN, path };
  };
  const start = C.xs[0] + ((C.xs[1] - C.xs[0]) * k) / 10;
  const orbit: Pt[] = [];
  const hits: number[] = [start];
  let x = start;
  for (let n = 0; n < 5; n++) {
    const r = ret(x);
    orbit.push(...r.path);
    if (!Number.isFinite(r.p)) break;
    x = r.p;
    hits.push(x);
  }
  const grid = Array.from({ length: 41 }, (_, i) => C.xs[0] + ((C.xs[1] - C.xs[0]) * i) / 40);
  const Pv = grid.map((g) => ret(g).p);
  const P = (z: number) => {
    const i = Math.min(39, Math.max(0, Math.floor(((z - C.xs[0]) / (C.xs[1] - C.xs[0])) * 40)));
    const t = (z - grid[i]) / (grid[i + 1] - grid[i]);
    return Pv[i] + t * (Pv[i + 1] - Pv[i]);
  };
  // Fixed point of P by bisection on P(x) − x, if there is a sign change.
  let fixed: number | null = null;
  for (let i = 0; i < 40; i++) {
    const a = Pv[i] - grid[i];
    const b = Pv[i + 1] - grid[i + 1];
    if (a * b < 0) {
      fixed = grid[i] + (a / (a - b)) * (grid[i + 1] - grid[i]);
      break;
    }
  }
  const slope = fixed !== null ? (ret(fixed + 1e-3).p - ret(fixed - 1e-3).p) / 2e-3 : NaN;
  const cob: Pt[] = [[hits[0], 0]];
  for (let i = 0; i + 1 < hits.length; i++) cob.push([hits[i], hits[i + 1]], [hits[i + 1], hits[i + 1]]);
  const [a, b] = C.xs;
  return (
    <Viz label="The Poincaré map of a section">
      <Controls>
        <Choice label="system" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="start on section" value={k} min={0} max={10} onChange={setK} format={(v) => fmt(C.xs[0] + ((C.xs[1] - C.xs[0]) * v) / 10, 2)} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Plot xmin={-C.W} xmax={C.W} ymin={-C.W} ymax={C.W} width={280} height={280} label={`Five returns of the solution of ${C.text} to the positive x-axis.`}>
          {(s) => (
            <>
              <line x1={s.x(0)} y1={s.y(0)} x2={s.x(C.W)} y2={s.y(0)} stroke="var(--error)" strokeWidth={2} />
              <polyline points={pts(orbit, s)} fill="none" stroke="var(--link)" strokeWidth={1.3} />
              {hits.map((hx, i) => (
                <circle key={i} cx={s.x(hx)} cy={s.y(0)} r={3} fill="var(--error)" />
              ))}
            </>
          )}
        </Plot>
        <Plot xmin={a} xmax={b} ymin={a} ymax={b} width={250} height={250} label="The graph of the Poincaré map P, the diagonal, and a cobweb of returns.">
          {(s) => (
            <>
              <path d={curve((z) => z, a, b, s, 2)} fill="none" stroke="currentColor" strokeOpacity={0.4} />
              <path d={curve(P, a, b * 0.999, s, 160)} fill="none" stroke="var(--link)" strokeWidth={2} />
              <polyline points={pts(cob.filter(([u, v]) => u >= a && v >= a && u <= b && v <= b), s)} fill="none" stroke="var(--error)" strokeWidth={1.2} />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        {C.text}. Successive returns: {hits.map((hx) => fmt(hx, 4)).join(", ")}.{" "}
        {key === "centre"
          ? "P is the identity: every orbit is closed, and none attracts its neighbours."
          : fixed !== null
            ? `P has a fixed point near x = ${fmt(fixed, 4)}, the closed orbit, with P′ ≈ ${fmt(slope, 4)}; since |P′| < 1, the closed orbit attracts nearby solutions.`
            : ""}
      </Readout>
    </Viz>
  );
}
