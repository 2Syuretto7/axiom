"use client";

import { useState } from "react";
import { abs, type C, c, Curve, minus, over, plus, show, times } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

/** Powers of z, or partial sums of the geometric series, for a point z that the reader drags. */
export function PowerSpiral() {
  const [z, setZ] = useState<C>(c(0.7, 0.55));
  const [mode, setMode] = useState<"powers" | "sums">("powers");
  const pts: C[] = [];
  let p = c(1);
  let t = c(1);
  for (let k = 0; k < 90 && abs(p) < 1e3; k++) {
    pts.push(mode === "powers" ? p : t);
    p = times(p, z);
    t = plus(t, p);
  }
  const r = abs(z);
  const lim = over(c(1), minus(c(1), z));
  return (
    <Viz label="powers and sums of powers">
      <Controls>
        <Choice label="show" options={[{ value: "powers", label: "1, z, z², …" }, { value: "sums", label: "1 + z + z² + …" }]} value={mode} onChange={setMode} />
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-2.5} ymax={2.5} grid axes label="The sequence for z in the complex plane">
        {(s) => (
          <>
            <Circ c={c(0)} r={1} s={s} dash="5 4" />
            <Curve pts={pts} s={s} width={1} cls="tone-b" />
            {pts.map((q, k) => <circle key={k} cx={s.x(q.x)} cy={s.y(q.y)} r={k < 12 ? 3.5 : 2.2} fill="var(--success)" />)}
            {mode === "sums" && r < 1 ? <Dot p={lim} s={s} name="1/(1−z)" cls="tone-c" offset={{ x: 0, y: -12 }} /> : null}
            <Handle p={z} s={s} name="z" onMove={setZ} snap={0.01} step={0.05} />
          </>
        )}
      </Stage>
      <Readout>
        |z| = {r.toFixed(3)}.{" "}
        {Math.abs(r - 1) < 0.004
          ? "On the unit circle the powers go round for ever, and the sums walk on a circle about 1/(1 − z)."
          : r < 1
            ? `Inside the unit circle ${mode === "powers" ? "the powers spiral into 0" : `the sums spiral into ${show(lim)}`}.`
            : "Outside the unit circle everything spirals away."}
      </Readout>
    </Viz>
  );
}
