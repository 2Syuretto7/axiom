"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { FieldArrows, type V2 } from "./field";

type FKey = "rot" | "book" | "cubic" | "xy" | "src";
type RKey = "square" | "disc" | "triangle";
const FIELDS: Record<FKey, { name: string; F: V2; curl: (x: number, y: number) => number; div: (x: number, y: number) => number }> = {
  rot: { name: "⟨−y, x⟩", F: (x, y) => [-y, x], curl: () => 2, div: () => 0 },
  book: { name: "⟨y + sin x, e^y − x⟩", F: (x, y) => [y + Math.sin(x), Math.exp(y) - x], curl: () => -2, div: (x, y) => Math.cos(x) + Math.exp(y) },
  cubic: { name: "⟨−y³/3, x³/3⟩", F: (x, y) => [-(y ** 3) / 3, x ** 3 / 3], curl: (x, y) => x * x + y * y, div: () => 0 },
  xy: { name: "⟨xy, y²⟩", F: (x, y) => [x * y, y * y], curl: (x) => -x, div: (_x, y) => 3 * y },
  src: { name: "⟨x, y⟩", F: (x, y) => [x, y], curl: () => 0, div: () => 2 },
};
const REGIONS: Record<RKey, { name: string; inside: (x: number, y: number) => boolean; boundary: (s: number) => [number, number] }> = {
  square: {
    name: "square [−1.5, 1.5]²",
    inside: (x, y) => Math.abs(x) <= 1.5 && Math.abs(y) <= 1.5,
    boundary: (s) => {
      const u = (s % 1) * 4;
      const k = Math.floor(u), f = u - k;
      const c: [number, number][] = [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5], [-1.5, -1.5]];
      return [c[k][0] + f * (c[k + 1][0] - c[k][0]), c[k][1] + f * (c[k + 1][1] - c[k][1])];
    },
  },
  disc: { name: "disc of radius 1.6", inside: (x, y) => x * x + y * y <= 2.56, boundary: (s) => [1.6 * Math.cos(2 * Math.PI * s), 1.6 * Math.sin(2 * Math.PI * s)] },
  triangle: {
    name: "triangle (−1.6, −1.4), (1.8, −1.4), (−1.6, 1.8)",
    inside: (x, y) => x >= -1.6 && y >= -1.4 && (x + 1.6) / 3.4 + (y + 1.4) / 3.2 <= 1,
    boundary: (s) => {
      const c: [number, number][] = [[-1.6, -1.4], [1.8, -1.4], [-1.6, 1.8], [-1.6, -1.4]];
      const L = [3.4, Math.hypot(3.4, 3.2), 3.2];
      const P = L[0] + L[1] + L[2];
      let u = (s % 1) * P;
      for (let k = 0; k < 3; k++) {
        if (u <= L[k]) { const f = u / L[k]; return [c[k][0] + f * (c[k + 1][0] - c[k][0]), c[k][1] + f * (c[k + 1][1] - c[k][1])]; }
        u -= L[k];
      }
      return c[0];
    },
  },
};
const LO = -1.8, HI = 1.8;

function edge(F: V2, a: [number, number], b: [number, number], flux: boolean, m = 6) {
  let s = 0;
  for (let i = 0; i < m; i++) {
    const x = a[0] + ((i + 0.5) / m) * (b[0] - a[0]);
    const y = a[1] + ((i + 0.5) / m) * (b[1] - a[1]);
    const [u, v] = F(x, y);
    const dx = (b[0] - a[0]) / m, dy = (b[1] - a[1]) / m;
    s += flux ? u * dy - v * dx : u * dx + v * dy;
  }
  return s;
}

/** Green's theorem by cutting the region into small squares: the small circulations (or fluxes) add up to the one round the boundary, because shared edges cancel. */
export function GreenCells() {
  const [fk, setFk] = useState<FKey>("cubic");
  const [rk, setRk] = useState<RKey>("disc");
  const [mode, setMode] = useState("circ");
  const [n, setN] = useState(8);
  const D = FIELDS[fk];
  const R = REGIONS[rk];
  const flux = mode === "flux";
  const h = (HI - LO) / n;
  const cells: { x: number; y: number; c: number }[] = [];
  let sum = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = LO + i * h, y = LO + j * h;
      if (!R.inside(x + h / 2, y + h / 2)) continue;
      const p: [number, number][] = [[x, y], [x + h, y], [x + h, y + h], [x, y + h]];
      let c = 0;
      for (let k = 0; k < 4; k++) c += edge(D.F, p[k], p[(k + 1) % 4], flux);
      sum += c;
      cells.push({ x, y, c });
    }
  let line = 0;
  const M = 2000;
  for (let k = 0; k < M; k++) line += edge(D.F, R.boundary(k / M), R.boundary((k + 1) / M), flux, 1);
  let dbl = 0;
  const g = 300, dg = (HI - LO) / g;
  for (let i = 0; i < g; i++)
    for (let j = 0; j < g; j++) {
      const x = LO + (i + 0.5) * dg, y = LO + (j + 0.5) * dg;
      if (R.inside(x, y)) dbl += (flux ? D.div(x, y) : D.curl(x, y)) * dg * dg;
    }
  const cmax = Math.max(1e-9, ...cells.map((c) => Math.abs(c.c) / (h * h)));
  const bd = Array.from({ length: 241 }, (_, k) => R.boundary(k / 240));
  return (
    <Viz label="Green's theorem, cell by cell">
      <Controls>
        <Choice label="field F" value={fk} onChange={(v) => setFk(v as FKey)} options={(Object.keys(FIELDS) as FKey[]).map((k) => ({ value: k, label: FIELDS[k].name }))} />
        <Choice label="region D" value={rk} onChange={(v) => setRk(v as RKey)} options={(Object.keys(REGIONS) as RKey[]).map((k) => ({ value: k, label: REGIONS[k].name }))} />
        <Choice label="form" value={mode} onChange={setMode} options={[{ value: "circ", label: "circulation: Q_x − P_y" }, { value: "flux", label: "flux: P_x + Q_y" }]} />
        <Stepper label="cells across" value={n} min={2} max={30} step={1} onChange={setN} />
      </Controls>
      <p className="mono-line">
        sum over the {cells.length} cells = {fmt(sum, 4)}; round the smooth boundary ∮ = <span className="hot">{fmt(line, 4)}</span>; ∬ ({flux ? "P_x + Q_y" : "Q_x − P_y"}) dA = {fmt(dbl, 4)}
      </p>
      <Plot xmin={-2.1} xmax={2.1} ymin={-2.1} ymax={2.1} width={400} height={400} label={`The region ${R.name} cut into small squares, each shaded by its ${flux ? "outward flux" : "circulation"} per unit area.`}>
        {(s) => (
          <>
            {cells.map((c, k) => {
              const v = c.c / (h * h) / cmax;
              return <rect key={k} x={s.x(c.x)} y={s.y(c.y + h)} width={s.x(c.x + h) - s.x(c.x)} height={s.y(c.y) - s.y(c.y + h)} fill={v >= 0 ? "var(--link)" : "var(--error)"} fillOpacity={0.08 + 0.5 * Math.abs(v)} stroke="currentColor" strokeOpacity={0.25} strokeWidth={0.6} />;
            })}
            <FieldArrows s={s} F={D.F} box={[-2.1, 2.1, -2.1, 2.1]} n={12} opacity={0.4} />
            <path d={"M" + bd.map(([a, b]) => `${s.x(a)},${s.y(b)}`).join("L")} fill="none" stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>{`Each small square is shaded by the ${flux ? "flux out of it" : "counterclockwise circulation round it"}, divided by its area: blue positive, red negative. Where two squares meet, the shared edge is crossed once in each direction, so its contributions cancel, and the sum over all squares is the ${flux ? "flux out through" : "circulation round"} the outer edge of the block of squares. For a tiny square, that local quantity is about (${flux ? "P_x + Q_y" : "Q_x − P_y"}) times its area. So the sum is a Riemann sum for the double integral, and as the squares shrink the staircase becomes the smooth boundary: all three numbers agree in the limit. That is Green's theorem.`}</Readout>
    </Viz>
  );
}
