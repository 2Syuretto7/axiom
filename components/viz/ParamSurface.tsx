"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { Arrow3, SpaceView, type P3 } from "./space";

type Key = "sphere" | "torus";
const deg = Math.PI / 180;
const SURF: Record<Key, { name: string; g: (u: number, v: number) => P3; du: (u: number, v: number) => P3; dv: (u: number, v: number) => P3; uMax: number; uName: string; vName: string }> = {
  sphere: {
    name: "sphere, spherical coordinates",
    g: (u, v) => [Math.sin(u) * Math.cos(v), Math.sin(u) * Math.sin(v), Math.cos(u)],
    du: (u, v) => [Math.cos(u) * Math.cos(v), Math.cos(u) * Math.sin(v), -Math.sin(u)],
    dv: (u, v) => [-Math.sin(u) * Math.sin(v), Math.sin(u) * Math.cos(v), 0],
    uMax: 180,
    uName: "φ (from the north pole)",
    vName: "θ (longitude)",
  },
  torus: {
    name: "torus, angles θ and φ",
    g: (u, v) => [(1.2 + 0.5 * Math.cos(u)) * Math.cos(v), (1.2 + 0.5 * Math.cos(u)) * Math.sin(v), 0.5 * Math.sin(u)],
    du: (u, v) => [-0.5 * Math.sin(u) * Math.cos(v), -0.5 * Math.sin(u) * Math.sin(v), 0.5 * Math.cos(u)],
    dv: (u, v) => [-(1.2 + 0.5 * Math.cos(u)) * Math.sin(v), (1.2 + 0.5 * Math.cos(u)) * Math.cos(v), 0],
    uMax: 360,
    uName: "φ (round the tube)",
    vName: "θ (round the hole)",
  },
};

const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: P3, b: P3, t = 1): P3 => [a[0] + t * b[0], a[1] + t * b[1], a[2] + t * b[2]];

/** Hubbard section 3.2 and Munkres section 22: a parametrisation γ(u, v) gives a surface near every point where the partial derivatives ∂γ/∂u and ∂γ/∂v are independent. For spherical coordinates they become dependent at the poles; for the torus they never do. */
export function ParamSurface() {
  const [key, setKey] = useState<Key>("sphere");
  const [u, setU] = useState(60);
  const [v, setV] = useState(30);
  const S = SURF[key];
  const uu = u * deg;
  const vv = v * deg;
  const p = S.g(uu, vv);
  const a = S.du(uu, vv);
  const b = S.dv(uu, vv);
  const n = cross(a, b);
  const area = Math.hypot(...n);
  const mesh: P3[][] = [];
  for (let i = 0; i <= 12; i++) mesh.push(Array.from({ length: 49 }, (_, j) => S.g((i * S.uMax * deg) / 12, (j * 2 * Math.PI) / 48)));
  for (let j = 0; j < 24; j++) mesh.push(Array.from({ length: 49 }, (_, i) => S.g((i * S.uMax * deg) / 48, (j * 2 * Math.PI) / 24)));
  const change = (k: Key) => {
    setKey(k);
    setU((x) => Math.min(x, SURF[k].uMax));
  };
  return (
    <Viz label="Partial derivatives of a parametrisation">
      <Controls>
        <Choice<Key> label="Surface" value={key} onChange={change} options={(Object.keys(SURF) as Key[]).map((k) => ({ value: k, label: SURF[k].name }))} />
        <Stepper label={S.uName} value={u} min={0} max={S.uMax} step={15} onChange={setU} format={(x) => `${x}°`} />
        <Stepper label={S.vName} value={v} min={0} max={345} step={15} onChange={setV} format={(x) => `${x}°`} />
      </Controls>
      <SpaceView R={key === "sphere" ? 1.3 : 1.9} label={`The ${S.name}, the point γ = (${p.map((x) => fmt(x, 2)).join(", ")}) and the two partial derivatives of γ there.`}>
        {(pr) => (
          <>
            {mesh.map((line, i) => (
              <path key={i} d={pr.path(line)} fill="none" stroke="currentColor" opacity={0.22} />
            ))}
            <Arrow3 p={pr} a={p} b={add(p, a)} color="var(--link)" />
            <Arrow3 p={pr} a={p} b={add(p, b)} color="var(--success)" />
            <circle cx={pr.at(p).x} cy={pr.at(p).y} r={4} fill="var(--error)" />
          </>
        )}
      </SpaceView>
      <Readout>
        {`∂γ/∂u = (${a.map((x) => fmt(x, 2)).join(", ")}), ∂γ/∂v = (${b.map((x) => fmt(x, 2)).join(", ")}); the length of their cross product is ${fmt(area, 3)}. ${area < 1e-6 ? "The two vectors are dependent: Dγ has rank 1 here, so the parametrisation gives no tangent plane and fails to be a chart. The point is a pole, where every value of θ gives the same point." : "The two vectors are independent: Dγ has rank 2, and near this point the image is a smooth surface with tangent plane spanned by them."}`}
      </Readout>
    </Viz>
  );
}
