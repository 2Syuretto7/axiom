"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { Arrow3, SpaceView, type P3 } from "./space";

type FKey = "rot" | "zxy" | "book" | "lin" | "cubic";
type SKey = "disc" | "para" | "dome" | "wavy" | "tilt";

const FIELDS: Record<FKey, { name: string; F: (p: P3) => P3 }> = {
  rot: { name: "⟨−y, x, 0⟩", F: ([x, y]) => [-y, x, 0] },
  zxy: { name: "⟨z, x, y⟩", F: ([x, y, z]) => [z, x, y] },
  book: { name: "⟨y, 2z, x²⟩", F: ([x, y, z]) => [y, 2 * z, x * x] },
  lin: { name: "⟨2y, −6z, 3x⟩", F: ([x, y, z]) => [2 * y, -6 * z, 3 * x] },
  cubic: { name: "⟨−y³, x³, z⟩", F: ([x, y, z]) => [-y * y * y, x * x * x, z] },
};

/** Surfaces over the unit disc, z = h g(r, θ); all share the unit circle as their edge (g = 0 at r = 1). */
const SHAPES: Record<SKey, { name: string; g: (r: number, t: number) => number }> = {
  disc: { name: "flat disc", g: () => 0 },
  para: { name: "paraboloid cap h(1 − r²)", g: (r) => 1 - r * r },
  dome: { name: "hemisphere-like dome h√(1 − r²)", g: (r) => Math.sqrt(Math.max(0, 1 - r * r)) },
  wavy: { name: "wavy cap", g: (r, t) => (1 - r * r) * (1 + 0.8 * r * Math.sin(3 * t)) },
  tilt: { name: "lopsided bag", g: (r, t) => (1 - r * r) * (1.2 + r * Math.cos(t)) * 1.3 },
};

const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k];
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function curl(F: (p: P3) => P3, p: P3): P3 {
  const h = 1e-4;
  const d = (i: number, j: number) => {
    const e: P3 = [0, 0, 0];
    e[j] = h;
    return (F(add(p, e))[i] - F(sub(p, e))[i]) / (2 * h);
  };
  return [d(2, 1) - d(1, 2), d(0, 2) - d(2, 0), d(1, 0) - d(0, 1)];
}

/** The flux of curl F through many different surfaces with the same boundary circle, against the circulation of F round that circle. */
export function StokesSurfaces() {
  const [fk, setFk] = useState<FKey>("zxy");
  const [sk, setSk] = useState<SKey>("para");
  const [h, setH] = useState(1.5);
  const [m, setM] = useState(6);
  const [k, setK] = useState(12);
  const { F } = FIELDS[fk];
  const g = SHAPES[sk].g;
  const r = (s: number, t: number): P3 => [s * Math.cos(t), s * Math.sin(t), h * g(s, t)];
  const circulation = useMemo(() => {
    const N = 2000;
    let c = 0;
    for (let i = 0; i < N; i++) {
      const t = ((i + 0.5) / N) * 2 * Math.PI;
      c += dot(F([Math.cos(t), Math.sin(t), 0]), [-Math.sin(t), Math.cos(t), 0]) * ((2 * Math.PI) / N);
    }
    return c;
  }, [F]);
  const ds = 1 / m;
  const dt = (2 * Math.PI) / k;
  const e = 1e-5;
  const patches: { pts: P3[]; c: P3; val: number; cu: P3 }[] = [];
  let sum = 0;
  let big = 1e-9;
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < k; j++) {
      const s0 = i * ds;
      const t0 = j * dt;
      const pts: P3[] = [];
      const q = 4;
      for (let a = 0; a <= q; a++) pts.push(r(s0 + (a / q) * ds, t0));
      for (let a = 0; a <= q; a++) pts.push(r(s0 + ds, t0 + (a / q) * dt));
      for (let a = q; a >= 0; a--) pts.push(r(s0 + (a / q) * ds, t0 + dt));
      for (let a = q; a >= 0; a--) pts.push(r(s0, t0 + (a / q) * dt));
      const sm = s0 + ds / 2;
      const tm = t0 + dt / 2;
      const c = r(sm, tm);
      const ts = scale(sub(r(sm + e, tm), r(sm - e, tm)), 1 / (2 * e));
      const tt = scale(sub(r(sm, tm + e), r(sm, tm - e)), 1 / (2 * e));
      const cu = curl(F, c);
      const val = dot(cu, cross(ts, tt)) * ds * dt;
      sum += val;
      big = Math.max(big, Math.abs(val));
      patches.push({ pts, c, val, cu });
    }
  }
  const cmax = Math.max(...patches.map((P) => Math.sqrt(dot(P.cu, P.cu))), 1e-9);
  const rim: P3[] = Array.from({ length: 97 }, (_, i) => [Math.cos((i / 96) * 2 * Math.PI), Math.sin((i / 96) * 2 * Math.PI), 0]);
  return (
    <Viz label="Stokes' theorem: one boundary, many surfaces">
      <Controls>
        <Choice label="field F" value={fk} onChange={(w) => setFk(w as FKey)} options={(Object.keys(FIELDS) as FKey[]).map((key) => ({ value: key, label: FIELDS[key].name }))} />
        <Choice label="surface" value={sk} onChange={(w) => setSk(w as SKey)} options={(Object.keys(SHAPES) as SKey[]).map((key) => ({ value: key, label: SHAPES[key].name }))} />
        <Stepper label="height h" value={h} min={-2} max={2} step={0.25} onChange={setH} format={(v) => fmt(v, 2)} />
        <Stepper label="rings" value={m} min={1} max={20} step={1} onChange={setM} />
        <Stepper label="sectors" value={k} min={3} max={36} step={1} onChange={setK} />
      </Controls>
      <p className="mono-line">
        flux of curl F through the surface ≈ <span className="hot">{fmt(sum, 4)}</span>; circulation of F round the circle = {fmt(circulation, 4)}; difference = {fmt(sum - circulation, 4)}
      </p>
      <SpaceView R={2.2} label={`The surface ${SHAPES[sk].name} with height ${h}, bounded by the unit circle, and the curl of ${FIELDS[fk].name}.`} initialTilt={25} initialTurn={-35}>
        {(p) => {
          const sorted = patches.map((P) => ({ P, d: p.depth(P.c) })).sort((A, B) => A.d - B.d);
          const arrows = [0, 24, 48, 72].map((i) => {
            const t = (i / 96) * 2 * Math.PI;
            const a: P3 = [Math.cos(t), Math.sin(t), 0];
            return <Arrow3 key={i} p={p} a={a} b={add(a, scale([-Math.sin(t), Math.cos(t), 0], 0.35))} color="var(--error)" width={2.6} />;
          });
          return (
            <>
              {sorted.map(({ P }, i) => {
                const w = Math.abs(P.val) / big;
                const col = P.val < 0 ? "var(--error)" : "var(--link)";
                return (
                  <g key={i}>
                    <path d={p.path(P.pts, true)} fill={col} fillOpacity={0.1 + 0.45 * w} stroke={col} strokeWidth={0.7} strokeOpacity={0.7} />
                    <Arrow3 p={p} a={P.c} b={add(P.c, scale(P.cu, 0.45 / cmax))} color="var(--success)" width={1.2} />
                  </g>
                );
              })}
              <path d={p.path(rim)} fill="none" stroke="var(--error)" strokeWidth={2.6} />
              {arrows}
            </>
          );
        }}
      </SpaceView>
      <Readout>{`The red circle is the boundary curve C, traversed counterclockwise as seen from above, and every surface offered is oriented upward, so C has the positive orientation for each of them. Green arrows show curl F at the centre of each patch; the patch colour shows its contribution curl F · (t_r × t_θ) Δr Δθ, blue positive and red negative. Change the surface, or drag the height h through zero to turn a dome into a bowl: the patches and their contributions change completely, yet once the grid is fine the total settles on the same number, the circulation round C. That is Stokes' theorem. Only the boundary matters.`}</Readout>
    </Viz>
  );
}
