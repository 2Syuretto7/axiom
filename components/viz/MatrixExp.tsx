"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type M = [number, number, number, number];

const mul = (p: M, q: M): M => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
const add = (p: M, q: M): M => [p[0] + q[0], p[1] + q[1], p[2] + q[2], p[3] + q[3]];
const scale = (k: number, p: M): M => [k * p[0], k * p[1], k * p[2], k * p[3]];
const I: M = [1, 0, 0, 1];

/** e^B by its power series, summed until the terms are negligible. */
export function expm(B: M): M {
  let term: M = I;
  let sum: M = I;
  for (let k = 1; k < 80; k++) {
    term = scale(1 / k, mul(term, B));
    sum = add(sum, term);
    if (Math.max(...term.map(Math.abs)) < 1e-15) break;
  }
  return sum;
}

function power(p: M, n: number): M {
  let r: M = I;
  for (let i = 0; i < n; i++) r = mul(r, p);
  return r;
}

const MATRICES: Record<string, { label: string; A: M }> = {
  rotation: { label: "rotation", A: [0, -1, 1, 0] },
  spiral: { label: "spiral sink", A: [-0.3, -1, 1, -0.3] },
  saddle: { label: "saddle", A: [1, 0, 0, -1] },
  jordan: { label: "Jordan block", A: [0.3, 1, 0, 0.3] },
  nilpotent: { label: "nilpotent", A: [0, 1, 0, 0] },
};

const show = (m: M) => `[[${fmt(m[0])}, ${fmt(m[1])}], [${fmt(m[2])}, ${fmt(m[3])}]]`;

/** Arnold sections 14 to 16: the exponential e^{tA} as the limit of Euler's broken lines (E + tA/n)^n, shown acting on the unit square, with Liouville's formula det e^{tA} = e^{t tr A}. */
export function MatrixExp({ matrix = "rotation" }: Record<string, string>) {
  const [key, setKey] = useState(MATRICES[matrix] ? matrix : "rotation");
  const [t4, setT] = useState(6);
  const [n, setN] = useState(4);
  const A = MATRICES[key].A;
  const t = t4 / 4;
  const E = expm(scale(t, A));
  const Pn = power(add(I, scale(t / n, A)), n);
  const err = Math.max(...E.map((v, i) => Math.abs(v - Pn[i])));
  const tr = A[0] + A[3];
  const det = E[0] * E[3] - E[1] * E[2];
  const square = (m: M) =>
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ].map(([x, y]) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y]);
  // The path of the corner (1, 1) under the flow and under the broken line.
  const flow: number[][] = [];
  for (let i = 0; i <= 80; i++) {
    const m = expm(scale((t * i) / 80, A));
    flow.push([m[0] + m[1], m[2] + m[3]]);
  }
  const broken: number[][] = [[1, 1]];
  const step = add(I, scale(t / n, A));
  for (let i = 0; i < n; i++) {
    const [x, y] = broken[broken.length - 1];
    broken.push([step[0] * x + step[1] * y, step[2] * x + step[3] * y]);
  }
  const L = 3;
  const poly = (list: number[][], s: { x: (v: number) => number; y: (v: number) => number }) => list.map(([x, y]) => `${s.x(Math.max(-9, Math.min(9, x))).toFixed(1)},${s.y(Math.max(-9, Math.min(9, y))).toFixed(1)}`).join(" ");
  return (
    <Viz label="The exponential of a matrix">
      <Controls>
        <Choice label="matrix" options={Object.entries(MATRICES).map(([value, m]) => ({ value, label: m.label }))} value={key} onChange={setKey} />
        <Stepper label="t" value={t4} min={0} max={16} onChange={setT} format={(v) => fmt(v / 4, 2)} />
        <Stepper label="n" value={n} min={1} max={64} onChange={setN} />
      </Controls>
      <Plot xmin={-L} xmax={L} ymin={-L} ymax={L} width={360} height={360} label={`The unit square, its image under e^(tA) and under (E + tA/n)^n, for A = ${show(A)}.`}>
        {(s) => (
          <>
            <polygon points={poly(square(I), s)} fill="currentColor" opacity={0.08} stroke="currentColor" strokeOpacity={0.4} />
            <polygon points={poly(square(E), s)} fill="var(--success)" fillOpacity={0.25} stroke="var(--success)" strokeWidth={2} />
            <polygon points={poly(square(Pn), s)} fill="none" stroke="var(--error)" strokeWidth={1.5} strokeDasharray="5 4" />
            <polyline points={poly(flow, s)} fill="none" stroke="var(--success)" strokeWidth={1.2} />
            <polyline points={poly(broken, s)} fill="none" stroke="var(--error)" strokeWidth={1.2} />
            {broken.map(([x, y], i) => (
              <circle key={i} cx={s.x(Math.max(-9, Math.min(9, x)))} cy={s.y(Math.max(-9, Math.min(9, y)))} r={2.2} fill="var(--error)" />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        A = {show(A)}, t = {fmt(t, 2)}. e^(tA) = {show(E)} (solid green: the image of the unit square, and the path of its corner (1, 1) under the flow). Euler&apos;s broken line with {n} {n === 1 ? "step" : "steps"} gives (E + tA/n)^n = {show(Pn)} (dashed red), off by at most {fmt(err, 4)} in each entry; doubling n roughly halves the error. The area of the green parallelogram is det e^(tA) = {fmt(det, 4)}, and e^(t tr A) = {fmt(Math.exp(t * tr), 4)}: Liouville&apos;s formula.
      </Readout>
    </Viz>
  );
}
