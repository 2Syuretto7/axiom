"use client";

import { useState } from "react";
import { by, c, cos, over, Paint, plus, shade, sin, times } from "./complex";
import { Dot, Poly, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve, Plot } from "./plot";

/** The cotangent as a sum of simple poles, or a big square that adds up a series. */
export function CotSum({ mode }: { mode?: string }) {
  const [n, setN] = useState(3);
  const [a, setA] = useState(1);
  if (mode === "square") {
    let sum = 0;
    for (let k = -n; k <= n; k++) sum += 1 / (k * k + a * a);
    const rest = (-Math.PI / a) / Math.tanh(Math.PI * a);
    return (
      <Viz label="a square that adds up a series">
        <Controls>
          <Stepper label="N" value={n} min={1} max={8} onChange={setN} />
          <Stepper label="a" value={a} min={0.5} max={1.5} step={0.25} onChange={setA} format={(v) => v.toFixed(2)} />
        </Controls>
        <Stage xmin={-9} xmax={9} ymin={-9} ymax={9} width={420} label="The square and the poles inside it">
          {(s) => (
            <>
              <Paint s={s} n={160} opacity={0.35} at={(z) => shade(over(by(cos(by(z, Math.PI)), Math.PI), times(sin(by(z, Math.PI)), plus(times(z, z), c(a * a)))))} />
              <Seg a={c(-9)} b={c(9)} s={s} width={0.8} />
              <Poly pts={[c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)].map((p) => by(p, n + 0.5))} s={s} width={3} cls="tone-a" />
              {Array.from({ length: 19 }, (_, k) => k - 9).map((k) => <circle key={k} cx={s.x(k)} cy={s.y(0)} r={4} fill={Math.abs(k) <= n ? "var(--success)" : "currentColor"} opacity={Math.abs(k) <= n ? 1 : 0.4} />)}
              <Dot p={c(0, a)} s={s} name="ia" cls="tone-c" offset={{ x: 14, y: -8 }} />
              <Dot p={c(0, -a)} s={s} name="−ia" cls="tone-c" offset={{ x: 16, y: 16 }} />
            </>
          )}
        </Stage>
        <Readout>
          Residues of π cot πz/(z² + {(a * a).toFixed(2)}) inside. Green, at the integers: sum {sum.toFixed(4)}. Red, at ±ia: together {rest.toFixed(4).replace("-", "−")}. Total {(sum + rest).toFixed(4).replace("-", "−")}, and it tends to 0 as the square grows. So the whole series is {(-rest).toFixed(4)}.
        </Readout>
      </Viz>
    );
  }
  const S = (x: number) => {
    let t = 1 / x;
    for (let k = 1; k <= n; k++) t += (2 * x) / (x * x - k * k);
    return t;
  };
  return (
    <Viz label="the cotangent built from its poles">
      <Controls>
        <Stepper label="pairs of poles N" value={n} min={0} max={40} onChange={setN} />
      </Controls>
      <Plot xmin={-3.6} xmax={3.6} ymin={-8} ymax={8} height={320} label="π cot πx and its partial sums">
        {(s) => (
          <>
            <path d={curve((x) => Math.PI / Math.tan(Math.PI * x), -3.6, 3.6, s, 1400, 60, 20)} fill="none" stroke="currentColor" strokeWidth={5} opacity={0.2} />
            <path d={curve(S, -3.6, 3.6, s, 1400, 60, 20)} fill="none" stroke="currentColor" strokeWidth={2} className="tone-a" />
          </>
        )}
      </Plot>
      <Readout>
        Grey: π cot πx. Blue: 1/x + Σ 2x/(x² − k²) for k up to {n}. At x = 0.5 the blue sum is {S(0.5).toFixed(4)}, and π cot(π/2) = 0. Each new pair adds the poles at ±{n + 1} and changes the middle only a little.
      </Readout>
    </Viz>
  );
}
