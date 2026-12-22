"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { rng } from "./prob";

type Kind = "square" | "tri" | "disc" | "sum" | "stick";
const D: Record<Kind, { f: (x: number, y: number) => number; top: number; name: string; note: string }> = {
  square: { f: () => 1, top: 1, name: "uniform on the square", note: "Every slice has the same shape: X and Y are independent." },
  tri: { f: (x, y) => (x + y < 1 ? 2 : 0), top: 2, name: "uniform on a triangle", note: "Each slice is uniform, but on an interval that depends on x: dependent." },
  disc: { f: (x, y) => ((x - 0.5) ** 2 + (y - 0.5) ** 2 < 0.25 ? 4 / Math.PI : 0), top: 4 / Math.PI, name: "uniform on a disc", note: "Each slice is uniform on a chord, and the chord depends on x: dependent." },
  sum: { f: (x, y) => x + y, top: 2, name: "density x + y", note: "The slice tilts less as x grows: dependent, though the support is a square." },
  stick: { f: (x, y) => (y < x && x > 1e-9 ? 1 / x : 0), top: 8, name: "X uniform, then Y uniform on (0, X)", note: "Each slice is uniform on (0, x)." },
};

/** Blitzstein and Hwang, section 7.1.2: a joint density as a cloud of points, its marginal, and the conditional density along a slice. */
export function JointSlices() {
  const [kind, setKind] = useState<Kind>("tri");
  const [k, setK] = useState(8);
  const d = D[kind];
  const x0 = k / 20;
  const N = 400;
  const mx = (x: number) => Array.from({ length: N }, (_, i) => d.f(x, (i + 0.5) / N)).reduce((a, b) => a + b, 0) / N;
  const m0 = mx(x0);
  const cond = (y: number) => (m0 > 0 ? d.f(x0, y) / m0 : 0);
  const u = rng(5);
  const pts: [number, number][] = [];
  if (kind === "stick") {
    for (let i = 0; i < 900; i++) {
      const x = u();
      pts.push([x, x * u()]);
    }
  } else {
    while (pts.length < 900) {
      const x = u();
      const y = u();
      if (u() * d.top < d.f(x, y)) pts.push([x, y]);
    }
  }
  return (
    <Viz label="slicing a joint density">
      <Controls>
        <Choice
          label="density"
          value={kind}
          onChange={setKind}
          options={[
            { value: "tri", label: "triangle" },
            { value: "disc", label: "disc" },
            { value: "square", label: "square" },
            { value: "sum", label: "x + y" },
            { value: "stick", label: "stick broken twice" },
          ]}
        />
        <Stepper label="slice at x" value={k} min={1} max={19} onChange={setK} format={(v) => (v / 20).toFixed(2)} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
        <div style={{ flex: "1 1 260px", maxWidth: 330 }}>
          <Chart x={[0, 1]} y={[0, 1]} width={330} height={310} label="Nine hundred points from the joint density, with the slice marked">
            {(s) => (
              <>
                {pts.map(([x, y], i) => (
                  <circle key={i} cx={s.x(x)} cy={s.y(y)} r={1.6} fill="var(--link)" opacity={0.6} />
                ))}
                <line x1={s.x(x0)} x2={s.x(x0)} y1={s.y(0)} y2={s.y(1)} stroke="var(--error)" strokeWidth={2} />
              </>
            )}
          </Chart>
        </div>
        <div style={{ flex: "1 1 260px", maxWidth: 330 }}>
          <Chart x={[0, 1]} y={[0, 4]} width={330} height={150} label="Marginal density of X">
            {(s) => <path d={curve(mx, 0.002, 0.998, s, 160)} fill="none" stroke="var(--link)" strokeWidth={2} />}
          </Chart>
          <Chart x={[0, 1]} y={[0, 4]} width={330} height={150} label="Conditional density of Y on the slice">
            {(s) => <path d={curve((y) => Math.min(cond(y), 20), 0.001, 0.999, s, 500, 4)} fill="none" stroke="var(--error)" strokeWidth={2} />}
          </Chart>
        </div>
      </div>
      <Readout>
        {d.name[0].toUpperCase() + d.name.slice(1)}. Upper right: the density of X alone, with value {m0.toFixed(3)} at x = {x0.toFixed(2)}. Lower right: the density of Y given that X = {x0.toFixed(2)}, which is the slice divided by {m0.toFixed(3)}. {d.note}
      </Readout>
    </Viz>
  );
}
