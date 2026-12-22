"use client";

import { useMemo, useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { type M3, type V3, apply, index, look, rotation, rotationGroup } from "./spin";
import { low } from "./groups";
import { r1 } from "./gparts";

const T = 2 * Math.PI;
const GOLD = (1 + Math.sqrt(5)) / 2;
const TONE = ["var(--link)", "var(--success)", "var(--error)"];
/** The rotation group with stabiliser orders (2, q, r), when 1/2 + 1/q + 1/r > 1. */
function make(q: number, r: number): M3[] {
  if (q === 2) return rotationGroup([rotation([0, 0, 1], T / r), rotation([1, 0, 0], T / 2)]);
  if (r === 3) return rotationGroup([rotation([1, 1, 1], T / 3), rotation([0, 0, 1], T / 2)]);
  if (r === 4) return rotationGroup([rotation([1, 1, 1], T / 3), rotation([0, 0, 1], T / 4)]);
  return rotationGroup([rotation([1, 1, 1], T / 3), rotation([0, 1, GOLD], T / 5)]);
}
/** Unit vectors on the axes of the group, sorted into orbits, with the order of each stabiliser. */
function poles(G: M3[]): { pts: V3[]; r: number }[] {
  const all: V3[] = [];
  for (const m of G.slice(1)) {
    // The axis: m + mᵀ + (1 − tr m)·1 projects onto it, up to scale.
    const tr = m[0][0] + m[1][1] + m[2][2];
    const s = m.map((row, i) => row.map((x, j) => x + m[j][i] + (i === j ? 1 - tr : 0))) as M3;
    const col = [0, 1, 2].map((j) => s.map((row) => row[j]) as V3).sort((a, b) => Math.hypot(...b) - Math.hypot(...a))[0];
    const l = Math.hypot(...col);
    for (const e of [1, -1]) {
      const v = col.map((x) => (e * x) / l) as V3;
      if (index(all, v) < 0) all.push(v);
    }
  }
  const out: { pts: V3[]; r: number }[] = [];
  const done: V3[] = [];
  for (const p of all) {
    if (index(done, p) >= 0) continue;
    const pts: V3[] = [];
    for (const m of G) {
      const v = apply(m, p);
      if (index(pts, v) < 0) pts.push(v);
    }
    done.push(...pts);
    out.push({ pts, r: G.length / pts.length });
  }
  return out.sort((a, b) => a.r - b.r || b.pts.length - a.pts.length);
}

/** Artin 6.12.1: the equation 1/r₁ + 1/r₂ + 1/r₃ = 1 + 2/N has very few solutions, and each is a rotation group. */
export function PoleOrbits() {
  const [q, setQ] = useState(3);
  const [r, setR] = useState(4);
  const [view, setView] = useState(1);
  const [a, b] = [Math.min(q, r), Math.max(q, r)];
  // 1/2 + 1/a + 1/b − 1 = 2/N, so N = 4ab / (2a + 2b − ab).
  const gap = 2 * a + 2 * b - a * b;
  const N = gap > 0 ? (4 * a * b) / gap : 0;
  const orbits = useMemo(() => (N ? poles(make(a, b)) : []), [N, a, b]);
  const dots = orbits
    .flatMap((o, i) => o.pts.map((v) => ({ i, p: look(v, 0.3 + (view * Math.PI) / 12, 0.45) })))
    .sort((x, y) => x.p[2] - y.p[2]);
  const name = a === 2 ? `the dihedral group D${low(b)}` : b === 3 ? "the tetrahedral group T ≅ A₄" : b === 4 ? "the octahedral group O ≅ S₄" : "the icosahedral group I ≅ A₅";
  const solid = a === 2 ? null : b === 3 ? "edges, faces and vertices of a tetrahedron" : b === 4 ? "edges, faces and vertices of an octahedron" : "edges, faces and vertices of an icosahedron";
  const sum = (1 / 2 + 1 / a + 1 / b).toFixed(3);
  return (
    <Viz label="which rotation groups can exist?">
      <Controls>
        <Stepper label="r₂" value={q} min={2} max={6} onChange={setQ} />
        <Stepper label="r₃" value={r} min={2} max={8} onChange={setR} />
        <Stepper label="view" value={view} min={-12} max={12} onChange={setView} format={(v) => `${v * 15}°`} />
      </Controls>
      <svg viewBox="-150 -150 300 300" width={300} height={300} role="img" aria-label={N ? `The poles of a group of ${N} rotations, in orbits of ${orbits.map((o) => o.pts.length).join(", ")}` : "No group"}>
        <circle r={125} fill="currentColor" fillOpacity={0.05} stroke="currentColor" strokeOpacity={0.4} />
        {dots.map(({ i, p }, k) => (
          <circle key={k} cx={r1(125 * p[0])} cy={r1(-125 * p[1])} r={p[2] > 0 ? 7 : 5} fill={TONE[i]} fillOpacity={p[2] > 0 ? 1 : 0.28} />
        ))}
        {!N && (
          <text textAnchor="middle" y={5} fontSize={16} fill="currentColor">
            no such group
          </text>
        )}
      </svg>
      <Readout>
        With r₁ = 2: 1/2 + 1/{a} + 1/{b} = {sum} must equal 1 + 2/N. {N ? `So N = ${N}, and the orbits of poles have ${N}/2 = ${N / 2}, ${N}/${a} = ${N / a} and ${N}/${b} = ${N / b} points. This is ${name}. ${solid ? `The orbits are the ${solid}.` : b === 2 ? "Its poles lie on three perpendicular axes." : `Two orbits lie round the equator, at the corners and edge midpoints of a regular ${b}-gon, and the third is the two ends of its axis.`}` : `It is not more than 1, so no N works. ${a === 3 && b === 6 || a === 4 && b === 4 ? "The sum is exactly 1: these are the rotations of a flat tiling, an infinite group." : ""}`}
      </Readout>
    </Viz>
  );
}
