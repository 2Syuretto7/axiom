"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";

type FKey = "radial" | "sink" | "cubic" | "square" | "swirl" | "mixed";

const FIELDS: Record<FKey, { name: string; F: (p: P3) => P3 }> = {
  radial: { name: "⟨x, y, z⟩ (div 3)", F: ([x, y, z]) => [x, y, z] },
  sink: { name: "⟨−x, 0, −z⟩ (div −2)", F: ([x, , z]) => [-x, 0, -z] },
  cubic: { name: "⟨x³, y³, z³⟩", F: ([x, y, z]) => [x ** 3, y ** 3, z ** 3] },
  square: { name: "⟨x², y², z²⟩", F: ([x, y, z]) => [x * x, y * y, z * z] },
  swirl: { name: "⟨−y, x, 0⟩ (div 0)", F: ([x, y]) => [-y, x, 0] },
  mixed: { name: "⟨xy, sin y, z e^x⟩", F: ([x, y, z]) => [x * y, Math.sin(y), z * Math.exp(x)] },
};

const L = 1;

function div(F: (p: P3) => P3, p: P3) {
  const h = 1e-4;
  let s = 0;
  for (let i = 0; i < 3; i++) {
    const a = [...p] as P3;
    const b = [...p] as P3;
    a[i] += h;
    b[i] -= h;
    s += (F(a)[i] - F(b)[i]) / (2 * h);
  }
  return s;
}

/** Outward flux of F through the boundary of the box [x0, x0 + d]³-style cell, by a q × q midpoint rule on each face. */
function cellFlux(F: (p: P3) => P3, lo: P3, d: number, q: number) {
  let s = 0;
  const w = (d / q) * (d / q);
  for (let axis = 0; axis < 3; axis++) {
    const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
    for (let i = 0; i < q; i++) {
      for (let j = 0; j < q; j++) {
        const p = [0, 0, 0] as P3;
        p[u] = lo[u] + ((i + 0.5) / q) * d;
        p[v] = lo[v] + ((j + 0.5) / q) * d;
        p[axis] = lo[axis] + d;
        const out = F(p)[axis];
        p[axis] = lo[axis];
        const inn = F(p)[axis];
        s += (out - inn) * w;
      }
    }
  }
  return s;
}

/** The divergence theorem on the cube [−1, 1]³: cut into small cells, the outward fluxes of the cells add up to the flux through the outer surface, because each inner face is crossed once outwards and once inwards. */
export function DivergenceBoxes() {
  const [fk, setFk] = useState<FKey>("cubic");
  const [n, setN] = useState(3);
  const [gap, setGap] = useState(0.3);
  const { F } = FIELDS[fk];
  const exact = useMemo(() => {
    const N = 40;
    const d = (2 * L) / N;
    let s = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) s += div(F, [-L + (i + 0.5) * d, -L + (j + 0.5) * d, -L + (k + 0.5) * d]);
    return s * d ** 3;
  }, [F]);
  const outer = useMemo(() => cellFlux(F, [-L, -L, -L], 2 * L, 60), [F]);
  const d = (2 * L) / n;
  const q = Math.max(2, Math.round(12 / n));
  const cells: { lo: P3; flux: number; c: P3 }[] = [];
  let cellSum = 0;
  let divSum = 0;
  let big = 1e-9;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) {
        const lo: P3 = [-L + i * d, -L + j * d, -L + k * d];
        const c: P3 = [lo[0] + d / 2, lo[1] + d / 2, lo[2] + d / 2];
        const fl = cellFlux(F, lo, d, q);
        cellSum += fl;
        divSum += div(F, c) * d ** 3;
        big = Math.max(big, Math.abs(fl));
        cells.push({ lo, flux: fl, c });
      }
    }
  }
  const spread = 1 + gap;
  const faces = (cell: { lo: P3; c: P3 }) => {
    const h = (d / 2) * 0.92;
    const C: P3 = [cell.c[0] * spread, cell.c[1] * spread, cell.c[2] * spread];
    const out: { pts: P3[]; m: P3 }[] = [];
    for (let axis = 0; axis < 3; axis++) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      for (const sgn of [-1, 1]) {
        const corner = (a: number, b: number): P3 => {
          const p = [...C] as P3;
          p[axis] += sgn * h;
          p[u] += a * h;
          p[v] += b * h;
          return p;
        };
        const m = [...C] as P3;
        m[axis] += sgn * h;
        out.push({ pts: [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], m });
      }
    }
    return out;
  };
  return (
    <Viz label="The divergence theorem on a cube">
      <Controls>
        <Choice label="field F" value={fk} onChange={(w) => setFk(w as FKey)} options={(Object.keys(FIELDS) as FKey[]).map((key) => ({ value: key, label: FIELDS[key].name }))} />
        <Stepper label="cells per edge" value={n} min={1} max={6} step={1} onChange={setN} />
        <Stepper label="explode" value={gap} min={0} max={1} step={0.1} onChange={setGap} format={(v) => fmt(v, 1)} />
      </Controls>
      <p className="mono-line">
        flux out of the cube = <span className="hot">{fmt(outer, 4)}</span>; sum of the {n ** 3} cell fluxes = {fmt(cellSum, 4)}; Σ div F ΔV = {fmt(divSum, 4)}; ∭ div F dV = {fmt(exact, 4)}
      </p>
      <SpaceView R={2.4} label={`The cube from −1 to 1 cut into ${n ** 3} cells, coloured by the outward flux of ${FIELDS[fk].name} through each cell.`} initialTilt={25} initialTurn={-35}>
        {(p) => {
          const all = cells.flatMap((cell) => {
            const w = Math.abs(cell.flux) / big;
            const col = cell.flux < 0 ? "var(--error)" : "var(--link)";
            return faces(cell).map((f) => ({ ...f, col, w }));
          });
          all.sort((A, B) => p.depth(A.m) - p.depth(B.m));
          return (
            <>
              {all.map((f, i) => (
                <path key={i} d={p.path(f.pts, true)} fill={f.col} fillOpacity={0.08 + 0.55 * f.w} stroke={f.col} strokeWidth={0.6} strokeOpacity={0.6} />
              ))}
            </>
          );
        }}
      </SpaceView>
      <Readout>{`The cube is cut into ${n} × ${n} × ${n} cells, pulled apart by the explode control so that you can see inside. Each cell is coloured by the net flux of F out through its own six faces: blue cells are net sources, red cells net sinks, and darker means stronger. Two neighbouring cells share a face, and whatever flows out of one through it flows into the other, so in the sum over all cells every inner face cancels and only the outer faces of the big cube remain. That is why the second number always equals the first. For a small cell, the flux out is about div F times its volume, so the sum of the cell fluxes is also a Riemann sum for the triple integral of div F; refine the grid and Σ div F ΔV closes in on it. Try ⟨x², y², z²⟩: the cells with x + y + z > 0 are sources and the others sinks, and over the symmetric cube they cancel exactly.`}</Readout>
    </Viz>
  );
}
