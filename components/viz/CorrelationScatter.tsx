"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { normalDraw, rng } from "./prob";

type Kind = "normal" | "parabola" | "circle" | "steps" | "outlier";

/** Blitzstein and Hwang, section 7.3 and exercise 7.57: correlation as an average of signed areas, and what it cannot see. */
export function CorrelationScatter() {
  const [kind, setKind] = useState<Kind>("normal");
  const [r10, setR] = useState(6);
  const [seed, setSeed] = useState(1);
  const rho = r10 / 10;
  const u = rng(seed * 31 + 3);
  const n = 160;
  const pts = Array.from({ length: n }, (_, i): [number, number] => {
    const a = normalDraw(u);
    const b = normalDraw(u);
    if (kind === "normal") return [a, rho * a + Math.sqrt(1 - rho * rho) * b];
    if (kind === "parabola") return [a, a * a - 1 + 0.15 * b];
    if (kind === "circle") {
      const t = 2 * Math.PI * u();
      return [1.6 * Math.cos(t) + 0.08 * a, 1.6 * Math.sin(t) + 0.08 * b];
    }
    if (kind === "steps") return [a, 1.4 * Math.tanh(3 * a) + 0.1 * b];
    return i === 0 ? [2.9, 2.9] : [0.35 * a - 1, 0.35 * b - 1];
  });
  const mean = (f: (p: [number, number]) => number) => pts.reduce((s, p) => s + f(p), 0) / n;
  const mx = mean((p) => p[0]);
  const my = mean((p) => p[1]);
  const cov = mean((p) => (p[0] - mx) * (p[1] - my));
  const r = cov / Math.sqrt(mean((p) => (p[0] - mx) ** 2) * mean((p) => (p[1] - my) ** 2));
  const plus = pts.filter((p) => (p[0] - mx) * (p[1] - my) > 0).length;
  return (
    <Viz label="correlation">
      <Controls>
        <Choice
          label="pattern"
          value={kind}
          onChange={setKind}
          options={[
            { value: "normal", label: "normal cloud" },
            { value: "parabola", label: "parabola" },
            { value: "circle", label: "circle" },
            { value: "steps", label: "switch" },
            { value: "outlier", label: "one far point" },
          ]}
        />
        {kind === "normal" ? <Stepper label="true correlation" value={r10} min={-10} max={10} onChange={setR} format={(v) => (v / 10).toFixed(1)} /> : null}
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new sample
        </button>
      </Controls>
      <Chart x={[-3.2, 3.2]} y={[-3.2, 3.2]} width={400} height={360} label="Scatter of 160 points, coloured by the sign of the product of deviations">
        {(s) => (
          <>
            <line x1={s.x(mx)} x2={s.x(mx)} y1={s.y(-3.2)} y2={s.y(3.2)} stroke="currentColor" opacity={0.5} strokeDasharray="4 3" />
            <line x1={s.x(-3.2)} x2={s.x(3.2)} y1={s.y(my)} y2={s.y(my)} stroke="currentColor" opacity={0.5} strokeDasharray="4 3" />
            {pts
              .filter((p) => Math.abs(p[0]) < 3.2 && Math.abs(p[1]) < 3.2)
              .map((p, i) => (
                <circle key={i} cx={s.x(p[0])} cy={s.y(p[1])} r={3} fill={(p[0] - mx) * (p[1] - my) > 0 ? "var(--success)" : "var(--error)"} opacity={0.7} />
              ))}
          </>
        )}
      </Chart>
      <Readout>
        Sample correlation {r.toFixed(2).replace("-0.00", "0.00")}. The dashed lines are the means. {plus} green points add to the covariance and {n - plus} red ones take away.{" "}
        {kind === "parabola" || kind === "circle" ? "Y depends strongly on X, and the correlation hardly notices." : kind === "outlier" ? "Without the point in the corner the correlation would be about 0." : kind === "steps" ? "Y is nearly a function of X, but not a straight line, so the correlation stays below 1." : ""}
      </Readout>
    </Viz>
  );
}
