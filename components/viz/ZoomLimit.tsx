"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sin" | "xsin" | "x2sin";
const FN: Record<Key, { name: string; f: (x: number) => number; amp: (w: number) => number }> = {
  sin: { name: "sin(1/x)", f: (x) => Math.sin(1 / x), amp: () => 1.2 },
  xsin: { name: "x·sin(1/x)", f: (x) => x * Math.sin(1 / x), amp: (w) => 1.2 * w },
  x2sin: { name: "x²·sin(1/x)", f: (x) => x * x * Math.sin(1 / x), amp: (w) => 1.2 * w * w },
};

/** Zoom in on x = 0: sin(1/x) never settles; x·sin(1/x) is squeezed to 0. */
export function ZoomLimit() {
  const [key, setKey] = useState<Key>("sin");
  const [z, setZ] = useState(0);
  const w = 10 ** -z; // half-width of the window
  const F = FN[key];
  const fixedY = key === "sin";
  const h = fixedY ? 1.3 : Math.max(F.amp(w), 1e-12);
  // Largest |f| seen in the window, sampled.
  let worst = 0;
  for (let i = 1; i <= 4000; i++) {
    const x = (i / 4000) * w;
    worst = Math.max(worst, Math.abs(F.f(x)), Math.abs(F.f(-x)));
  }
  return (
    <Viz label="zooming in at 0">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="Zoom" value={z} min={0} max={4} onChange={setZ} format={(v) => `window ±${fmt(10 ** -v, 4)}`} />
      </Controls>
      <Plot xmin={-w} xmax={w} ymin={-h} ymax={h} width={460} height={300} label={`Graph of ${F.name} for x between −${fmt(w, 4)} and ${fmt(w, 4)}.`}>
        {(s) => (
          <>
            {key !== "sin" ? (
              <>
                <path d={curve((x) => (key === "xsin" ? Math.abs(x) : x * x), -w, w, s, 200)} fill="none" stroke="var(--link)" strokeDasharray="4 4" />
                <path d={curve((x) => -(key === "xsin" ? Math.abs(x) : x * x), -w, w, s, 200)} fill="none" stroke="var(--link)" strokeDasharray="4 4" />
              </>
            ) : null}
            <path d={curve(F.f, -w, -w / 3000, s, 3000)} fill="none" stroke="currentColor" strokeWidth={1.2} />
            <path d={curve(F.f, w / 3000, w, s, 3000)} fill="none" stroke="currentColor" strokeWidth={1.2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        largest |f(x)| for 0 &lt; |x| &lt; {fmt(w, 4)}: <span className="hot">{worst < 1e-3 ? worst.toExponential(2) : fmt(worst, 4)}</span>
      </p>
      <Readout>
        {key === "sin"
          ? `However far you zoom, sin(1/x) still swings between −1 and 1 inside the window. No number L has the values within, say, 1/2 of L for all x near 0, so there is no limit.`
          : `The vertical scale shrinks with the window. f is trapped between the dashed curves, so for 0 < |x| < ${fmt(w, 4)} every value is at most ${worst < 1e-3 ? worst.toExponential(2) : fmt(worst, 4)} in size: the limit at 0 is 0.`}
      </Readout>
    </Viz>
  );
}
