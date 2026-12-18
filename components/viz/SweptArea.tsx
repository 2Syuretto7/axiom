"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type V = [number, number];
type Key = "ellipse" | "cardioid" | "astroid" | "trefoil";
const C: Record<Key, { name: string; p: (t: number) => V; area: number; areaText: string }> = {
  ellipse: { name: "ellipse (2 cos t, sin t)", p: (t) => [2 * Math.cos(t), Math.sin(t)], area: 2 * Math.PI, areaText: "2π" },
  cardioid: { name: "cardioid r = 1 + cos t", p: (t) => [(1 + Math.cos(t)) * Math.cos(t), (1 + Math.cos(t)) * Math.sin(t)], area: 1.5 * Math.PI, areaText: "3π/2" },
  astroid: { name: "astroid (2cos³t, 2sin³t)", p: (t) => [2 * Math.cos(t) ** 3, 2 * Math.sin(t) ** 3], area: 1.5 * Math.PI, areaText: "3π/2" },
  trefoil: { name: "r = 1 + 0.5 cos 3t", p: (t) => [(1 + 0.5 * Math.cos(3 * t)) * Math.cos(t), (1 + 0.5 * Math.cos(3 * t)) * Math.sin(t)], area: (Math.PI * (1 + 0.125)), areaText: "9π/8" },
};

/** Area by Green's theorem: ½∮(x dy − y dx) adds up the signed triangles swept by the segment from the origin to a point moving round the curve. */
export function SweptArea() {
  const [key, setKey] = useState<Key>("cardioid");
  const [pct, setPct] = useState(40);
  const P = C[key].p;
  const T = 2 * Math.PI * (pct / 100);
  const N = 400;
  let a = 0;
  for (let i = 0; i < N; i++) {
    const [x0, y0] = P((i / N) * T);
    const [x1, y1] = P(((i + 1) / N) * T);
    a += 0.5 * (x0 * y1 - x1 * y0);
  }
  const fan = Array.from({ length: 41 }, (_, i) => P((i / 40) * T));
  const [px, py] = P(T);
  return (
    <Viz label="Area from a line integral">
      <Controls>
        <Choice<Key> label="Curve" value={key} onChange={setKey} options={(Object.keys(C) as Key[]).map((k) => ({ value: k, label: C[k].name }))} />
        <Stepper label="progress round the curve (%)" value={pct} min={0} max={100} step={5} onChange={setPct} />
      </Controls>
      <Plot xmin={-2.4} xmax={2.4} ymin={-2.2} ymax={2.2} width={360} height={330} label={`The ${C[key].name}, with the region swept by the segment from the origin shaded up to ${pct} percent of the way round.`}>
        {(s) => (
          <>
            <path d={Array.from({ length: 241 }, (_, i) => P((2 * Math.PI * i) / 240)).map(([x, y], i) => `${i ? "L" : "M"} ${s.x(x).toFixed(1)} ${s.y(y).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
            <path d={`M ${s.x(0)} ${s.y(0)} ` + fan.map(([x, y]) => `L ${s.x(x).toFixed(1)} ${s.y(y).toFixed(1)}`).join(" ") + " Z"} fill="var(--success)" opacity={0.25} />
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(px)} y2={s.y(py)} stroke="currentColor" strokeWidth={1.5} />
            <circle cx={s.x(px)} cy={s.y(py)} r={4} fill="currentColor" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        ½∫(x dy − y dx) so far = {fmt(a, 5)} · full area {C[key].areaText} ≈ {fmt(C[key].area, 5)}
      </p>
      <Readout>
        {`Green's theorem with P = −y/2, Q = x/2 gives ∂Q/∂x − ∂P/∂y = 1, so ½∮(x dy − y dx) is the area enclosed. Each step adds the signed area ½(x dy − y dx) of a thin triangle with a vertex at the origin; once round the curve, the triangles tile the region exactly.`}
      </Readout>
    </Viz>
  );
}
