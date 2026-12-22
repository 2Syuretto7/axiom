"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { normalDraw, rng } from "./prob";

type Kind = "line" | "bend" | "step";
const G: Record<Kind, (x: number) => number> = {
  line: (x) => 0.8 * x,
  bend: (x) => x * x - 1,
  step: (x) => (x > 0.5 ? 1.5 : -0.5),
};

/** Blitzstein and Hwang, section 9.3: hunt for the best line, then compare it with the conditional mean. */
export function BestPrediction() {
  const [kind, setKind] = useState<Kind>("line");
  const [a, setA] = useState(5);
  const [b, setB] = useState(0);
  const [curveOn, setCurve] = useState(false);
  const u = rng(12);
  const pts = Array.from({ length: 160 }, () => {
    const x = 4 * u() - 2;
    return [x, G[kind](x) + 0.5 * normalDraw(u)];
  });
  const mean = (f: (p: number[]) => number) => pts.reduce((s, p) => s + f(p), 0) / pts.length;
  const mx = mean((p) => p[0]);
  const my = mean((p) => p[1]);
  const sxx = mean((p) => (p[0] - mx) ** 2);
  const sxy = mean((p) => (p[0] - mx) * (p[1] - my));
  const syy = mean((p) => (p[1] - my) ** 2);
  const line = (x: number) => a / 10 + (b / 10) * x;
  const mse = mean((p) => (p[1] - line(p[0])) ** 2);
  return (
    <Viz label="the best prediction">
      <Controls>
        <Choice
          label="data"
          value={kind}
          onChange={setKind}
          options={[
            { value: "line", label: "straight" },
            { value: "bend", label: "curved" },
            { value: "step", label: "a step" },
          ]}
        />
        <Stepper label="height of the line at 0" value={a} min={-20} max={20} onChange={setA} format={(v) => (v / 10).toFixed(1)} />
        <Stepper label="slope" value={b} min={-15} max={15} onChange={setB} format={(v) => (v / 10).toFixed(1)} />
      </Controls>
      <Controls>
        <button type="button" className="viz-button" onClick={() => { setA(Math.round(10 * (my - (sxy / sxx) * mx))); setB(Math.round((10 * sxy) / sxx)); }}>
          best line
        </button>
        <button type="button" className="viz-button" onClick={() => setCurve(!curveOn)}>
          {curveOn ? "hide" : "show"} the conditional mean
        </button>
      </Controls>
      <Chart x={[-2, 2]} y={[-3, 4]} label="Points, a line, and the errors" height={280}>
        {(s) => (
          <>
            {pts.map((p, i) => (
              <g key={i}>
                <line x1={s.x(p[0])} x2={s.x(p[0])} y1={s.y(p[1])} y2={s.y(curveOn ? G[kind](p[0]) : line(p[0]))} stroke="var(--error)" opacity={0.35} />
                <circle cx={s.x(p[0])} cy={s.y(p[1])} r={2.4} fill="var(--link)" />
              </g>
            ))}
            <path d={curve(line, -2, 2, s)} fill="none" stroke="currentColor" strokeWidth={2} />
            {curveOn ? <path d={curve(G[kind], -2, 2, s, 400)} fill="none" stroke="var(--success)" strokeWidth={2.5} /> : null}
          </>
        )}
      </Chart>
      <Readout>
        Mean squared error of your line: {mse.toFixed(3)}. Of the best constant: {syy.toFixed(3)}. Of the best line: {(syy - (sxy * sxy) / sxx).toFixed(3)}. Of the conditional mean E(Y | X): {mean((p) => (p[1] - G[kind](p[0])) ** 2).toFixed(3)}.
      </Readout>
    </Viz>
  );
}
