"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "slant" | "even" | "sinc" | "root";
const FN: Record<Key, { name: string; f: (x: number) => number; asym: (x: number) => number; asymText: string; asymLeft?: (x: number) => number; asymLeftText?: string; vert?: number[] }> = {
  slant: { name: "(3x² + 4x)/(x + 2)", f: (x) => (3 * x * x + 4 * x) / (x + 2), asym: (x) => 3 * x - 2, asymText: "y = 3x − 2", vert: [-2] },
  even: { name: "x²/(x² − 1)", f: (x) => (x * x) / (x * x - 1), asym: () => 1, asymText: "y = 1", vert: [-1, 1] },
  sinc: { name: "sin x / x", f: (x) => (x === 0 ? 1 : Math.sin(x) / x), asym: () => 0, asymText: "y = 0" },
  root: { name: "(3x − 2)/√(4x² + 5)", f: (x) => (3 * x - 2) / Math.sqrt(4 * x * x + 5), asym: () => 1.5, asymText: "y = 3/2", asymLeft: () => -1.5, asymLeftText: "y = −3/2" },
};

/** Zoom out on a graph and watch it settle onto its asymptote. */
export function EndBehaviour() {
  const [key, setKey] = useState<Key>("slant");
  const [z, setZ] = useState(0);
  const F = FN[key];
  const W = 5 * 2 ** z;
  const isSlant = key === "slant";
  const ySpan = isSlant ? 3.4 * W : key === "sinc" ? 1.3 : 3;
  const gapR = F.f(W) - F.asym(W);
  const gapL = F.f(-W) - (F.asymLeft ?? F.asym)(-W);
  return (
    <Viz label="end behaviour and asymptotes">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setZ(0); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `f(x) = ${FN[k].name}` }))} />
      </Controls>
      <Controls>
        <Stepper label="window" value={z} min={0} max={8} onChange={setZ} format={(n) => `±${5 * 2 ** n}`} />
      </Controls>
      <p className="mono-line">
        asymptote {F.asymText}{F.asymLeftText ? ` (right), ${F.asymLeftText} (left)` : ""} · gap at x = {W}: {fmt(gapR, 6)} · <span className="hot">gap at x = −{W}: {fmt(gapL, 6)}</span>
      </p>
      <Plot xmin={-W} xmax={W} ymin={-ySpan} ymax={ySpan} width={440} height={300} label={`Graph of f(x) = ${F.name} on [−${W}, ${W}] with its asymptotes.`}>
        {(s) => (
          <>
            <path d={curve(F.asym, F.asymLeft ? 0 : -W, W, s)} fill="none" stroke="var(--link)" strokeWidth={1.4} strokeDasharray="6 5" />
            {F.asymLeft ? <path d={curve(F.asymLeft, -W, 0, s)} fill="none" stroke="var(--link)" strokeWidth={1.4} strokeDasharray="6 5" /> : null}
            {(F.vert ?? []).map((v) => (
              <line key={v} x1={s.x(v)} x2={s.x(v)} y1={s.y(-ySpan)} y2={s.y(ySpan)} stroke="var(--error)" strokeWidth={1.2} strokeDasharray="3 4" />
            ))}
            <path d={curve(F.f, -W, W, s, 1200, ySpan * 4, ySpan)} fill="none" stroke="currentColor" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <Readout>
        {`As the window widens, the vertical gap between the graph and the dashed asymptote shrinks towards 0. ${key === "sinc" ? "This graph crosses its asymptote again and again; an asymptote describes the long run, not a barrier." : key === "slant" ? "The remainder 4/(x + 2) is the gap: positive on the right, negative on the left." : key === "root" ? "Because √(x²) = |x|, the two ends approach different lines." : "Near x = ±1 the graph shoots off along the vertical asymptotes (red)."}`}
      </Readout>
    </Viz>
  );
}
