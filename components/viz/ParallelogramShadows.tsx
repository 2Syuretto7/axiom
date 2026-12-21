"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";

const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Munkres section 21 (Theorems 21.3 and 21.4): the area of the parallelogram on a and b in R³ is the square root of det(XᵀX), and its square is the sum of the squares of the areas of its three shadows on the coordinate planes. */
export function ParallelogramShadows() {
  const [a3, setA3] = useState(6);
  const [b3, setB3] = useState(-4);
  const [b1, setB1] = useState(3);
  const a: P3 = [1.2, 0.3, a3 / 10];
  const b: P3 = [b1 / 10, 1.1, b3 / 10];
  const gram = dot(a, a) * dot(b, b) - dot(a, b) ** 2;
  const area = Math.sqrt(Math.max(0, gram));
  const c = cross(a, b);
  // shadows: on the xy plane the area is |c3|, on xz it is |c2|, on yz it is |c1|
  const sxy = Math.abs(c[2]);
  const sxz = Math.abs(c[1]);
  const syz = Math.abs(c[0]);
  const quad = (u: P3, v: P3): P3[] => [[0, 0, 0], u, [u[0] + v[0], u[1] + v[1], u[2] + v[2]], v];
  const flat = (p: P3, k: number): P3 => p.map((x, i) => (i === k ? 0 : x)) as P3;
  const shadows: { k: number; color: string; name: string }[] = [
    { k: 2, color: "var(--link)", name: "xy" },
    { k: 1, color: "var(--success)", name: "xz" },
    { k: 0, color: "var(--error)", name: "yz" },
  ];
  return (
    <Viz label="A parallelogram in space and its three shadows">
      <Controls>
        <Stepper label="third entry of a" value={a3} min={-10} max={10} step={1} onChange={setA3} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="first entry of b" value={b1} min={-10} max={10} step={1} onChange={setB1} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="third entry of b" value={b3} min={-10} max={10} step={1} onChange={setB3} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <SpaceView R={1.8} label={`The parallelogram on a = (${a.map((x) => fmt(x, 1)).join(", ")}) and b = (${b.map((x) => fmt(x, 1)).join(", ")}), drawn solid, with its shadows on the three coordinate planes drawn faint.`}>
        {(pr) => (
          <>
            {shadows.map((s) => (
              <path key={s.name} d={pr.path(quad(a, b).map((p) => flat(p, s.k)), true)} fill={s.color} fillOpacity={0.12} stroke={s.color} strokeOpacity={0.6} strokeDasharray="4 3" />
            ))}
            <path d={pr.path(quad(a, b), true)} fill="currentColor" fillOpacity={0.18} stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </SpaceView>
      <Readout>
        {`det(XᵀX) = |a|²|b|² − (a·b)² = ${fmt(gram, 4)}, so the area is V(a, b) = ${fmt(area, 4)}. Shadow areas: on the xy plane ${fmt(sxy, 3)} (blue), on the xz plane ${fmt(sxz, 3)} (green), on the yz plane ${fmt(syz, 3)} (red). The sum of their squares is ${fmt(sxy * sxy + sxz * sxz + syz * syz, 4)}, equal to det(XᵀX): the Pythagorean theorem for area.`}
      </Readout>
    </Viz>
  );
}
