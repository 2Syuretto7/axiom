"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Arrow3, Face, Plot3D, planePatch, useView } from "./Plot3D";
import { q, qadd, qdiv, qmul, qstr, qsub, type Q } from "./linalg";

type Case = "fit" | "diag" | "flat";
const CASES: Record<Case, { label: string; A: number[][]; b: number[] }> = {
  fit: {
    label: "A = [1 0; 1 1; 1 2]",
    A: [
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    b: [6, 0, 0],
  },
  diag: {
    label: "A = [1 0; 0 1; 1 1]",
    A: [
      [1, 0],
      [0, 1],
      [1, 1],
    ],
    b: [1, 1, 0],
  },
  flat: {
    label: "A = [1 2; 1 3; 0 0]",
    A: [
      [1, 2],
      [1, 3],
      [0, 0],
    ],
    b: [4, 5, 6],
  },
};

const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));
const vq = (v: Q[]) => `(${v.map(qstr).join(", ")})`;
const dotQ = (u: Q[], v: Q[]) =>
  u.reduce((s, t, i) => qadd(s, qmul(t, v[i])), q(0));

/** Strang 3.3, Lay 6.3, Treil 5.3: project b onto the column space of a 3 by 2 matrix through the normal equations. */
export function PlaneProjection() {
  const [c, setC] = useState<Case>("fit");
  const [b, setB] = useState(CASES.fit.b);
  const view = useView(35, 20);
  const { A } = CASES[c];

  const a1 = A.map((r) => q(r[0]));
  const a2 = A.map((r) => q(r[1]));
  const bq = b.map((t) => q(t));
  // AᵀA and Aᵀb
  const g11 = dotQ(a1, a1);
  const g12 = dotQ(a1, a2);
  const g22 = dotQ(a2, a2);
  const r1 = dotQ(a1, bq);
  const r2 = dotQ(a2, bq);
  const det = qsub(qmul(g11, g22), qmul(g12, g12));
  const x1 = qdiv(qsub(qmul(g22, r1), qmul(g12, r2)), det);
  const x2 = qdiv(qsub(qmul(g11, r2), qmul(g12, r1)), det);
  const p = a1.map((t, i) => qadd(qmul(x1, t), qmul(x2, a2[i])));
  const e = bq.map((t, i) => qsub(t, p[i]));
  const num = (v: Q[]) => v.map((t) => t.n / t.d);
  const e1 = dotQ(a1, e);
  const e2 = dotQ(a2, e);
  const n = [
    A[1][0] * A[2][1] - A[2][0] * A[1][1],
    A[2][0] * A[0][1] - A[0][0] * A[2][1],
    A[0][0] * A[1][1] - A[1][0] * A[0][1],
  ];
  const nn = Math.hypot(...n);
  const eLen = Math.hypot(...num(e));

  const R = 6;
  const set = (i: number, v: number) =>
    setB(b.map((t, k) => (k === i ? v : t)));
  const pick = (k: Case) => {
    setC(k);
    setB(CASES[k].b);
  };

  return (
    <Viz label="Projecting b onto the column space of A">
      <Controls>
        <Choice
          label="matrix"
          value={c}
          onChange={pick}
          options={(Object.keys(CASES) as Case[]).map((k) => ({
            value: k,
            label: CASES[k].label,
          }))}
        />
      </Controls>
      <Controls>
        {[0, 1, 2].map((i) => (
          <Stepper
            key={i}
            label={`b${"₁₂₃"[i]}`}
            value={b[i]}
            min={-6}
            max={6}
            onChange={(v) => set(i, v)}
            format={sgn}
          />
        ))}
        {view.controls}
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot3D
          range={R}
          az={view.az}
          el={view.el}
          width={440}
          height={400}
          label="column space plane, b, its projection p and the error e"
        >
          {(pr) => (
            <>
              <Face
                p={pr}
                pts={planePatch(
                  n.map((t) => t / nn),
                  0,
                  R * 0.8,
                )}
                color="var(--link)"
                opacity={0.16}
              />
              <Arrow3
                p={pr}
                a={[0, 0, 0]}
                b={num(a1)}
                color="var(--link)"
                width={2}
              />
              <Arrow3
                p={pr}
                a={[0, 0, 0]}
                b={num(a2)}
                color="var(--link)"
                width={2}
              />
              <Arrow3
                p={pr}
                a={[0, 0, 0]}
                b={num(p)}
                color="var(--success)"
                width={3}
              />
              {eLen > 1e-9 && (
                <Arrow3
                  p={pr}
                  a={num(p)}
                  b={b}
                  color="currentColor"
                  dash="4 4"
                  width={2}
                />
              )}
              <Arrow3
                p={pr}
                a={[0, 0, 0]}
                b={b}
                color="var(--error)"
                width={3}
              />
            </>
          )}
        </Plot3D>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        blue: the columns a₁, a₂ and their plane · red: b · green: p = Ax̂ ·
        dashed: e = b − p
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        AᵀA = [{qstr(g11)} {qstr(g12)}; {qstr(g12)} {qstr(g22)}] · Aᵀb = (
        {qstr(r1)}, {qstr(r2)}) · x̂ = ({qstr(x1)}, {qstr(x2)})
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        p = {vq(p)} · e = {vq(e)} · a₁ᵀe = {qstr(e1)} · a₂ᵀe = {qstr(e2)} · ‖e‖
        ≈ {eLen.toFixed(3)}
      </p>
      <Readout>
        {eLen < 1e-9
          ? "Here b already lies in the plane of the columns, so Ax = b is solvable, p = b and the error is zero."
          : "The error e is perpendicular to both columns, so it is perpendicular to the whole plane. That one fact, Aᵀe = 0, is the normal equation AᵀAx̂ = Aᵀb. No other point of the plane is closer to b than p."}
      </Readout>
    </Viz>
  );
}
