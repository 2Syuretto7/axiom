"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve } from "./plot";
import { q, qadd, qmul, qstr, qsub, qval, rref, type Q } from "./linalg";

type Model = "1" | "2" | "3" | "4";
const MODELS: Record<Model, string> = {
  "1": "constant C",
  "2": "line C + Dt",
  "3": "parabola C + Dt + Et²",
  "4": "cubic C + Dt + Et² + Ft³",
};
const NAMES = ["C", "D", "E", "F"];
const TS = [0, 1, 3, 4];

const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** Strang 3.3 (figure 3.9), Lay 6.6: fit a constant, a line, a parabola or a cubic to four points by solving AᵀAx̂ = Aᵀb. */
export function LeastSquaresFit() {
  const [b, setB] = useState([0, 8, 8, 20]);
  const [model, setModel] = useState<Model>("2");
  const n = Number(model);

  // Columns 1, t, t², t³ of A, and the normal equations.
  const A = TS.map((t) => Array.from({ length: n }, (_, j) => t ** j));
  const G: Q[][] = Array.from({ length: n }, (_, i) => [
    ...Array.from({ length: n }, (_, j) =>
      q(A.reduce((s, row) => s + row[i] * row[j], 0)),
    ),
    q(A.reduce((s, row, k) => s + row[i] * b[k], 0)),
  ]);
  const { R } = rref(G, n);
  const x = R.map((row) => row[n]);
  const p = A.map((row) =>
    row.reduce((s, a, j) => qadd(s, qmul(q(a), x[j])), q(0)),
  );
  const e = b.map((bk, k) => qsub(q(bk), p[k]));
  const E2 = e.reduce((s, t) => qadd(s, qmul(t, t)), q(0));
  const checks = Array.from({ length: n }, (_, j) =>
    A.reduce((s, row, k) => qadd(s, qmul(q(row[j]), e[k])), q(0)),
  );
  const f = (t: number) => x.reduce((s, c, j) => s + qval(c) * t ** j, 0);
  const set = (i: number, v: number) =>
    setB(b.map((t, k) => (k === i ? v : t)));
  const gram = G.map((row) => row.slice(0, n).map(qstr).join(" ")).join("; ");

  return (
    <Viz label="Fitting curves to four points by least squares">
      <Controls>
        <Choice
          label="fit"
          value={model}
          onChange={setModel}
          options={(Object.keys(MODELS) as Model[]).map((k) => ({
            value: k,
            label: MODELS[k],
          }))}
        />
      </Controls>
      <Controls>
        {TS.map((t, i) => (
          <Stepper
            key={t}
            label={`b at t = ${t}`}
            value={b[i]}
            min={-4}
            max={24}
            onChange={(v) => set(i, v)}
            format={sgn}
          />
        ))}
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-1}
          xmax={5}
          ymin={-6}
          ymax={26}
          width={480}
          height={360}
          label="data points, the fitted curve and the vertical errors"
        >
          {(s) => (
            <>
              <path
                d={curve(f, -1, 5, s)}
                fill="none"
                stroke="var(--link)"
                strokeWidth={2.5}
              />
              {TS.map((t, k) => (
                <g key={t}>
                  <line
                    x1={s.x(t)}
                    x2={s.x(t)}
                    y1={s.y(b[k])}
                    y2={s.y(qval(p[k]))}
                    stroke="var(--error)"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                  <circle
                    cx={s.x(t)}
                    cy={s.y(qval(p[k]))}
                    r={4}
                    fill="var(--success)"
                  />
                  <circle
                    cx={s.x(t)}
                    cy={s.y(b[k])}
                    r={5}
                    fill="var(--error)"
                  />
                </g>
              ))}
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        red: the data b · green: the heights p on the curve · dashed: the errors
        e = b − p
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        AᵀA = [{gram}] · Aᵀb = ({G.map((row) => qstr(row[n])).join(", ")})
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        {x.map((c, j) => `${NAMES[j]} = ${qstr(c)}`).join(" · ")} · p = (
        {p.map(qstr).join(", ")}) · e = ({e.map(qstr).join(", ")})
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        E² = ‖e‖² = {qstr(E2)} · Aᵀe = ({checks.map(qstr).join(", ")})
      </p>
      <Readout>
        {n === 4
          ? "Four parameters and four points: the cubic passes through every point, b is in the column space, and the error is zero. Fitting is only interesting when there are more equations than unknowns."
          : n === 1
            ? "The best constant is the average of the four heights. Its single check, Aᵀe = 0, says the errors add up to zero."
            : `The ${["", "one", "two", "three"][n]} equations Aᵀe = 0 say that the error vector is perpendicular to every column of A. Each extra parameter enlarges the column space, so E² can only go down.`}
      </Readout>
    </Viz>
  );
}
