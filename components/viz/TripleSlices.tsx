"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";

type Key = "tet" | "pyr" | "para" | "thin";
type Var = "x" | "y" | "z";

/** One description of a solid: outer variable over [o0, o1], middle over mid(o), inner over inn(o, m). */
type Order = {
  label: string;
  vars: [Var, Var, Var];
  o0: number;
  o1: number;
  mid: (o: number) => [number, number];
  inn: (o: number, m: number) => [number, number];
  text: string;
};

const SOLIDS: Record<Key, { name: string; centre: P3; scale: number; volume: string; orders: Order[] }> = {
  tet: {
    name: "tetrahedron x + y + z ≤ 1 in the first octant",
    centre: [0.35, 0.35, 0.35],
    scale: 2.4,
    volume: "1/6",
    orders: [
      { label: "dz dy dx", vars: ["x", "y", "z"], o0: 0, o1: 1, mid: (x) => [0, 1 - x], inn: (x, y) => [0, 1 - x - y], text: "∫₀¹ ∫₀^(1−x) ∫₀^(1−x−y) f dz dy dx" },
      { label: "dx dz dy", vars: ["y", "z", "x"], o0: 0, o1: 1, mid: (y) => [0, 1 - y], inn: (y, z) => [0, 1 - y - z], text: "∫₀¹ ∫₀^(1−y) ∫₀^(1−y−z) f dx dz dy" },
    ],
  },
  pyr: {
    name: "pyramid on [−1, 1]² with apex (0, 0, 1)",
    centre: [0, 0, 0.4],
    scale: 1.6,
    volume: "4/3",
    orders: [
      { label: "dx dy dz", vars: ["z", "y", "x"], o0: 0, o1: 1, mid: (z) => [z - 1, 1 - z], inn: (z) => [z - 1, 1 - z], text: "∫₀¹ ∫ from z−1 to 1−z ∫ from z−1 to 1−z of f dx dy dz" },
      { label: "dz dy dx", vars: ["x", "y", "z"], o0: -1, o1: 1, mid: () => [-1, 1], inn: (x, y) => [0, 1 - Math.max(Math.abs(x), Math.abs(y))], text: "∫₋₁¹ ∫₋₁¹ ∫ from 0 to 1 − max(|x|, |y|) of f dz dy dx" },
    ],
  },
  para: {
    name: "solid between y = x² + z² and y = 4",
    centre: [0, 2, 0],
    scale: 0.8,
    volume: "8π",
    orders: [
      { label: "dz dy dx", vars: ["x", "y", "z"], o0: -2, o1: 2, mid: (x) => [x * x, 4], inn: (x, y) => { const h = Math.sqrt(Math.max(0, y - x * x)); return [-h, h]; }, text: "∫₋₂² ∫ from x² to 4 ∫ from −√(y−x²) to √(y−x²) of f dz dy dx" },
      { label: "dy dz dx", vars: ["x", "z", "y"], o0: -2, o1: 2, mid: (x) => { const h = Math.sqrt(Math.max(0, 4 - x * x)); return [-h, h]; }, inn: (x, z) => [x * x + z * z, 4], text: "∫₋₂² ∫ from −√(4−x²) to √(4−x²) ∫ from x²+z² to 4 of f dy dz dx" },
    ],
  },
  thin: {
    name: "0 ≤ x ≤ 1, 0 ≤ y ≤ x², 0 ≤ z ≤ y²",
    centre: [0.5, 0.3, 0.2],
    scale: 2.6,
    volume: "1/21",
    orders: [
      { label: "dz dy dx", vars: ["x", "y", "z"], o0: 0, o1: 1, mid: (x) => [0, x * x], inn: (_x, y) => [0, y * y], text: "∫₀¹ ∫₀^(x²) ∫₀^(y²) f dz dy dx" },
      { label: "dx dz dy", vars: ["y", "z", "x"], o0: 0, o1: 1, mid: (y) => [0, y * y], inn: (y) => [Math.sqrt(y), 1], text: "∫₀¹ ∫₀^(y²) ∫ from √y to 1 of f dx dz dy" },
    ],
  },
};

function toXYZ(vars: [Var, Var, Var], o: number, m: number, i: number): P3 {
  const p = { x: 0, y: 0, z: 0 };
  p[vars[0]] = o;
  p[vars[1]] = m;
  p[vars[2]] = i;
  return [p.x, p.y, p.z];
}

function volume(ord: Order): number {
  const N = 60;
  let V = 0;
  const ho = (ord.o1 - ord.o0) / N;
  for (let a = 0; a < N; a++) {
    const o = ord.o0 + (a + 0.5) * ho;
    const [m0, m1] = ord.mid(o);
    const hm = (m1 - m0) / N;
    for (let b = 0; b < N; b++) {
      const m = m0 + (b + 0.5) * hm;
      const [i0, i1] = ord.inn(o, m);
      V += (i1 - i0) * hm * ho;
    }
  }
  return V;
}

/** A triple integral as nested slicing: a slab for the outer variable, a strip in it for the middle one, and a rod for the inner one. */
export function TripleSlices() {
  const [key, setKey] = useState<Key>("tet");
  const [which, setWhich] = useState("0");
  const [a, setA] = useState(8);
  const [b, setB] = useState(10);
  const S = SOLIDS[key];
  const ord = S.orders[Number(which)] ?? S.orders[0];
  const [ov, mv, iv] = ord.vars;
  const o = ord.o0 + ((ord.o1 - ord.o0) * a) / 20;
  const [m0, m1] = ord.mid(o);
  const m = m0 + ((m1 - m0) * b) / 20;
  const [i0, i1] = ord.inn(o, m);
  const map = (p: P3): P3 => [(p[0] - S.centre[0]) * S.scale, (p[1] - S.centre[1]) * S.scale, (p[2] - S.centre[2]) * S.scale];
  const slab = (oo: number): P3[] => {
    const [lo, hi] = ord.mid(oo);
    const N = 40;
    const pts: P3[] = [];
    for (let k = 0; k <= N; k++) {
      const mm = lo + ((hi - lo) * k) / N;
      pts.push(map(toXYZ(ord.vars, oo, mm, ord.inn(oo, mm)[0])));
    }
    for (let k = N; k >= 0; k--) {
      const mm = lo + ((hi - lo) * k) / N;
      pts.push(map(toXYZ(ord.vars, oo, mm, ord.inn(oo, mm)[1])));
    }
    return pts;
  };
  const skeleton = Array.from({ length: 9 }, (_, k) => ord.o0 + ((ord.o1 - ord.o0) * (k + 0.5)) / 9);
  return (
    <Viz label="Triple integrals as nested slices">
      <Controls>
        <Choice label="solid" value={key} onChange={(v) => { setKey(v as Key); setWhich("0"); }} options={(Object.keys(SOLIDS) as Key[]).map((q) => ({ value: q, label: SOLIDS[q].name }))} />
        <Choice label="order" value={which} onChange={setWhich} options={S.orders.map((q, k) => ({ value: String(k), label: q.label }))} />
        <Stepper label={`outer ${ov}`} value={a} min={0} max={20} step={1} onChange={setA} format={(j) => fmt(ord.o0 + ((ord.o1 - ord.o0) * j) / 20, 2)} />
        <Stepper label={`middle ${mv}`} value={b} min={0} max={20} step={1} onChange={setB} format={(j) => fmt(m0 + ((m1 - m0) * j) / 20, 2)} />
      </Controls>
      <p className="mono-line">
        {ov} = {fmt(o)}; then {mv} runs from {fmt(m0)} to {fmt(m1)}; at {mv} = {fmt(m)}, <span className="hot">{iv} runs from {fmt(i0)} to {fmt(i1)}</span>
      </p>
      <p className="mono-line">
        {ord.text}; volume (f = 1) ≈ {fmt(volume(ord), 4)}, exactly {S.volume}
      </p>
      <SpaceView R={1.4} size={380} label={`The ${S.name}, sliced in the order ${ord.label}.`} initialTilt={25} initialTurn={35}>
        {(p) => (
          <>
            {skeleton.map((oo, k) => (
              <path key={k} d={p.path(slab(oo), true)} fill="var(--link)" fillOpacity={0.05} stroke="var(--link)" strokeOpacity={0.35} strokeWidth={1} />
            ))}
            <path d={p.path(slab(o), true)} fill="var(--success)" fillOpacity={0.25} stroke="var(--success)" strokeWidth={1.8} />
            <path d={p.path([map(toXYZ(ord.vars, o, m, i0)), map(toXYZ(ord.vars, o, m, i1))])} stroke="var(--error)" strokeWidth={4} strokeLinecap="round" />
          </>
        )}
      </SpaceView>
      <Readout>{`Read an iterated triple integral from the outside in. The outer variable picks a slab (green): a cross-section of the solid at that value, a plane region. Inside the slab, the middle variable picks a strip, and along the strip the inner variable runs between two surfaces: the red rod. Its ends are the limits of the inner integral, which may depend on both outer variables; the slab's edges are the limits of the middle integral, which may depend only on the outer one; and the outer limits are constants. The faint blue slabs show the shape of the solid. Changing the order changes the slabs, rods and limits, but not the volume.`}</Readout>
    </Viz>
  );
}
