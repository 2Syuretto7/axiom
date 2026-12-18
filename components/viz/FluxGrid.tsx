"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type V3 = [number, number, number];
type Key = "radial" | "flow" | "plane";
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const C: Record<Key, { name: string; u: [number, number]; v: [number, number]; r: (u: number, v: number) => V3; F: (p: V3) => V3; exact: number; exactText: string; flip?: boolean }> = {
  radial: { name: "hemisphere, F = (x, y, 0)", u: [0, Math.PI / 2], v: [0, 2 * Math.PI], r: (u, v) => [Math.sin(u) * Math.cos(v), Math.sin(u) * Math.sin(v), Math.cos(u)], F: (p) => [p[0], p[1], 0], exact: (4 * Math.PI) / 3, exactText: "4π/3" },
  flow: { name: "hemisphere, F = (x, −2x − y, z)", u: [0, Math.PI / 2], v: [0, 2 * Math.PI], r: (u, v) => [Math.sin(u) * Math.cos(v), Math.sin(u) * Math.sin(v), Math.cos(u)], F: (p) => [p[0], -2 * p[0] - p[1], p[2]], exact: (2 * Math.PI) / 3, exactText: "2π/3" },
  plane: { name: "triangle x + y + z = 1, F = (x, y, z)", u: [0, 0.5], v: [-1, 1], r: (u, w) => [u + u * w, u - u * w, 1 - 2 * u], F: (p) => p, exact: 0.5, exactText: "1/2", flip: true },
};

/** A surface integral as a sum over a grid in the parameter plane: each cell contributes F · (r_u × r_v) Δu Δv, shaded by sign. */
export function FluxGrid() {
  const [key, setKey] = useState<Key>("flow");
  const [n, setN] = useState(8);
  const c = C[key];
  const du = (c.u[1] - c.u[0]) / n;
  const dv = (c.v[1] - c.v[0]) / n;
  const h = 1e-5;
  const cells: { i: number; j: number; val: number }[] = [];
  let total = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const u = c.u[0] + (i + 0.5) * du;
      const v = c.v[0] + (j + 0.5) * dv;
      const p = c.r(u, v);
      const ru = c.r(u + h, v).map((q, k) => (q - p[k]) / h) as V3;
      const rv = c.r(u, v + h).map((q, k) => (q - p[k]) / h) as V3;
      let N = cross(ru, rv);
      if (c.flip) N = N.map((q) => -q) as V3;
      const val = dot(c.F(p), N) * du * dv;
      total += val;
      cells.push({ i, j, val });
    }
  const big = Math.max(1e-12, ...cells.map((q) => Math.abs(q.val)));
  return (
    <Viz label="Flux as a sum over the parameter grid">
      <Controls>
        <Choice<Key> label="Surface and field" value={key} onChange={setKey} options={(Object.keys(C) as Key[]).map((k) => ({ value: k, label: C[k].name }))} />
        <Stepper label="n" value={n} min={2} max={40} onChange={setN} />
      </Controls>
      <Plot xmin={c.v[0]} xmax={c.v[1]} ymin={c.u[0]} ymax={c.u[1]} width={360} height={260} label={`The parameter rectangle cut into ${n} × ${n} cells, each shaded by its contribution F · N Δu Δv to the flux through the ${c.name.split(",")[0]}: blue for outward, red for inward.`}>
        {(s) => (
          <>
            {cells.map((q, k) => (
              <rect key={k} x={s.x(c.v[0] + q.j * dv).toFixed(1)} y={s.y(c.u[0] + (q.i + 1) * du).toFixed(1)} width={(s.x(dv) - s.x(0)).toFixed(1)} height={(s.y(0) - s.y(du)).toFixed(1)} fill={q.val >= 0 ? "var(--link)" : "var(--error)"} opacity={(0.08 + 0.8 * (Math.abs(q.val) / big)).toFixed(2)} stroke="currentColor" strokeOpacity={n <= 20 ? 0.2 : 0} />
            ))}
          </>
        )}
      </Plot>
      <p className="mono-line">
        horizontal: {key === "plane" ? "w" : "v (longitude)"} · vertical: {key === "plane" ? "u" : "u (angle from the pole)"} · sum {fmt(total, 5)} · exact {c.exactText} = {fmt(c.exact, 5)}
      </p>
      <Readout>
        {key === "flow"
          ? "The fluid crosses the hemisphere outward in some places and inward in others, so the cells come in both colours. The x² − y² and −2xy parts of F · n cancel round each circle of latitude; only z² survives, and the net flux is 2π/3."
          : key === "radial"
            ? "F · N = sin³u does not depend on the longitude v, so every column of cells is the same. The strongest flow crosses near the equator, where the field is perpendicular to the surface."
            : `Here N = r_u × r_v is reversed to point upward, and F · N = 2u is constant along each row: the parametrisation squashes the triangle to a point at u = 0, so the cells there carry almost no area. The total is ${fmt(total, 5)}.`}
      </Readout>
    </Viz>
  );
}
