"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Arrow3, Face, Plot3D, planePatch, useView } from "./Plot3D";
import { num, q, qval, rref, toQ, vstr } from "./linalg";

const MATS = {
  line: { m: [[1, 1, 1], [1, 0, 2]], label: "2 × 3, rank 2" },
  plane: { m: [[1, 1, 1]], label: "1 × 3, rank 1" },
  dependent: { m: [[1, 2, 1], [2, 4, 2]], label: "2 × 3, rank 1" },
} as const;
type Key = keyof typeof MATS;

const R = 6;

/** Strang 2.2 and Lay 1.5: the solutions of Ax = b are x_p plus the nullspace, a copy of N(A) shifted away from 0. */
export function CompleteSolution() {
  const [key, setKey] = useState<Key>("line");
  const [b, setB] = useState([3, 2]);
  const { az, el, controls } = useView(35, 20);
  const A = MATS[key].m.map((r) => [...r]);
  const m = A.length;
  const bb = b.slice(0, m);
  const aug = rref(toQ(A.map((r, i) => [...r, bb[i]])));
  const solvable = !aug.pivotCols.includes(3);
  const pivotCols = aug.pivotCols.filter((c) => c < 3);
  const free = [0, 1, 2].filter((j) => !pivotCols.includes(j));
  const xp = [0, 0, 0];
  if (solvable) aug.pivotCols.forEach((pc, i) => (xp[pc] = qval(aug.R[i][3])));
  const special = free.map((f) => {
    const x = [0, 0, 0];
    x[f] = 1;
    pivotCols.forEach((pc, i) => (x[pc] = -qval(aug.R[i][f] ?? q(0))));
    return x;
  });
  const setb = (i: number) => (n: number) => setB(b.map((t, k) => (k === i ? n : t)));
  const line = (p0: number[], d: number[], P: (x: number, y: number, z: number) => [number, number, number], color: string, w: number) => {
    const s = (R * 1.2) / Math.max(...d.map(Math.abs));
    const [x0, y0] = P(p0[0] - s * d[0], p0[1] - s * d[1], p0[2] - s * d[2]);
    const [x1, y1] = P(p0[0] + s * d[0], p0[1] + s * d[1], p0[2] + s * d[2]);
    return <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={color} strokeWidth={w} strokeOpacity={0.7} />;
  };
  const normal = key === "line" ? null : A[0];
  return (
    <Viz label="Particular solution plus nullspace">
      <Controls>
        <Choice label="matrix" value={key} onChange={(k: Key) => setKey(k)} options={(Object.keys(MATS) as Key[]).map((k) => ({ value: k, label: MATS[k].label }))} />
      </Controls>
      <p className="mono-line">
        A = [{A.map((r) => r.map((x) => num(x)).join(" ")).join("; ")}] · b = ({bb.join(", ")})
      </p>
      <Controls>
        <Stepper label="b₁" value={b[0]} min={-6} max={6} onChange={setb(0)} />
        {m > 1 ? <Stepper label="b₂" value={b[1]} min={-6} max={6} onChange={setb(1)} /> : null}
      </Controls>
      <Plot3D range={R} az={az} el={el} label="The nullspace of A through the origin, and the parallel set of solutions of Ax = b through the particular solution.">
        {(P) => (
          <>
            {free.length === 1 ? line([0, 0, 0], special[0], P, "currentColor", 2) : null}
            {free.length === 2 && normal ? <Face p={P} pts={planePatch(normal, 0, R * 0.8)} color="currentColor" opacity={0.08} /> : null}
            {solvable && free.length === 1 ? line(xp, special[0], P, "var(--success)", 4) : null}
            {solvable && free.length === 2 && normal ? <Face p={P} pts={planePatch(normal, normal[0] * xp[0] + normal[1] * xp[1] + normal[2] * xp[2], R * 0.8)} color="var(--success)" opacity={0.25} /> : null}
            {solvable ? <Arrow3 p={P} a={[0, 0, 0]} b={xp} color="var(--link)" /> : null}
          </>
        )}
      </Plot3D>
      <Controls>{controls}</Controls>
      <p className="mono-line">
        {solvable
          ? `x_p = ${vstr(xp)} (free variables 0) · special solution${special.length > 1 ? "s" : ""} ${special.map((s) => vstr(s)).join(", ")}`
          : "rref [A b] has a pivot in the last column: 0 = 1"}
      </p>
      <Readout>
        {solvable
          ? `Every solution is x_p plus a combination of the special solutions. The grey ${free.length === 1 ? "line" : "plane"} through 0 is N(A); the green ${free.length === 1 ? "line" : "plane"} is the solution set, the same shape shifted by x_p (blue). Change b: the green set moves, staying parallel to N(A), but it never passes through 0 unless b = 0.`
          : key === "dependent"
            ? `Row 2 of A is twice row 1, so a solution needs b₂ = 2b₁. Here b₂ = ${b[1]} and 2b₁ = ${2 * b[0]}: b is not in the column space, and there is no solution at all. Make b₂ = 2b₁.`
            : "No solution for this b."}
      </Readout>
    </Viz>
  );
}
