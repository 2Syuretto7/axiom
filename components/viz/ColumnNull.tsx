"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Arrow3, Face, Plot3D, planePatch, useView, type Projector } from "./Plot3D";
import { cross, matvec, num, q, qstr, qval, rref, toQ, vstr } from "./linalg";

const MATS = {
  plane: { m: [[1, 0, 1], [5, 4, 9], [2, 4, 6]], label: "column 3 = 1 + 2" },
  line: { m: [[1, 2, -1], [2, 4, -2], [-1, -2, 1]], label: "rank one" },
  full: { m: [[2, 1, 1], [4, -6, 0], [-2, 7, 2]], label: "invertible" },
  zero: { m: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], label: "zero matrix" },
} as const;
type Key = keyof typeof MATS;

const R = 6;

/** Draw a subspace of R³ given a basis (0 to 3 vectors). */
function Sub({ p, basis, color }: { p: Projector; basis: number[][]; color: string }) {
  if (basis.length === 0) {
    const [x, y] = p(0, 0, 0);
    return <circle cx={x} cy={y} r={6} fill={color} />;
  }
  if (basis.length === 1) {
    const v = basis[0];
    const s = (R * 0.95) / Math.max(...v.map(Math.abs));
    const [x0, y0] = p(-s * v[0], -s * v[1], -s * v[2]);
    const [x1, y1] = p(s * v[0], s * v[1], s * v[2]);
    return <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={color} strokeWidth={5} strokeOpacity={0.55} />;
  }
  if (basis.length === 2) {
    const n = cross(basis[0], basis[1]);
    return <Face p={p} pts={planePatch(n, 0, R * 0.8)} color={color} opacity={0.22} />;
  }
  const c = R * 0.8;
  const cube = [
    [c, c, c], [c, -c, c], [-c, -c, c], [-c, c, c],
  ];
  return <Face p={p} pts={cube} color={color} opacity={0.1} />;
}

/** Strang 2.1, Lay 2.8 and 4.2: the nullspace lives in Rⁿ, the column space in Rᵐ. */
export function ColumnNull() {
  const [key, setKey] = useState<Key>("plane");
  const [b, setB] = useState([2, 14, 8]);
  const left = useView(35, 20);
  const right = useView(35, 20);
  const A = MATS[key].m.map((r) => [...r]);
  const { R: RR, pivotCols } = rref(toQ(A));
  const free = [0, 1, 2].filter((j) => !pivotCols.includes(j));
  // Special solutions: one free variable 1, the others 0, pivot variables from the reduced rows.
  const nullBasis = free.map((f) => {
    const x = [q(0), q(0), q(0)];
    x[f] = q(1);
    pivotCols.forEach((pc, i) => {
      x[pc] = q(-RR[i][f].n, RR[i][f].d);
    });
    return x;
  });
  const colBasis = pivotCols.map((j) => A.map((r) => r[j]));
  const rank = pivotCols.length;
  // Is b in C(A)? Reduce [A b].
  const aug = rref(toQ(A.map((r, i) => [...r, b[i]])));
  const solvable = !aug.pivotCols.includes(3);
  let sol: number[] | null = null;
  if (solvable) {
    sol = [0, 0, 0];
    aug.pivotCols.forEach((pc, i) => {
      sol![pc] = qval(aug.R[i][3]);
    });
  }
  const setb = (i: number) => (n: number) => setB(b.map((t, k) => (k === i ? n : t)));
  const dimName = (d: number) => ["the single point 0", "a line through 0", "a plane through 0", "all of R³"][d];
  return (
    <Viz label="Nullspace in Rⁿ, column space in Rᵐ">
      <Controls>
        <Choice
          label="matrix"
          value={key}
          onChange={(k: Key) => setKey(k)}
          options={(Object.keys(MATS) as Key[]).map((k) => ({ value: k, label: MATS[k].label }))}
        />
      </Controls>
      <p className="mono-line">A = [{A.map((r) => r.map((x) => num(x)).join(" ")).join("; ")}]</p>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
        <div style={{ flex: "1 1 260px", maxWidth: 340, textAlign: "center" }}>
          <p className="mono-line">N(A) in R³ (inputs x)</p>
          <Plot3D range={R} az={left.az} el={left.el} width={320} height={300} label={`The nullspace of A: ${dimName(free.length)}.`}>
            {(p) => (
              <>
                <Sub p={p} basis={nullBasis.map((v) => v.map(qval))} color="var(--error)" />
                {nullBasis.map((v, i) => (
                  <Arrow3 key={i} p={p} a={[0, 0, 0]} b={v.map(qval)} color="var(--error)" />
                ))}
              </>
            )}
          </Plot3D>
          <Controls>{left.controls}</Controls>
        </div>
        <div style={{ flex: "1 1 260px", maxWidth: 340, textAlign: "center" }}>
          <p className="mono-line">C(A) in R³ (outputs b)</p>
          <Plot3D range={R} az={right.az} el={right.el} width={320} height={300} label={`The column space of A: ${dimName(rank)}, with the vector b.`}>
            {(p) => (
              <>
                <Sub p={p} basis={colBasis} color="var(--link)" />
                {colBasis.map((v, i) => (
                  <Arrow3 key={i} p={p} a={[0, 0, 0]} b={v.map((t) => (t * R * 0.6) / Math.max(...v.map(Math.abs), 1))} color="var(--link)" width={1.6} />
                ))}
                <Arrow3 p={p} a={[0, 0, 0]} b={b.map((t) => (t * R * 0.8) / Math.max(...b.map(Math.abs), R * 0.8))} color={solvable ? "var(--success)" : "currentColor"} width={2.6} dash={solvable ? undefined : "5 4"} />
              </>
            )}
          </Plot3D>
          <Controls>{right.controls}</Controls>
        </div>
      </div>
      <Controls>
        <Stepper label="b₁" value={b[0]} min={-20} max={20} onChange={setb(0)} />
        <Stepper label="b₂" value={b[1]} min={-20} max={20} onChange={setb(1)} />
        <Stepper label="b₃" value={b[2]} min={-20} max={20} onChange={setb(2)} />
      </Controls>
      <p className="mono-line">
        rank {rank} · nullspace {free.length === 0 ? "{0}" : `spanned by ${nullBasis.map((v) => `(${v.map(qstr).join(", ")})`).join(" and ")}`}
        <br />
        {solvable && sol ? `Ax = b is solved by x = ${vstr(sol, 3)}; check: Ax = ${vstr(matvec(A, sol), 3)}` : "b is not in C(A): Ax = b has no solution"}
      </p>
      <Readout>
        {`The nullspace (red, left) is ${dimName(free.length)} in the space of inputs; the column space (blue, right) is ${dimName(rank)} in the space of outputs. `}
        {solvable
          ? free.length > 0
            ? "b lies in the column space, so Ax = b can be solved, and adding any vector of the nullspace to a solution gives another solution."
            : "b lies in the column space, so Ax = b can be solved, and the solution is unique because the nullspace is only 0."
          : "b is off the column space (dashed), so no combination of the columns produces it. Try b = column 1 + column 2."}
      </Readout>
    </Viz>
  );
}
