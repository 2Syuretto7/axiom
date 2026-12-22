"use client";

import { useState } from "react";
import { Handle, type Pt, sampled, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const FN: Record<string, { label: string; f: ((x: number) => number)[] }> = {
  id: { label: "x", f: [(x) => x] },
  atan: { label: "arctan x", f: [Math.atan] },
  trig: { label: "sin x, cos x", f: [Math.sin, Math.cos] },
  three: { label: "arctan x, sin x, cos x", f: [Math.atan, Math.sin, Math.cos] },
};
const W = 24;
const snap = (p: Pt): Pt => ({ x: Math.min(W, Math.max(-W, p.x)), y: 0 });
/** Points that a few functions cannot tell apart. */
export function FunctionNearness() {
  const [name, setName] = useState("three");
  const [k, setK] = useState(4);
  const [x, setX] = useState(6);
  const e = k / 20;
  const fs = FN[name].f;
  const near = (y: number) => fs.every((f) => Math.abs(f(x) - f(y)) < e);
  const runs: [number, number][] = [];
  const M = 4800;
  for (let i = 0; i <= M; i++) { const y = -W + (2 * W * i) / M; if (near(y)) { const l = runs[runs.length - 1]; if (l && y - l[1] < 0.0101) l[1] = y; else runs.push([y, y]); } }
  return (
    <Viz label="nearness from functions">
      <Controls>
        <Choice label="functions" options={Object.keys(FN).map((v) => ({ value: v, label: FN[v].label }))} value={name} onChange={setName} />
        <Stepper label="ε" value={k} min={1} max={10} onChange={setK} format={(v) => (v / 20).toFixed(2)} />
      </Controls>
      <Stage xmin={-W} xmax={W} ymin={-3} ymax={6} width={640} label="The functions, and the points near x">
        {(s) => (
          <>
            {fs.map((f, i) => <Trace key={i} pts={sampled((t) => 3.4 + 1.3 * f(t), -W, W, 900).filter((p) => p.y < 6 && p.y > 0.8)} s={s} width={1.5} />)}
            <Seg a={{ x: -W, y: 0 }} b={{ x: W, y: 0 }} s={s} width={1.5} />
            {runs.map(([a, b], i) => <Seg key={i} a={{ x: a - 0.04, y: 0 }} b={{ x: b + 0.04, y: 0 }} s={s} cls="tone-c" width={10} />)}
            <Handle p={{ x, y: 0 }} s={s} name="x" onMove={(p) => setX(snap(p).x)} constrain={snap} />
          </>
        )}
      </Stage>
      <Readout>{`Red: all y with |f(y) − f(x)| < ${e.toFixed(2)} for ${fs.length === 1 ? "the function" : `all ${fs.length} functions`}. ${runs.length === 1 ? "One interval round x." : `${runs.length} separate pieces in the picture.`} ${name === "id" ? "This is the usual nearness." : name === "atan" ? "Move x far out: a whole half-line is near it." : name === "trig" ? "Points that differ by about 2π, 4π, … count as near." : "Near 0 only close points are near. Far out, points at a distance of about 2π, 4π, … become near."}`}</Readout>
    </Viz>
  );
}
