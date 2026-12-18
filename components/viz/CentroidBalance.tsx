"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sqrt" | "sq" | "between" | "arch" | "half";
type Reg = { name: string; f: (x: number) => number; g: (x: number) => number; a: number; b: number; cx: number; cy: number; exactText: string; win: [number, number, number, number] };
const REG: Record<Key, Reg> = {
  sqrt: { name: "under y = √x on [0, 4]", f: Math.sqrt, g: () => 0, a: 0, b: 4, cx: 12 / 5, cy: 3 / 4, exactText: "(12/5, 3/4)", win: [-0.4, 4.4, -0.4, 2.4] },
  sq: { name: "under y = x² on [0, 2]", f: (x) => x * x, g: () => 0, a: 0, b: 2, cx: 3 / 2, cy: 6 / 5, exactText: "(3/2, 6/5)", win: [-0.3, 2.3, -0.4, 4.4] },
  between: { name: "between y = 1 − x² and y = x − 1", f: (x) => 1 - x * x, g: (x) => x - 1, a: -2, b: 1, cx: -0.5, cy: -0.6, exactText: "(−1/2, −3/5)", win: [-2.4, 1.4, -3.4, 1.4] },
  arch: { name: "under y = 4 − x² (symmetric)", f: (x) => 4 - x * x, g: () => 0, a: -2, b: 2, cx: 0, cy: 8 / 5, exactText: "(0, 8/5)", win: [-2.4, 2.4, -0.4, 4.4] },
  half: { name: "the half-disk under y = √(1 − x²)", f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), g: () => 0, a: -1, b: 1, cx: 0, cy: 4 / (3 * Math.PI), exactText: "(0, 4/(3π))", win: [-1.3, 1.3, -0.3, 1.2] },
};
const NS = [3, 6, 12, 48];

/** A region cut into vertical strips; each strip acts as a point mass at its own centre, and the weighted average is the centroid. */
export function CentroidBalance() {
  const [key, setKey] = useState<Key>("sqrt");
  const [ni, setNi] = useState(1);
  const R = REG[key];
  const n = NS[ni];
  const dx = (R.b - R.a) / n;
  const strips = Array.from({ length: n }, (_, i) => {
    const x = R.a + (i + 0.5) * dx;
    const top = R.f(x);
    const bot = R.g(x);
    return { x, top, bot, area: (top - bot) * dx, my: (top + bot) / 2 };
  });
  const A = strips.reduce((t, s) => t + s.area, 0);
  const sx = strips.reduce((t, s) => t + s.x * s.area, 0) / A;
  const sy = strips.reduce((t, s) => t + s.my * s.area, 0) / A;
  const maxA = Math.max(...strips.map((s) => s.area));
  const [x0, x1, y0, y1] = R.win;
  return (
    <Viz label="centroid of a region">
      <Controls>
        <Choice label="Region" value={key} onChange={setKey} options={(Object.keys(REG) as Key[]).map((v) => ({ value: v, label: REG[v].name }))} />
        <Stepper label="strips" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(i) => String(NS[i])} />
      </Controls>
      <p className="mono-line">
        area ≈ {fmt(A, 4)} · strip estimate (x̄, ȳ) ≈ ({fmt(sx, 4)}, {fmt(sy, 4)}) · <span className="hot">exact {R.exactText} ≈ ({fmt(R.cx, 4)}, {fmt(R.cy, 4)})</span>
      </p>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={460} height={320} label={`The region ${R.name}, cut into ${n} strips, with its centroid.`}>
        {(s) => (
          <>
            {strips.map((t, i) => (
              <g key={i}>
                <rect x={s.x(t.x - dx / 2)} y={s.y(t.top)} width={Math.max(1, s.x(t.x + dx / 2) - s.x(t.x - dx / 2))} height={Math.max(0, s.y(t.bot) - s.y(t.top))} fill="var(--link)" opacity={i % 2 ? 0.18 : 0.28} />
                <circle cx={s.x(t.x)} cy={s.y(t.my)} r={1.5 + 5 * Math.sqrt(t.area / maxA)} fill="var(--link)" />
              </g>
            ))}
            <path d={curve(R.f, R.a, R.b, s, 300)} fill="none" stroke="currentColor" strokeWidth={2} />
            <path d={curve(R.g, R.a, R.b, s, 300)} fill="none" stroke="currentColor" strokeWidth={2} />
            <line x1={s.x(R.cx)} x2={s.x(R.cx)} y1={s.y(y0)} y2={s.y(y1)} stroke="var(--success)" strokeDasharray="5 4" />
            <line x1={s.x(x0)} x2={s.x(x1)} y1={s.y(R.cy)} y2={s.y(R.cy)} stroke="var(--success)" strokeDasharray="5 4" />
            <circle cx={s.x(sx)} cy={s.y(sy)} r={6} fill="none" stroke="var(--error)" strokeWidth={2} />
            <circle cx={s.x(R.cx)} cy={s.y(R.cy)} r={3} fill="var(--success)" />
          </>
        )}
      </Plot>
      <Readout>
        {`Each blue dot is the centre of one strip, drawn larger for a strip of larger area. A strip of width Δx and height f − g balances at its midpoint, height (f + g)/2. The red ring is the area-weighted average of the dots; the green cross marks the exact centroid. Balanced on a pin at the green point, a plate of this shape would not tip.${R.a >= 0 ? ` This region lies to the right of the y-axis, so by Pappus's theorem revolving it about that axis sweeps out volume 2π·x̄·area ≈ ${fmt(2 * Math.PI * R.cx * A, 4)}.` : ""}`}
      </Readout>
    </Viz>
  );
}
