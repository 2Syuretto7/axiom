"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Arrow3, Plot3D, useView } from "./Plot3D";
import { cross, det, num, vstr } from "./linalg";

/** Lay 1.3: Span{v, w} in R³ is a plane through 0 (or a line), and b is in it or not. */
export function SpanSpace() {
  const [v, setV] = useState([1, -2, -5]);
  const [w, setW] = useState([2, 5, 6]);
  const [b, setB] = useState([7, 4, -3]);
  const { az, el, controls } = useView(135, 15);
  const set = (f: (x: number[]) => void, x: number[], i: number) => (n: number) => f(x.map((t, k) => (k === i ? n : t)));
  const n = cross(v, w);
  const flat = n.every((t) => t === 0);
  const D = det([v, w, b]);
  let verdict: string;
  let T = 1.5;
  if (flat) {
    verdict = "v and w are parallel (or one is zero), so their combinations fill only a line, not a plane.";
  } else if (D === 0) {
    // Solve cv + dw = b by least squares on the 2 by 2 normal equations; exact here.
    const vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
    const ww = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
    const vw = v[0] * w[0] + v[1] * w[1] + v[2] * w[2];
    const vb = v[0] * b[0] + v[1] * b[1] + v[2] * b[2];
    const wb = w[0] * b[0] + w[1] * b[1] + w[2] * b[2];
    const g = vv * ww - vw * vw;
    const c = (vb * ww - wb * vw) / g;
    const d = (vv * wb - vw * vb) / g;
    T = Math.max(1, Math.ceil(Math.abs(c)), Math.ceil(Math.abs(d)));
    verdict = `b lies in the plane: b = ${num(c, 3)}v + ${num(d, 3)}w.`;
  } else {
    verdict = `b is off the plane, so the system cv + dw = b has no solution. (The test: the numbers v, w, b fill a 3 by 3 array whose determinant is ${num(D)}, not 0; unit 6 explains why that decides it.)`;
  }
  const grid: number[][][] = [];
  if (!flat) {
    for (let i = -4; i <= 4; i++) {
      const t = (i * T) / 4;
      grid.push([-T, T].map((s) => v.map((x, k) => t * x + s * w[k])));
      grid.push([-T, T].map((s) => v.map((x, k) => s * x + t * w[k])));
    }
  }
  const range = Math.max(6, ...[v, w, b].map((pt) => 1.15 * Math.max(...pt.map(Math.abs))));
  return (
    <Viz label="The span of two vectors in space">
      <Controls>
        {[0, 1, 2].map((i) => (
          <Stepper key={`v${i}`} label={`v${"₁₂₃"[i]}`} value={v[i]} min={-6} max={6} onChange={set(setV, v, i)} />
        ))}
      </Controls>
      <Controls>
        {[0, 1, 2].map((i) => (
          <Stepper key={`w${i}`} label={`w${"₁₂₃"[i]}`} value={w[i]} min={-6} max={6} onChange={set(setW, w, i)} />
        ))}
      </Controls>
      <Controls>
        {[0, 1, 2].map((i) => (
          <Stepper key={`b${i}`} label={`b${"₁₂₃"[i]}`} value={b[i]} min={-9} max={9} onChange={set(setB, b, i)} />
        ))}
      </Controls>
      <Controls>{controls}</Controls>
      <Plot3D range={range} az={az} el={el} label={`The vectors v = ${vstr(v)}, w = ${vstr(w)}, the plane of their combinations, and b = ${vstr(b)}.`}>
        {(p) => (
          <>
            {grid.map((seg, i) => {
              const [x0, y0] = p(seg[0][0], seg[0][1], seg[0][2]);
              const [x1, y1] = p(seg[1][0], seg[1][1], seg[1][2]);
              return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="var(--link)" opacity={0.22} />;
            })}
            {flat ? (
              (() => {
                const u = v.some((x) => x !== 0) ? v : w;
                const [x0, y0] = p(-3 * u[0], -3 * u[1], -3 * u[2]);
                const [x1, y1] = p(3 * u[0], 3 * u[1], 3 * u[2]);
                return <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="var(--link)" opacity={0.35} strokeWidth={5} />;
              })()
            ) : null}
            <Arrow3 p={p} a={[0, 0, 0]} b={v} color="var(--link)" />
            <Arrow3 p={p} a={[0, 0, 0]} b={w} color="var(--success)" />
            <Arrow3 p={p} a={[0, 0, 0]} b={b} color={D === 0 && !flat ? "currentColor" : "var(--error)"} width={2.8} />
          </>
        )}
      </Plot3D>
      <Readout>{`Blue: v. Green: w. The shaded grid: the combinations cv + dw for c and d between −${num(T)} and ${num(T)}, part of the plane Span{v, w}. Turn the figure to look along the plane edge-on. ${verdict}`}</Readout>
    </Viz>
  );
}
