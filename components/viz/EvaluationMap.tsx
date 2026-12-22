"use client";

import { useState } from "react";
import { type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const MEAS = {
  cos: { label: "cos 2πt", f: (t: number) => Math.cos(2 * Math.PI * t) },
  sin: { label: "sin 2πt", f: (t: number) => Math.sin(2 * Math.PI * t) },
  t: { label: "t", f: (t: number) => 2 * t - 1 },
  tent: { label: "|2t − 1|", f: (t: number) => 2 * Math.abs(2 * t - 1) - 1 },
} as const;
type Meas = keyof typeof MEAS;
/** The space [0, 1) seen through two measurements at a time. */
export function EvaluationMap() {
  const [a, setA] = useState<Meas>("cos");
  const [b, setB] = useState<Meas>("sin");
  const [t, setT] = useState(0.2);
  const P = (u: number): Pt => ({ x: MEAS[a].f(u), y: MEAS[b].f(u) });
  const has = (m: Meas) => a === m || b === m;
  const whole = has("t");
  const separates = whole || (has("sin") && (has("cos") || has("tent")));
  const twin = separates || t === 0 ? null : a === "sin" && b === "sin" ? (t < 0.5 ? 0.5 - t : 1.5 - t) : 1 - t;
  const opts = (Object.keys(MEAS) as Meas[]).map((v) => ({ value: v, label: MEAS[v].label }));
  return (
    <Viz label="a space known by its measurements">
      <Controls>
        <Choice label="horizontal measurement" options={opts} value={a} onChange={setA} />
        <Choice label="vertical measurement" options={opts} value={b} onChange={setB} />
        <Stepper label="t" value={t} min={0} max={0.95} step={0.05} onChange={setT} format={(n) => fmt(n, 2)} />
      </Controls>
      <Stage xmin={-1.5} xmax={1.5} ymin={-1.35} ymax={1.85} width={400} label="The segment above, and below its image under the evaluation map">
        {(s) => (
          <>
            <Seg a={{ x: -1, y: 1.6 }} b={{ x: 1, y: 1.6 }} s={s} width={3} />
            <circle cx={s.x(1)} cy={s.y(1.6)} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={1.5} />
            <circle cx={s.x(2 * t - 1)} cy={s.y(1.6)} r={6} fill="var(--error)" />
            {twin !== null ? <circle cx={s.x(2 * twin - 1)} cy={s.y(1.6)} r={6} fill="none" stroke="var(--error)" strokeWidth={2.5} /> : null}
            <polyline points={Array.from({ length: 200 }, (_, i) => P(i / 200)).map((p) => `${s.x(p.x)},${s.y(p.y)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={3} />
            <circle cx={s.x(P(t).x)} cy={s.y(P(t).y)} r={6} fill="var(--error)" />
          </>
        )}
      </Stage>
      <Readout>
        {whole ? "One of the measurements is t itself. The two together separate points and recover the topology: the picture is an embedded copy of [0, 1)." : separates ? "These two measurements separate points: no two values of t have the same image. But the points near t = 1 come close to the image of 0, from which they are far in the space. One-to-one, but no embedding." : `These measurements do not separate points${twin !== null && Math.abs(twin - t) > 1e-9 ? `: t = ${fmt(t, 2)} and t = ${fmt(twin, 2)} have the same image` : ""}.`}
      </Readout>
    </Viz>
  );
}
