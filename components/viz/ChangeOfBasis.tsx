"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { Arrow } from "./VectorSum";
import { q, qadd, qdiv, qmul, qstr, qzero, type Q } from "./linalg";

type M = [[number, number], [number, number]];
type QM = [[Q, Q], [Q, Q]];

const MAPS: Record<string, { label: string; A: M; say: string }> = {
  reflect: {
    label: "reflect in y = x",
    A: [
      [0, 1],
      [1, 0],
    ],
    say: "the reflection in the line y = x",
  },
  project: {
    label: "project onto y = x",
    A: [
      [0.5, 0.5],
      [0.5, 0.5],
    ],
    say: "the projection onto the line y = x",
  },
  shear: {
    label: "shear",
    A: [
      [1, 1],
      [0, 1],
    ],
    say: "the shear (x, y) ↦ (x + y, y)",
  },
  lay: {
    label: "A = [3 4; −1 −1]",
    A: [
      [3, 4],
      [-1, -1],
    ],
    say: "the map with standard matrix [3 4; −1 −1]",
  },
};
type MapKey = keyof typeof MAPS;

const BASES: Record<
  string,
  { label: string; b: [number, number, number, number] }
> = {
  standard: { label: "standard e₁, e₂", b: [1, 0, 0, 1] },
  diagonal: { label: "(1, 1), (−1, 1)", b: [1, 1, -1, 1] },
  lay: { label: "(2, −1), (1, 2)", b: [2, -1, 1, 2] },
};

const toQ = (x: number): Q =>
  Number.isInteger(x) ? q(x) : q(Math.round(x * 2), 2);
const mul = (X: QM, Y: QM): QM => [
  [
    qadd(qmul(X[0][0], Y[0][0]), qmul(X[0][1], Y[1][0])),
    qadd(qmul(X[0][0], Y[0][1]), qmul(X[0][1], Y[1][1])),
  ],
  [
    qadd(qmul(X[1][0], Y[0][0]), qmul(X[1][1], Y[1][0])),
    qadd(qmul(X[1][0], Y[0][1]), qmul(X[1][1], Y[1][1])),
  ],
];
const mstr = (X: QM) =>
  `[${qstr(X[0][0])} ${qstr(X[0][1])}; ${qstr(X[1][0])} ${qstr(X[1][1])}]`;
const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));
const pt = (x: number, y: number) =>
  `(${sgn(Math.round(x * 100) / 100)}, ${sgn(Math.round(y * 100) / 100)})`;

/** Lay 4.7 and 5.4, Strang 2.6, Treil 2.8: one map, two bases, and B = P⁻¹AP. */
export function ChangeOfBasis() {
  const [b, setB] = useState<[number, number, number, number]>([1, 1, -1, 1]);
  const [c1, setC1] = useState(2);
  const [c2, setC2] = useState(1);
  const [map, setMap] = useState<MapKey>("reflect");

  const [p, qq, r, s] = b; // b₁ = (p, q), b₂ = (r, s)
  const det = p * s - qq * r;
  const x = [c1 * p + c2 * r, c1 * qq + c2 * s];
  const A = MAPS[map].A;
  const Ax = [A[0][0] * x[0] + A[0][1] * x[1], A[1][0] * x[0] + A[1][1] * x[1]];

  let Bm: QM | null = null;
  let Pinv: QM | null = null;
  if (det !== 0) {
    const d = q(det);
    Pinv = [
      [qdiv(q(s), d), qdiv(q(-r), d)],
      [qdiv(q(-qq), d), qdiv(q(p), d)],
    ];
    const P: QM = [
      [q(p), q(r)],
      [q(qq), q(s)],
    ];
    const AQ: QM = [
      [toQ(A[0][0]), toQ(A[0][1])],
      [toQ(A[1][0]), toQ(A[1][1])],
    ];
    Bm = mul(Pinv, mul(AQ, P));
  }
  const coordsOut = Bm
    ? [
        qadd(qmul(Bm[0][0], q(c1)), qmul(Bm[0][1], q(c2))),
        qadd(qmul(Bm[1][0], q(c1)), qmul(Bm[1][1], q(c2))),
      ]
    : null;
  const diagonal = Bm !== null && qzero(Bm[0][1]) && qzero(Bm[1][0]);

  const setEntry = (i: number, v: number) =>
    setB(
      b.map((t, k) => (k === i ? v : t)) as [number, number, number, number],
    );
  const R = 7;

  // Lines of the B-grid: x = i b₁ + t b₂ and x = j b₂ + t b₁.
  const grid: { key: string; x0: number; y0: number; x1: number; y1: number; main: boolean }[] = [];
  if (det !== 0) {
    for (let k = -8; k <= 8; k++) {
      grid.push({
        key: `a${k}`,
        x0: k * p - 12 * r,
        y0: k * qq - 12 * s,
        x1: k * p + 12 * r,
        y1: k * qq + 12 * s,
        main: k === 0,
      });
      grid.push({
        key: `b${k}`,
        x0: k * r - 12 * p,
        y0: k * s - 12 * qq,
        x1: k * r + 12 * p,
        y1: k * s + 12 * qq,
        main: k === 0,
      });
    }
  }

  return (
    <Viz label="Change of basis: one map, two matrices">
      <Controls>
        <Choice
          label="map"
          value={map}
          onChange={(v) => setMap(v)}
          options={(Object.keys(MAPS) as MapKey[]).map((k) => ({
            value: k,
            label: MAPS[k].label,
          }))}
        />
      </Controls>
      <Controls>
        <span>basis:</span>
        {Object.entries(BASES).map(([k, v]) => (
          <button
            key={k}
            type="button"
            className={`choice-option${v.b.every((t, i) => t === b[i]) ? " hot" : ""}`}
            onClick={() => setB(v.b)}
          >
            {v.label}
          </button>
        ))}
      </Controls>
      <Controls>
        <Stepper
          label="b₁ x"
          value={p}
          min={-3}
          max={3}
          onChange={(v) => setEntry(0, v)}
          format={sgn}
        />
        <Stepper
          label="b₁ y"
          value={qq}
          min={-3}
          max={3}
          onChange={(v) => setEntry(1, v)}
          format={sgn}
        />
        <Stepper
          label="b₂ x"
          value={r}
          min={-3}
          max={3}
          onChange={(v) => setEntry(2, v)}
          format={sgn}
        />
        <Stepper
          label="b₂ y"
          value={s}
          min={-3}
          max={3}
          onChange={(v) => setEntry(3, v)}
          format={sgn}
        />
      </Controls>
      <Controls>
        <Stepper
          label="c₁"
          value={c1}
          min={-3}
          max={3}
          onChange={setC1}
          format={sgn}
        />
        <Stepper
          label="c₂"
          value={c2}
          min={-3}
          max={3}
          onChange={setC2}
          format={sgn}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={420}
          height={420}
          label="the B-grid, the vector x and its image T(x)"
        >
          {(sc) => (
            <>
              {grid.map((g) => (
                <line
                  key={g.key}
                  x1={sc.x(g.x0)}
                  y1={sc.y(g.y0)}
                  x2={sc.x(g.x1)}
                  y2={sc.y(g.y1)}
                  stroke="var(--link)"
                  opacity={g.main ? 0.45 : 0.18}
                />
              ))}
              <Arrow
                s={sc}
                x0={0}
                y0={0}
                x1={p}
                y1={qq}
                color="var(--link)"
                width={3}
              />
              <Arrow
                s={sc}
                x0={0}
                y0={0}
                x1={r}
                y1={s}
                color="var(--success)"
                width={3}
              />
              <Arrow
                s={sc}
                x0={0}
                y0={0}
                x1={x[0]}
                y1={x[1]}
                color="currentColor"
              />
              <Arrow
                s={sc}
                x0={0}
                y0={0}
                x1={Ax[0]}
                y1={Ax[1]}
                color="var(--error)"
                dash="6 4"
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        blue b₁ · green b₂ · black x · red dashed T(x) · light lines: the grid
        of the basis B
      </p>
      {det === 0 ? (
        <Readout>
          b₁ and b₂ lie on one line (det P = 0), so they are not a basis: P =
          [b₁ b₂] has no inverse and there are no B-coordinates. Move one of
          them off the line.
        </Readout>
      ) : (
        <>
          <p className="mono-line" style={{ textAlign: "center" }}>
            x = {sgn(c1)}·b₁ + {sgn(c2)}·b₂ = {pt(x[0], x[1])} · [x]_B = (
            {sgn(c1)}, {sgn(c2)})
          </p>
          <p className="mono-line" style={{ textAlign: "center" }}>
            P = [b₁ b₂] = [{sgn(p)} {sgn(r)}; {sgn(qq)} {sgn(s)}] · P⁻¹ ={" "}
            {Pinv ? mstr(Pinv) : ""}
          </p>
          <p className="mono-line" style={{ textAlign: "center" }}>
            standard matrix A = [{A[0].map((t) => qstr(toQ(t))).join(" ")};{" "}
            {A[1].map((t) => qstr(toQ(t))).join(" ")}] · B-matrix P⁻¹AP ={" "}
            {Bm ? mstr(Bm) : ""}
          </p>
          <p className="mono-line" style={{ textAlign: "center" }}>
            T(x) = {pt(Ax[0], Ax[1])} · [T(x)]_B = (P⁻¹AP)[x]_B = (
            {coordsOut ? coordsOut.map(qstr).join(", ") : ""})
          </p>
          <Readout>
            {`The same map, ${MAPS[map].say}, has matrix A in the standard basis and P⁻¹AP in the basis b₁, b₂. Column 1 of P⁻¹AP holds the B-coordinates of T(b₁), and column 2 those of T(b₂). `}
            {diagonal
              ? `In this basis the matrix is diagonal: T(b₁) = ${qstr(Bm![0][0])} b₁ and T(b₂) = ${qstr(Bm![1][1])} b₂, so T just stretches along the two grid directions.`
              : "This matrix is not diagonal: T moves at least one basis vector off its own line. Look for a basis that makes it diagonal."}
          </Readout>
        </>
      )}
    </Viz>
  );
}
