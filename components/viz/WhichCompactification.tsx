"use client";

import { useState } from "react";
import { type Pt, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const FUNS: Record<string, { label: string; f: (t: number) => number; ok: Record<string, boolean>; why: Record<string, string> }> = {
  t: { label: "t", f: (t) => t, ok: { circle: false, interval: true, sine: true }, why: { circle: "At the new point it would need the value 0 (from the left end) and 1 (from the right end).", interval: "The limits 0 and 1 are the values at the two new points.", sine: "It is the first coordinate, and 0 on the whole new segment." } },
  hill: { label: "t(1 − t)", f: (t) => t * (1 - t), ok: { circle: true, interval: true, sine: true }, why: { circle: "The limits at both ends agree: 0.", interval: "The value at both new points is 0.", sine: "It is a function of the first coordinate." } },
  sin: { label: "sin(1/t)", f: (t) => Math.sin(1 / t), ok: { circle: false, interval: false, sine: true }, why: { circle: "Near the left end it takes all values between −1 and 1 again and again.", interval: "It has no limit at 0.", sine: "It is the second coordinate: on the new segment its value at height y is y." } },
  cos: { label: "cos(1/t)", f: (t) => Math.cos(1 / t), ok: { circle: false, interval: false, sine: false }, why: { circle: "Near the left end it takes all values between −1 and 1 again and again.", interval: "It has no limit at 0.", sine: "At the points with sin(1/t) = 0, which converge to the middle of the segment, it is 1 and −1 in turn." } },
};
/** Which functions on (0, 1) extend to which compactification? */
export function WhichCompactification() {
  const [K, setK] = useState("interval");
  const [g, setG] = useState("sin");
  const fn = FUNS[g];
  const ts = Array.from({ length: 1600 }, (_, i) => 1 / (1 + (i * 60) / 1600)).filter((t) => t < 0.995);
  const pos = (t: number): Pt => (K === "circle" ? { x: 1.4 * Math.sin(2 * Math.PI * t), y: 1.4 * Math.cos(2 * Math.PI * t) } : K === "interval" ? { x: -2 + 4 * t, y: 0 } : { x: -2 + 4 * t, y: 1.4 * Math.sin(1 / t) });
  const tone = (v: number) => `color-mix(in srgb, var(--link) ${Math.round(50 + 50 * v)}%, var(--error))`;
  const pts = ts.map((t) => ({ p: pos(t), c: tone(g === "t" ? 2 * t - 1 : g === "hill" ? 8 * t * (1 - t) - 1 : fn.f(t)) }));
  return (
    <Viz label="extending functions to a compactification">
      <Controls>
        <Choice label="compactification" options={[{ value: "circle", label: "circle" }, { value: "interval", label: "[0, 1]" }, { value: "sine", label: "closed sine curve" }]} value={K} onChange={setK} />
        <Choice label="function" options={Object.keys(FUNS).map((v) => ({ value: v, label: FUNS[v].label }))} value={g} onChange={setG} />
      </Controls>
      <Stage xmin={-2.6} xmax={2.6} ymin={-1.9} ymax={1.9} width={560} label="The compactification, coloured by the values of the function">
        {(s) => (
          <>
            {pts.slice(1).map((q, i) => <line key={i} x1={s.x(pts[i].p.x)} y1={s.y(pts[i].p.y)} x2={s.x(q.p.x)} y2={s.y(q.p.y)} stroke={q.c} strokeWidth={K === "sine" ? 2 : 7} />)}
            {K === "circle" && <circle cx={s.x(0)} cy={s.y(1.4)} r={9} fill="var(--canvas)" stroke="currentColor" strokeWidth={2.5} />}
            {K === "interval" && [-2, 2].map((x) => <circle key={x} cx={s.x(x)} cy={s.y(0)} r={9} fill="var(--canvas)" stroke="currentColor" strokeWidth={2.5} />)}
            {K === "sine" && (<>
              <rect x={s.x(-2) - 5} y={s.y(1.4)} width={10} height={2.8 * s.k} rx={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />
              <circle cx={s.x(2)} cy={s.y(1.4 * Math.sin(1))} r={9} fill="var(--canvas)" stroke="currentColor" strokeWidth={2.5} />
            </>)}
          </>
        )}
      </Stage>
      <Readout>{`Blue: large values, red: small values. White: the new points. ${fn.label} ${fn.ok[K] ? "can be extended" : "cannot be extended"} to this compactification. ${fn.why[K]}`}</Readout>
    </Viz>
  );
}
