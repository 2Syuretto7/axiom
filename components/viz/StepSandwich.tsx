"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "prod" | "wave" | "jump";
const F: Record<Key, { name: string; f: (x: number, y: number) => number }> = {
  prod: { name: "xy", f: (x, y) => x * y },
  wave: { name: "sin πx · sin πy", f: (x, y) => Math.sin(Math.PI * x) * Math.sin(Math.PI * y) },
  jump: { name: "1 if y < x², else 0", f: (x, y) => (y < x * x ? 1 : 0) },
};

/** Lower and upper step functions on an n × n partition of [0, 1]²: their integrals squeeze the double integral, and the cells where they differ shrink in total area. */
export function StepSandwich() {
  const [key, setKey] = useState<Key>("wave");
  const [n, setN] = useState(6);
  const { f } = F[key];
  const h = 1 / n;
  const S = 6;
  let lower = 0;
  let upper = 0;
  const cells: { i: number; j: number; gap: number }[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      let lo = Infinity;
      let hi = -Infinity;
      for (let a = 0; a <= S; a++)
        for (let b = 0; b <= S; b++) {
          const v = f((i + a / S) * h, (j + b / S) * h);
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
      lower += lo * h * h;
      upper += hi * h * h;
      cells.push({ i, j, gap: hi - lo });
    }
  const maxGap = Math.max(1e-9, ...cells.map((c) => c.gap));
  return (
    <Viz label="Upper and lower double sums">
      <Controls>
        <Choice<Key> label="f" value={key} onChange={setKey} options={(Object.keys(F) as Key[]).map((k) => ({ value: k, label: F[k].name }))} />
        <Stepper label="n" value={n} min={1} max={40} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={0} ymax={1} width={320} height={320} label={`The square [0, 1]² cut into ${n} × ${n} cells, shaded by the difference between the largest and smallest values of f = ${F[key].name} in each cell.`}>
        {(s) => (
          <>
            {cells.map((c, k) => (
              <rect key={k} x={s.x(c.i * h).toFixed(1)} y={s.y((c.j + 1) * h).toFixed(1)} width={(s.x(h) - s.x(0)).toFixed(1)} height={(s.y(0) - s.y(h)).toFixed(1)} fill="var(--error)" opacity={(0.05 + 0.75 * (c.gap / maxGap)).toFixed(2)} stroke="currentColor" strokeOpacity={n <= 16 ? 0.25 : 0} />
            ))}
          </>
        )}
      </Plot>
      <p className="mono-line">
        lower sum {fmt(lower, 5)} · upper sum {fmt(upper, 5)} · gap {fmt(upper - lower, 5)}
      </p>
      <Readout>
        {key === "jump"
          ? `Only the cells crossed by the curve y = x² contribute to the gap: about ${Math.round((upper - lower) * n * n)} of the ${n * n} cells, a number that grows like n, so their total area shrinks like 1/n. A bounded function whose discontinuities lie on such a curve is still integrable; here the integral is 1/3.`
          : `Each cell contributes (max − min) × area to the gap. Since f is continuous on the closed square it is uniformly continuous, so the largest oscillation in a cell tends to 0 as n grows, and the gap with it. That is why continuous functions are integrable. The exact value is ${key === "prod" ? "1/4" : "4/π² ≈ 0.40528"}.`}
      </Readout>
    </Viz>
  );
}
