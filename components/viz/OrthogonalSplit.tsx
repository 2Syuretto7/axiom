"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import {
  Arrow3,
  Face,
  Plot3D,
  planePatch,
  useView,
  type Projector,
} from "./Plot3D";
import { q, qadd, qdiv, qmul, qstr, qsub, type Q } from "./linalg";

type Case = "rank1" | "rank2";
const CASES: Record<
  Case,
  {
    label: string;
    A: number[][];
    line: number[];
    lineIs: "row" | "null";
    say: string;
  }
> = {
  rank1: {
    label: "rank 1: A = [1 2 2; 2 4 4]",
    A: [
      [1, 2, 2],
      [2, 4, 4],
    ],
    line: [1, 2, 2],
    lineIs: "row",
    say: "The row space is the line through (1, 2, 2); the nullspace is the plane x + 2y + 2z = 0 perpendicular to it. Dimensions 1 + 2 = 3.",
  },
  rank2: {
    label: "rank 2: A = [1 0 −1; 0 1 1]",
    A: [
      [1, 0, -1],
      [0, 1, 1],
    ],
    line: [1, -1, 1],
    lineIs: "null",
    say: "The row space is the plane spanned by (1, 0, −1) and (0, 1, 1); the nullspace is the line through (1, −1, 1) perpendicular to it. Dimensions 2 + 1 = 3.",
  },
};

const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));
const vq = (v: Q[]) => `(${v.map(qstr).join(", ")})`;

/** Strang 3.1 (figure 3.4), Lay 6.1, Treil 5.5: Rⁿ splits into the row space and the nullspace, at right angles. */
export function OrthogonalSplit() {
  const [c, setC] = useState<Case>("rank1");
  const [x, setX] = useState([3, 3, 0]);
  const view = useView(35, 20);
  const { A, line, lineIs, say } = CASES[c];

  // Project x onto the line; the other piece lies in the plane.
  const L = line.map((t) => q(t));
  const xq = x.map((t) => q(t));
  const coef = qdiv(
    L.reduce((s, t, i) => qadd(s, qmul(t, xq[i])), q(0)),
    L.reduce((s, t) => qadd(s, qmul(t, t)), q(0)),
  );
  const onLine = L.map((t) => qmul(coef, t));
  const inPlane = xq.map((t, i) => qsub(t, onLine[i]));
  const xr = lineIs === "row" ? onLine : inPlane;
  const xn = lineIs === "row" ? inPlane : onLine;
  const num = (v: Q[]) => v.map((t) => t.n / t.d);
  const Ax = A.map((row) => row.reduce((s, a, i) => s + a * x[i], 0));
  const Axr = A.map((row) =>
    row.reduce((s, a, i) => qadd(s, qmul(q(a), xr[i])), q(0)),
  );
  const dot = xr.reduce((s, t, i) => qadd(s, qmul(t, xn[i])), q(0));

  const R = 4;
  const set = (i: number, v: number) =>
    setX(x.map((t, k) => (k === i ? v : t)));
  const rowColor = "var(--link)";
  const nullColor = "var(--success)";
  const drawLine = (p: Projector, color: string) => {
    const s = R / Math.max(...line.map(Math.abs));
    const a = p(-s * line[0], -s * line[1], -s * line[2]);
    const b = p(s * line[0], s * line[1], s * line[2]);
    return (
      <line
        x1={a[0]}
        y1={a[1]}
        x2={b[0]}
        y2={b[1]}
        stroke={color}
        strokeWidth={3}
        opacity={0.8}
      />
    );
  };

  return (
    <Viz label="Splitting x into a row space piece and a nullspace piece">
      <Controls>
        <Choice
          label="matrix"
          value={c}
          onChange={setC}
          options={(Object.keys(CASES) as Case[]).map((k) => ({
            value: k,
            label: CASES[k].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper
          label="x₁"
          value={x[0]}
          min={-3}
          max={3}
          onChange={(v) => set(0, v)}
          format={sgn}
        />
        <Stepper
          label="x₂"
          value={x[1]}
          min={-3}
          max={3}
          onChange={(v) => set(1, v)}
          format={sgn}
        />
        <Stepper
          label="x₃"
          value={x[2]}
          min={-3}
          max={3}
          onChange={(v) => set(2, v)}
          format={sgn}
        />
        {view.controls}
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot3D
          range={R}
          az={view.az}
          el={view.el}
          width={440}
          height={400}
          label="row space, nullspace and the split of x"
        >
          {(p) => (
            <>
              <Face
                p={p}
                pts={planePatch(line, 0, R * 0.85)}
                color={lineIs === "row" ? nullColor : rowColor}
                opacity={0.18}
              />
              {drawLine(p, lineIs === "row" ? rowColor : nullColor)}
              <Arrow3
                p={p}
                a={[0, 0, 0]}
                b={num(xr)}
                color={rowColor}
                width={3}
              />
              <Arrow3
                p={p}
                a={[0, 0, 0]}
                b={num(xn)}
                color={nullColor}
                width={3}
              />
              <Arrow3
                p={p}
                a={num(xr)}
                b={x}
                color="currentColor"
                dash="4 4"
                width={1.5}
              />
              <Arrow3
                p={p}
                a={num(xn)}
                b={x}
                color="currentColor"
                dash="4 4"
                width={1.5}
              />
              <Arrow3
                p={p}
                a={[0, 0, 0]}
                b={x}
                color="var(--error)"
                width={3}
              />
            </>
          )}
        </Plot3D>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        blue: row space and xᵣ · green: nullspace and xₙ · red: x = xᵣ + xₙ
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        x = ({x.map(sgn).join(", ")}) = xᵣ + xₙ = {vq(xr)} + {vq(xn)} · xᵣᵀxₙ ={" "}
        {qstr(dot)}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        Ax = ({Ax.map(sgn).join(", ")}) · Axᵣ = {vq(Axr)} · Axₙ = (0, 0)
      </p>
      <Readout>{`${say} Every x splits in exactly one way into a row space piece and a nullspace piece, and the two pieces are perpendicular. The nullspace piece is crushed, so A x and A xᵣ are the same: all the action of A happens on the row space.`}</Readout>
    </Viz>
  );
}
