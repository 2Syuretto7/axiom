"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const L = 36;
const Wd = 24;
const V = (x: number) => x * (L - 2 * x) * (Wd - 2 * x);
const best = 10 - Math.sqrt(28);

/** Cut squares from the corners of a 36 by 24 sheet and fold: the volume as a function of the cut. */
export function BoxFold() {
  const [i, setI] = useState(8);
  const x = i / 4;
  const v = V(x);
  const W = 460;
  const k = 7;
  const ox = 20;
  const oy = 16;
  return (
    <Viz label="the largest open box">
      <Controls>
        <Stepper label="cut x" value={i} min={0} max={48} onChange={setI} format={(n) => `${fmt(n / 4, 2)} cm`} />
      </Controls>
      <p className="mono-line">
        base {fmt(L - 2 * x, 2)} × {fmt(Wd - 2 * x, 2)} · height {fmt(x, 2)} · <span className="hot">V = {fmt(v, 1)} cm³</span>
      </p>
      <svg viewBox={`0 0 ${W} ${Wd * k + 2 * oy}`} role="img" aria-label={`A 36 by 24 sheet with ${fmt(x, 2)} centimetre squares cut from each corner.`} style={{ width: "100%", maxWidth: W }}>
        <rect x={ox} y={oy} width={L * k} height={Wd * k} fill="currentColor" opacity={0.08} stroke="currentColor" />
        {[[0, 0], [L - x, 0], [0, Wd - x], [L - x, Wd - x]].map(([a, b], n) => (
          <rect key={n} x={ox + a * k} y={oy + b * k} width={x * k} height={x * k} fill="var(--error)" opacity={0.5} />
        ))}
        <rect x={ox + x * k} y={oy + x * k} width={(L - 2 * x) * k} height={(Wd - 2 * x) * k} fill="var(--link)" opacity={0.25} stroke="var(--link)" strokeDasharray="4 4" />
        <text x={ox + (L * k) / 2} y={oy + (Wd * k) / 2 + 4} fontSize={13} textAnchor="middle" fill="currentColor">base</text>
      </svg>
      <Plot xmin={0} xmax={12} ymin={-100} ymax={2000} width={W} height={220} label={`Graph of the volume V(x) = x(36 − 2x)(24 − 2x) for 0 ≤ x ≤ 12, with the current cut marked.`}>
        {(s) => (
          <>
            <path d={curve(V, 0, 12, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            <line x1={s.x(best)} x2={s.x(best)} y1={s.y(0)} y2={s.y(V(best))} stroke="var(--success)" strokeDasharray="4 4" />
            <circle cx={s.x(x)} cy={s.y(v)} r={5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {`A small cut gives a wide, shallow tray; a large cut a tall, narrow one; both hold little. The best cut, where V′(x) = 0, is x = 10 − √28 ≈ ${fmt(best, 3)} cm, giving V ≈ ${fmt(V(best), 1)} cm³ (dashed line). You have ${fmt((100 * v) / V(best), 1)}% of that.`}
      </Readout>
    </Viz>
  );
}
