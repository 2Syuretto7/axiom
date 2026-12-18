"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "xcos" | "x2cos" | "sinc";
const FN: Record<Key, { name: string; g: (x: number) => number; lo: (x: number) => number; hi: (x: number) => number; loName: string; hiName: string; L: number }> = {
  xcos: { name: "x cos(1/x)", g: (x) => x * Math.cos(1 / x), lo: (x) => -Math.abs(x), hi: (x) => Math.abs(x), loName: "−|x|", hiName: "|x|", L: 0 },
  x2cos: { name: "x² cos(1/x)", g: (x) => x * x * Math.cos(1 / x), lo: (x) => -x * x, hi: (x) => x * x, loName: "−x²", hiName: "x²", L: 0 },
  sinc: { name: "sin x / x", g: (x) => Math.sin(x) / x, lo: (x) => Math.cos(x), hi: () => 1, loName: "cos x", hiName: "1", L: 1 },
};
const ZOOM = [2, 1, 0.5, 0.2, 0.1, 0.05, 0.02];

/** A function trapped between two others that pinch together at x = 0; zoom in to watch the trap close. */
export function Squeeze() {
  const [key, setKey] = useState<Key>("xcos");
  const [zi, setZi] = useState(0);
  const F = FN[key];
  const w = ZOOM[zi];
  const hw = key === "sinc" ? Math.max(w * w * 0.6, 0.0002) + 0.02 * w : key === "x2cos" ? w * w * 1.2 : w * 1.2;
  const ymin = F.L - (key === "sinc" ? hw * 1.5 : hw);
  const ymax = F.L + (key === "sinc" ? hw * 0.5 : hw);
  const gap = F.hi(w) - F.lo(w);
  return (
    <Viz label="the squeeze">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setZi(0); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="window ±" value={zi} min={0} max={ZOOM.length - 1} onChange={setZi} format={(i) => String(ZOOM[i])} />
      </Controls>
      <p className="mono-line">
        {F.loName} ≤ <span className="hot">{F.name}</span> ≤ {F.hiName}
      </p>
      <Plot xmin={-w} xmax={w} ymin={ymin} ymax={ymax} width={460} height={340} label={`${F.name} between ${F.loName} and ${F.hiName} for x between ${-w} and ${w}.`}>
        {(s) => (
          <>
            <path d={curve(F.lo, -w, w, s, 400)} fill="none" stroke="var(--success)" strokeWidth={2} />
            <path d={curve(F.hi, -w, w, s, 400)} fill="none" stroke="var(--success)" strokeWidth={2} />
            <path d={curve(F.g, -w, w, s, 4000)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            <circle cx={s.x(0)} cy={s.y(F.L)} r={4} fill="none" stroke="currentColor" strokeWidth={1.5} />
          </>
        )}
      </Plot>
      <Readout>
        {`At the edges of this window, x = ±${w}, the two green bounds are ${fmt(gap, 6)} apart. Both approach ${F.L} as x → 0, and ${F.name} is trapped between them, so it must approach ${F.L} too. The open circle marks the point (0, ${F.L}), where ${F.name} itself is not defined.`}
      </Readout>
    </Viz>
  );
}
