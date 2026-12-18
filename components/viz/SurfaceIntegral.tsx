"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { Arrow3, SpaceView, type P3 } from "./space";

type SKey = "hemi" | "cyl" | "cone" | "para" | "plane";
type IKey = "one" | "z" | "rho2" | "Fr" | "Fxy" | "Fz" | "Fswirl";

type Surf = { name: string; r: (u: number, v: number) => P3; u: [number, number]; v: [number, number]; uName: string; vName: string; normal: string };

const TAU = 2 * Math.PI;

const SURFS: Record<SKey, Surf> = {
  hemi: {
    name: "hemisphere x² + y² + z² = 4, z ≥ 0",
    r: (p, t) => [2 * Math.sin(p) * Math.cos(t), 2 * Math.sin(p) * Math.sin(t), 2 * Math.cos(p)],
    u: [0, Math.PI / 2],
    v: [0, TAU],
    uName: "φ",
    vName: "θ",
    normal: "outward",
  },
  cyl: {
    name: "cylinder x² + y² = 4, 0 ≤ z ≤ 3",
    r: (t, z) => [2 * Math.cos(t), 2 * Math.sin(t), z],
    u: [0, TAU],
    v: [0, 3],
    uName: "θ",
    vName: "z",
    normal: "outward",
  },
  cone: {
    name: "cone z = √(x² + y²), 0 ≤ z ≤ 2",
    r: (s, t) => [s * Math.cos(t), s * Math.sin(t), s],
    u: [0, 2],
    v: [0, TAU],
    uName: "r",
    vName: "θ",
    normal: "upward (into the cone)",
  },
  para: {
    name: "paraboloid z = x² + y², z ≤ 2",
    r: (s, t) => [s * Math.cos(t), s * Math.sin(t), s * s],
    u: [0, Math.SQRT2],
    v: [0, TAU],
    uName: "r",
    vName: "θ",
    normal: "upward (into the bowl)",
  },
  plane: {
    name: "plane z = 1 + x + 2y over [0, 1] × [0, 1]",
    r: (x, y) => [x, y, 1 + x + 2 * y],
    u: [0, 1],
    v: [0, 1],
    uName: "x",
    vName: "y",
    normal: "upward",
  },
};

type Integrand = { name: string; flux: boolean; f?: (p: P3) => number; F?: (p: P3) => P3 };

const INTS: Record<IKey, Integrand> = {
  one: { name: "f = 1 (surface area)", flux: false, f: () => 1 },
  z: { name: "f = z", flux: false, f: (p) => p[2] },
  rho2: { name: "f = x² + y²", flux: false, f: (p) => p[0] * p[0] + p[1] * p[1] },
  Fr: { name: "flux of F = ⟨x, y, z⟩", flux: true, F: (p) => p },
  Fxy: { name: "flux of F = ⟨x, y, 0⟩", flux: true, F: (p) => [p[0], p[1], 0] },
  Fz: { name: "flux of F = ⟨0, 0, z⟩", flux: true, F: (p) => [0, 0, p[2]] },
  Fswirl: { name: "flux of F = ⟨−y, x, 1⟩", flux: true, F: (p) => [-p[1], p[0], 1] },
};

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: P3) => Math.sqrt(dot(a, a));

/** The tangent vectors t_u, t_v and the normal t_u × t_v at (u, v), by central differences. */
function frame(S: Surf, u: number, v: number) {
  const h = 1e-5;
  const tu = sub(S.r(u + h, v), S.r(u - h, v)).map((c) => c / (2 * h)) as P3;
  const tv = sub(S.r(u, v + h), S.r(u, v - h)).map((c) => c / (2 * h)) as P3;
  return { tu, tv, n: cross(tu, tv) };
}

/** One patch's contribution: f |t_u × t_v| Δu Δv, or F · (t_u × t_v) Δu Δv, at the midpoint. */
function term(S: Surf, I: Integrand, u: number, v: number, du: number, dv: number) {
  const { n } = frame(S, u, v);
  const p = S.r(u, v);
  return I.flux ? dot(I.F!(p), n) * du * dv : I.f!(p) * len(n) * du * dv;
}

function total(S: Surf, I: Integrand, m: number, k: number) {
  const du = (S.u[1] - S.u[0]) / m;
  const dv = (S.v[1] - S.v[0]) / k;
  let s = 0;
  for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) s += term(S, I, S.u[0] + (i + 0.5) * du, S.v[0] + (j + 0.5) * dv, du, dv);
  return s;
}

/** A surface integral as a sum over the patches of a parameter grid: each patch is nearly the parallelogram spanned by t_u Δu and t_v Δv. */
export function SurfaceIntegral() {
  const [sk, setSk] = useState<SKey>("hemi");
  const [ik, setIk] = useState<IKey>("one");
  const [m, setM] = useState(4);
  const [k, setK] = useState(8);
  const [show, setShow] = useState<"normals" | "none">("normals");
  const S = SURFS[sk];
  const I = INTS[ik];
  const exact = useMemo(() => total(S, I, 300, 300), [S, I]);
  const du = (S.u[1] - S.u[0]) / m;
  const dv = (S.v[1] - S.v[0]) / k;
  const patches: { pts: P3[]; c: P3; val: number; n: P3 }[] = [];
  let sum = 0;
  let big = 1e-9;
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < k; j++) {
      const u0 = S.u[0] + i * du;
      const v0 = S.v[0] + j * dv;
      const pts: P3[] = [];
      const q = 4;
      for (let t = 0; t <= q; t++) pts.push(S.r(u0 + (t / q) * du, v0));
      for (let t = 0; t <= q; t++) pts.push(S.r(u0 + du, v0 + (t / q) * dv));
      for (let t = q; t >= 0; t--) pts.push(S.r(u0 + (t / q) * du, v0 + dv));
      for (let t = q; t >= 0; t--) pts.push(S.r(u0, v0 + (t / q) * dv));
      const um = u0 + du / 2;
      const vm = v0 + dv / 2;
      const val = term(S, I, um, vm, du, dv);
      sum += val;
      big = Math.max(big, Math.abs(val));
      patches.push({ pts, c: S.r(um, vm), val, n: frame(S, um, vm).n });
    }
  }
  const nmax = Math.max(...patches.map((P) => len(P.n)), 1e-9);
  const R = 3;
  return (
    <Viz label="Surface integrals as sums over patches">
      <Controls>
        <Choice label="surface" value={sk} onChange={(w) => setSk(w as SKey)} options={(Object.keys(SURFS) as SKey[]).map((key) => ({ value: key, label: SURFS[key].name }))} />
        <Choice label="integral" value={ik} onChange={(w) => setIk(w as IKey)} options={(Object.keys(INTS) as IKey[]).map((key) => ({ value: key, label: INTS[key].name }))} />
        <Stepper label={`pieces in ${S.uName}`} value={m} min={1} max={24} step={1} onChange={setM} />
        <Stepper label={`pieces in ${S.vName}`} value={k} min={1} max={32} step={1} onChange={setK} />
        <Choice label="normals" value={show} onChange={(w) => setShow(w as "normals" | "none")} options={[{ value: "normals", label: "show t_u × t_v" }, { value: "none", label: "hide" }]} />
      </Controls>
      <p className="mono-line">
        r({S.uName}, {S.vName}); {m * k} patches; sum = <span className="hot">{fmt(sum, 4)}</span>; integral = {fmt(exact, 4)}; error = {fmt(sum - exact, 4)}
        {I.flux ? `; normal ${S.normal}` : ""}
      </p>
      <SpaceView R={R} label={`The ${S.name} cut into ${m * k} patches, for the ${I.name}.`} initialTilt={25} initialTurn={-35}>
        {(p) => {
          const sorted = patches.map((P) => ({ P, d: p.depth(P.c) })).sort((A, B) => A.d - B.d);
          return (
            <>
              {sorted.map(({ P }, i) => {
                const w = Math.abs(P.val) / big;
                const col = P.val < 0 ? "var(--error)" : "var(--link)";
                const tip: P3 = [0, 1, 2].map((c) => P.c[c] + (0.7 * P.n[c]) / nmax) as P3;
                return (
                  <g key={i}>
                    <path d={p.path(P.pts, true)} fill={col} fillOpacity={0.12 + 0.5 * w} stroke={col} strokeWidth={0.8} strokeOpacity={0.8} />
                    {show === "normals" ? <Arrow3 p={p} a={P.c} b={tip} color="var(--success)" width={1.4} /> : null}
                  </g>
                );
              })}
            </>
          );
        }}
      </SpaceView>
      <Readout>{`The parameter rectangle is cut into ${m} × ${k} small rectangles, and each becomes a curved patch on the surface. Near its midpoint the patch is almost the parallelogram spanned by t_u Δu and t_v Δv, whose area is |t_u × t_v| Δu Δv; the green arrows are t_u × t_v, scaled down to fit. For a function f, each patch contributes f at its midpoint times that area. For a flux, each patch contributes F · (t_u × t_v) Δu Δv, the flow through the patch: blue patches carry flow out along the normal, red ones against it, and darker patches carry more. Refine the grid and the sum closes in on the surface integral. On the hemisphere, notice that the normals shrink to nothing at the pole, where φ = 0: the parameterisation is not smooth there, but a single point carries no area and does no harm.`}</Readout>
    </Viz>
  );
}
