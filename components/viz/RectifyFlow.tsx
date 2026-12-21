"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot } from "./plot";

type Chart = { label: string; F: (s: number, c: number) => [number, number]; s: [number, number]; c: [number, number]; text: string; inverse: string; axes: [string, string] };

const CHARTS: Record<string, Chart> = {
  exp: {
    label: "x' = 1, y' = y",
    F: (s, c) => [s, c * Math.exp(s)],
    s: [-1.5, 1.5],
    c: [-1, 1],
    text: "the field x' = 1, y' = y",
    inverse: "(s, c) = (x, y e^(−x))",
    axes: ["x", "y"],
  },
  rotation: {
    label: "rotation near (1, 0)",
    F: (s, c) => [(1 + c) * Math.cos(s), (1 + c) * Math.sin(s)],
    s: [-1.2, 1.2],
    c: [-0.6, 0.6],
    text: "the rotation field x' = −y, y' = x near the point (1, 0)",
    inverse: "(s, c) = (polar angle, r − 1)",
    axes: ["x", "y"],
  },
  equation: {
    label: "x' = x + t",
    F: (s, c) => [s, c * Math.exp(s) - s - 1],
    s: [-2, 1.5],
    c: [-1, 1],
    text: "the direction field of x' = x + t in the (t, x) plane",
    inverse: "(s, c) = (t, (x + t + 1)e^(−t))",
    axes: ["t", "x"],
  },
};

/** Arnold section 7: the rectification theorem. Near a point where a smooth field does not vanish there are coordinates (s, c) in which its phase curves are the parallel lines c = const, traversed at unit speed in s. Left: the curves c = const (phase curves, blue) and s = const (grey) in the original plane; right: the same curves in the rectifying coordinates. */
export function RectifyFlow({ field = "exp" }: Record<string, string>) {
  const [key, setKey] = useState(CHARTS[field] ? field : "exp");
  const C = CHARTS[key];
  const cs = Array.from({ length: 9 }, (_, i) => C.c[0] + ((C.c[1] - C.c[0]) * i) / 8);
  const ss = Array.from({ length: 9 }, (_, i) => C.s[0] + ((C.s[1] - C.s[0]) * i) / 8);
  const curve = (f: (u: number) => [number, number]) => Array.from({ length: 81 }, (_, i) => f(i / 80));
  const phase = cs.map((c) => curve((u) => C.F(C.s[0] + (C.s[1] - C.s[0]) * u, c)));
  const cross = ss.map((s) => curve((u) => C.F(s, C.c[0] + (C.c[1] - C.c[0]) * u)));
  const all = [...phase, ...cross].flat();
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const pad = 0.2;
  const [x0, x1, y0, y1] = [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...ys) - pad, Math.max(...ys) + pad];
  const poly = (list: [number, number][], s: { x: (v: number) => number; y: (v: number) => number }) => list.map(([x, y]) => `${s.x(x).toFixed(1)},${s.y(y).toFixed(1)}`).join(" ");
  return (
    <Viz label="Straightening a flow">
      <Controls>
        <Choice label="field" options={Object.entries(CHARTS).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={280} height={280} label={`Phase curves of ${C.text} and the transversal curves s = const, in the (${C.axes[0]}, ${C.axes[1]}) plane.`}>
          {(s) => (
            <>
              {cross.map((l, i) => (
                <polyline key={`s${i}`} points={poly(l, s)} fill="none" stroke="currentColor" strokeOpacity={0.35} />
              ))}
              {phase.map((l, i) => (
                <polyline key={`c${i}`} points={poly(l, s)} fill="none" stroke="var(--link)" strokeWidth={1.5} />
              ))}
            </>
          )}
        </Plot>
        <Plot xmin={C.s[0] - 0.1} xmax={C.s[1] + 0.1} ymin={C.c[0] - 0.1} ymax={C.c[1] + 0.1} width={280} height={280} label="The same curves in the rectifying coordinates (s, c): parallel straight lines.">
          {(s) => (
            <>
              {ss.map((v, i) => (
                <line key={`s${i}`} x1={s.x(v)} x2={s.x(v)} y1={s.y(C.c[0])} y2={s.y(C.c[1])} stroke="currentColor" strokeOpacity={0.35} />
              ))}
              {cs.map((v, i) => (
                <line key={`c${i}`} x1={s.x(C.s[0])} x2={s.x(C.s[1])} y1={s.y(v)} y2={s.y(v)} stroke="var(--link)" strokeWidth={1.5} />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Left: {C.text}. Blue curves are phase curves, grey curves join points reached at the same time s from a transversal line. Right: in the coordinates {C.inverse}, every phase curve becomes a horizontal line c = const, run through at unit speed in s. Near a point where the field is not zero, nothing more happens than this: all the interest of a flow lies at its equilibria and in its global behaviour.
      </Readout>
    </Viz>
  );
}
