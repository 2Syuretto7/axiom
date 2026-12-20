"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import type { P2 } from "./hull";

const A = [
  [1, 3],
  [1, 2],
  [2, 1],
];
const B = [12, 9, 12];
const NAMES = ["x", "y", "w₁", "w₂", "w₃"];
const POLY: P2[] = [
  [0, 0],
  [6, 0],
  [5, 2],
  [3, 3],
  [0, 4],
];

type Tab = { rows: number[][]; obj: number[]; basis: number[] };
type Step = { tab: Tab; enter: number | null; leave: number | null };

/** Run the simplex method (largest coefficient rule) from the origin, keeping every tableau. */
function simplex(c: [number, number]): Step[] {
  let tab: Tab = {
    rows: A.map((r, i) => [
      ...r,
      ...[0, 1, 2].map((j) => (i === j ? 1 : 0)),
      B[i],
    ]),
    obj: [-c[0], -c[1], 0, 0, 0, 0],
    basis: [2, 3, 4],
  };
  const steps: Step[] = [];
  for (let it = 0; it < 8; it++) {
    let enter = -1;
    for (let j = 0; j < 5; j++)
      if (tab.obj[j] < -1e-12 && (enter < 0 || tab.obj[j] < tab.obj[enter]))
        enter = j;
    if (enter < 0) {
      steps.push({ tab, enter: null, leave: null });
      break;
    }
    let leave = -1;
    let best = Infinity;
    tab.rows.forEach((r, i) => {
      if (r[enter] > 1e-12 && r[5] / r[enter] < best - 1e-12) {
        best = r[5] / r[enter];
        leave = i;
      }
    });
    steps.push({ tab, enter, leave });
    if (leave < 0) break;
    const piv = tab.rows[leave][enter];
    const prow = tab.rows[leave].map((v) => v / piv);
    const rows = tab.rows.map((r, i) =>
      i === leave ? prow : r.map((v, j) => v - r[enter] * prow[j]),
    );
    const obj = tab.obj.map((v, j) => v - tab.obj[enter] * prow[j]);
    const basis = tab.basis.map((b, i) => (i === leave ? enter : b));
    tab = { rows, obj, basis };
  }
  return steps;
}

const corner = (t: Tab): P2 => {
  const x: number[] = [0, 0, 0, 0, 0];
  t.basis.forEach((b, i) => (x[b] = t.rows[i][5]));
  return [x[0], x[1]];
};

/** Strang 8.2 (corners as basic feasible solutions, entering and leaving variables, the ratio test, the tableau and reduced costs): the simplex method walks along edges from corner to corner. */
export function SimplexSteps() {
  const [c1, setC1] = useState(3);
  const [c2, setC2] = useState(4);
  const [k, setK] = useState(0);
  const steps = simplex([c1, c2]);
  const step = Math.min(k, steps.length - 1);
  const { tab, enter, leave } = steps[step];
  const path = steps.slice(0, step + 1).map((s) => corner(s.tab));
  const here = corner(tab);
  const cost = c1 * here[0] + c2 * here[1];
  const f = (v: number) => fmt(Math.abs(v) < 1e-12 ? 0 : v, 2);

  return (
    <Viz label="The simplex method, one pivot at a time">
      <Controls>
        <Stepper
          label="profit on x"
          value={c1}
          min={0}
          max={5}
          step={1}
          onChange={setC1}
        />
        <Stepper
          label="profit on y"
          value={c2}
          min={0}
          max={5}
          step={1}
          onChange={setC2}
        />
        <Stepper
          label="step"
          value={step}
          min={0}
          max={steps.length - 1}
          step={1}
          onChange={setK}
        />
      </Controls>
      <Plot
        xmin={-0.5}
        xmax={7}
        ymin={-0.5}
        ymax={5}
        width={380}
        height={290}
        label="the feasible pentagon and the path of the simplex method along its edges"
      >
        {(s) => (
          <>
            <polygon
              points={POLY.map((p) => `${s.x(p[0])},${s.y(p[1])}`).join(" ")}
              fill="var(--link)"
              fillOpacity={0.12}
              stroke="var(--link)"
              strokeWidth={1.5}
            />
            <polyline
              points={path.map((p) => `${s.x(p[0])},${s.y(p[1])}`).join(" ")}
              fill="none"
              stroke="var(--error)"
              strokeWidth={3}
            />
            {path.map((p, i) => (
              <circle
                key={i}
                cx={s.x(p[0])}
                cy={s.y(p[1])}
                r={i === path.length - 1 ? 6 : 4}
                fill="var(--error)"
              />
            ))}
          </>
        )}
      </Plot>
      <table className="viz-table">
        <thead>
          <tr>
            <th>basic</th>
            {NAMES.map((n) => (
              <th key={n}>{n}</th>
            ))}
            <th>value</th>
          </tr>
        </thead>
        <tbody>
          {tab.rows.map((r, i) => (
            <tr key={i}>
              <td>{NAMES[tab.basis[i]]}</td>
              {r.map((v, j) => (
                <td
                  key={j}
                  style={
                    i === leave && j === enter
                      ? { fontWeight: 700, color: "var(--error)" }
                      : undefined
                  }
                >
                  {f(v)}
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <td>profit row</td>
            {tab.obj.map((v, j) => (
              <td
                key={j}
                style={
                  j === enter
                    ? { fontWeight: 700, color: "var(--error)" }
                    : undefined
                }
              >
                {f(v)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        Maximise {c1}x + {c2}y subject to x + 3y ≤ 12, x + 2y ≤ 9, 2x + y ≤ 12
        and x, y ≥ 0, with slack variables w₁, w₂, w₃. At step {step} the corner
        is ({f(here[0])}, {f(here[1])}) with profit {f(cost)}.{" "}
        {enter === null
          ? "No entry in the profit row is negative, so no edge out of this corner raises the profit: this corner is optimal."
          : leave === null
            ? `${NAMES[enter]} could rise forever: the profit is unbounded.`
            : `The most negative entry in the profit row is under ${NAMES[enter]}, so ${NAMES[enter]} enters. The smallest ratio of value to the ${NAMES[enter]} column is in the row of ${NAMES[tab.basis[leave]]}, so ${NAMES[tab.basis[leave]]} leaves. Pivoting on the red entry moves to the next corner.`}
      </Readout>
    </Viz>
  );
}
