"use client";

import { useState } from "react";
import { abs, by, type C, c, minus, over, Paint, Pair, plus, polar, shade, times } from "./complex";
import { Circ, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

const SERIES = {
  gap: { label: "z + z² + z⁴ + z⁸ + …", f: (z: C) => { let w = z; let s = c(0); for (let k = 0; k < 14 && abs(w) > 1e-6; k++) { s = plus(s, w); w = times(w, w); } return s; } },
  tame: { label: "z + z²/2 + z⁴/4 + z⁸/8 + …", f: (z: C) => { let w = z; let s = c(0); for (let k = 0; k < 14 && abs(w) > 1e-6; k++) { s = plus(s, by(w, 1 / 2 ** k)); w = times(w, w); } return s; } },
  geo: { label: "Σ zⁿ", f: (z: C) => over(z, minus(c(1), z)) },
  div: { label: "Σ d(n) zⁿ", f: (z: C) => { let w = z; let s = c(0); for (let k = 1; k < 260 && abs(w) > 1e-3; k++) { s = plus(s, over(w, minus(c(1), w))); w = times(w, z); } return s; } },
};
type Series = keyof typeof SERIES;

/** The modulus of a power series on circles that approach the unit circle. */
export function NaturalBoundary() {
  const [k, setK] = useState<Series>("gap");
  const [j, setJ] = useState(5);
  const r = 1 - 2 ** -j;
  const { f } = SERIES[k];
  const val = Array.from({ length: 1025 }, (_, i) => abs(f(polar(r, (2 * Math.PI * i) / 1024))));
  const peaks = val.slice(0, 1024).filter((v, i) => v > val[(i + 1023) % 1024] && v >= val[(i + 1) % 1024]).length;
  const top = Math.max(...val);
  return (
    <Viz label="approaching the rim">
      <Controls>
        <Choice label="f" options={(Object.keys(SERIES) as Series[]).map((m) => ({ value: m, label: SERIES[m].label }))} value={k} onChange={setK} />
        <Stepper label="radius" value={j} min={1} max={9} onChange={setJ} format={(v) => fmt(1 - 2 ** -v, 3)} />
      </Controls>
      <Pair names={["the disc", "|f| along the circle, compared with its largest value"]}
        left={
          <Stage xmin={-1.15} xmax={1.15} ymin={-1.15} ymax={1.15} width={320} label="Colour portrait of f in the unit disc" grid={false}>
            {(s) => (
              <>
                <Paint s={s} at={(z) => (abs(z) < 0.996 ? shade(f(z)) : [0, 0, 0, 0])} n={k === "div" ? 90 : 220} opacity={0.75} />
                <Circ c={c(0)} r={1} s={s} width={1.6} />
                <Circ c={c(0)} r={r} s={s} width={2.4} />
              </>
            )}
          </Stage>
        }
        right={
          <Plot xmin={0} xmax={1} ymin={0} ymax={1.05} width={380} height={280} label="Modulus of f along the circle against the angle">
            {(s) => <path d={curve((t) => val[Math.round(t * 1024)] / top, 0, 1, s, 1024)} fill="none" stroke="var(--link)" strokeWidth={1.5} />}
          </Plot>
        }
      />
      <Readout>
        On the circle of radius {fmt(r, 4)} the largest value of |f| is {fmt(top, 2)}, and |f| has {peaks} {peaks === 1 ? "peak" : "peaks"} (angle from 0 to 1 turn). {k === "geo" ? "There is only one peak, at 1. Everywhere else f can be continued." : k === "tame" ? "The values stay bounded, but the curve grows ever more wrinkles. The rim is still a wall." : "Closer to the rim, more and more peaks appear, over all angles. They will be dense: a wall without a gap."}
      </Readout>
    </Viz>
  );
}
