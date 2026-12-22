"use client";

import { useState } from "react";
import { Label, Poly, sampled, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const PAIRS: Record<string, { label: string; g: (x: number) => number; metric: boolean }> = {
  hyp: { label: "axis and y = 1/x", g: (x) => 1 / x, metric: true },
  up: { label: "axis and y = 1/3 + 1/x", g: (x) => 1 / 3 + 1 / x, metric: false },
  exp: { label: "axis and y = 2e⁻ˣ", g: (x) => 2 * Math.exp(-x), metric: true },
};
/** Two disjoint closed sets that may or may not come arbitrarily close. */
export function NearOrFar() {
  const [name, setName] = useState("hyp");
  const [w, setW] = useState(0);
  const [k, setK] = useState(4);
  const P = PAIRS[name];
  const e = k / 20;
  const x0 = 0.4 + w;
  const inside = P.g(x0 + 6) < e;
  return (
    <Viz label="are the two sets near?">
      <Controls>
        <Choice label="pair" options={Object.keys(PAIRS).map((v) => ({ value: v, label: PAIRS[v].label }))} value={name} onChange={setName} />
        <Stepper label="window begins at" value={w} min={0} max={60} step={3} onChange={setW} />
        <Stepper label="width ε of the strip" value={k} min={1} max={10} onChange={setK} format={(v) => (v / 20).toFixed(2)} />
      </Controls>
      <Stage xmin={x0 - 0.4} xmax={x0 + 6} ymin={-0.35} ymax={1.8} width={620} label="The axis A with a strip of constant width, and the curve B">
        {(s) => (
          <>
            <Poly pts={[{ x: x0 - 0.4, y: -e }, { x: x0 + 6, y: -e }, { x: x0 + 6, y: e }, { x: x0 - 0.4, y: e }]} s={s} cls="tone-a" fill="currentColor" opacity={0.18} width={0} />
            <Seg a={{ x: x0 - 0.4, y: 0 }} b={{ x: x0 + 6, y: 0 }} s={s} cls="tone-a" width={3} />
            <Trace pts={sampled(P.g, x0, x0 + 6, 300).filter((p) => p.y < 2)} s={s} cls="tone-c" width={3} />
            <Label p={{ x: x0 + 5.6, y: -0.24 }} s={s}>A</Label>
            <Label p={{ x: x0 + 5.6, y: Math.min(1.6, P.g(x0 + 5.6) + 0.14) }} s={s}>B</Label>
          </>
        )}
      </Stage>
      <Readout>{`At the right edge the gap is ${P.g(x0 + 6).toFixed(3)}. ${inside ? "B has entered the strip of width ε round A." : "In this window B stays out of the strip."} Metric proximity: ${P.metric ? "near, since B enters every strip sooner or later" : "far, a strip of width 1/3 is never entered"}. Elementary proximity: far, since A and B are closed and disjoint.`}</Readout>
    </Viz>
  );
}
