"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type V = [number, number];
type Key = "square" | "polar" | "shear";
const MAPS: Record<Key, { name: string; f: (u: number, v: number) => V; J: (u: number, v: number) => [V, V]; a: V }> = {
  square: { name: "(u² − v², 2uv) at (1, 0.5)", f: (u, v) => [u * u - v * v, 2 * u * v], J: (u, v) => [[2 * u, -2 * v], [2 * v, 2 * u]], a: [1, 0.5] },
  polar: { name: "(r cos θ, r sin θ) at (1, 0.8)", f: (r, t) => [r * Math.cos(t), r * Math.sin(t)], J: (r, t) => [[Math.cos(t), -r * Math.sin(t)], [Math.sin(t), r * Math.cos(t)]], a: [1, 0.8] },
  shear: { name: "(u + v², v + u³) at (0.5, 0.5)", f: (u, v) => [u + v * v, v + u ** 3], J: (u, v) => [[1, 2 * v], [3 * u * u, 1]], a: [0.5, 0.5] },
};

/** Near a, a differentiable map looks like its Jacobian matrix: the image of a small square is nearly the parallelogram spanned by the columns of Df(a), times the side. */
export function DerivativeParallelogram() {
  const [key, setKey] = useState<Key>("square");
  const [n, setN] = useState(2);
  const { f, J, a, name } = MAPS[key];
  const h = 0.8 / Math.pow(2, n - 1);
  const fa = f(a[0], a[1]);
  const M = J(a[0], a[1]);
  const lin = (s: number, t: number): V => [M[0][0] * s + M[0][1] * t, M[1][0] * s + M[1][1] * t];
  // Boundary of the image of the square [a, a + h]², relative to f(a), divided by h.
  const edge: V[] = [];
  const N = 30;
  const pts: V[] = [];
  for (let i = 0; i <= N; i++) pts.push([i / N, 0]);
  for (let i = 1; i <= N; i++) pts.push([1, i / N]);
  for (let i = N - 1; i >= 0; i--) pts.push([i / N, 1]);
  for (let i = N - 1; i >= 1; i--) pts.push([0, i / N]);
  let err = 0;
  for (const [s, t] of pts) {
    const p = f(a[0] + s * h, a[1] + t * h);
    const q: V = [(p[0] - fa[0]) / h, (p[1] - fa[1]) / h];
    edge.push(q);
    const l = lin(s, t);
    err = Math.max(err, Math.hypot(q[0] - l[0], q[1] - l[1]));
  }
  const para = [lin(0, 0), lin(1, 0), lin(1, 1), lin(0, 1)];
  const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const path = (ps: V[], s: { x: (v: number) => number; y: (v: number) => number }) => ps.map(([x, y], k) => `${k ? "L" : "M"} ${s.x(x).toFixed(1)} ${s.y(y).toFixed(1)}`).join(" ") + " Z";
  return (
    <Viz label="A small square and its image, blown up">
      <Controls>
        <Choice<Key> label="f" value={key} onChange={setKey} options={(Object.keys(MAPS) as Key[]).map((k) => ({ value: k, label: MAPS[k].name }))} />
        <Stepper label="zoom level" value={n} min={1} max={8} onChange={setN} />
      </Controls>
      <Plot xmin={-3} xmax={3} ymin={-1} ymax={4} width={380} height={320} label={`The image of the square of side ${fmt(h, 4)} at a under f = ${name}, shifted to the origin and scaled by 1/h, together with the parallelogram spanned by the columns of the Jacobian matrix.`}>
        {(s) => (
          <>
            <path d={path(para, s)} fill="var(--success)" opacity={0.18} stroke="var(--success)" strokeDasharray="5 4" />
            <path d={path(edge, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        h = {fmt(h, 5)} · Df(a) = [[{fmt(M[0][0], 3)}, {fmt(M[0][1], 3)}], [{fmt(M[1][0], 3)}, {fmt(M[1][1], 3)}]] · det {fmt(det, 4)} · largest gap {fmt(err, 5)}
      </p>
      <Readout>
        {`Dividing f(a + h(s, t)) − f(a) by h and comparing with Df(a)(s, t): the gap is ${fmt(err, 5)}, and it shrinks in proportion to h as you zoom (halve h, halve the gap). That is the definition of the total derivative at work. The area of the parallelogram, |det Df(a)| = ${fmt(Math.abs(det), 4)}, is the factor by which f scales small areas near a.`}
      </Readout>
    </Viz>
  );
}
