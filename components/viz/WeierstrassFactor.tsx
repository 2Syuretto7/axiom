"use client";

import { useState } from "react";
import { abs, by, type C, c, exp, minus, Paint, Pair, plus, show, times } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

/** The factor E_k is close to 1 near 0, the closer the larger k. */
export function WeierstrassFactor() {
  const [k, setK] = useState(2);
  const [w, setW] = useState<C>(c(0.3, 0.25));
  const E = (z: C) => {
    let e = c(0);
    let p = c(1);
    for (let j = 1; j <= k; j++) { p = times(p, z); e = plus(e, by(p, 1 / j)); }
    return times(minus(c(1), z), exp(e));
  };
  const gap = abs(minus(c(1), E(w)));
  const bound = 2 * Math.E * abs(w) ** (k + 1);
  return (
    <Viz label="a factor with one zero">
      <Controls>
        <Stepper label="k" value={k} min={0} max={8} onChange={setK} />
      </Controls>
      <Pair names={["Eₖ(w) as colours: calm where it is near 1", "Eₖ on the real axis"]}
        left={
          <Stage xmin={-1.6} xmax={1.6} ymin={-1.6} ymax={1.6} width={340} label="Distance of the factor from 1" grid={false} axes>
            {(s) => (
              <>
                <Paint s={s} at={(z) => { const d = abs(minus(c(1), E(z))); const t = Math.min(1, Math.log10(1 + 30 * d) / 1.8); return [250 - 60 * t, 245 - 190 * t, 230 - 170 * t, 235]; }} />
                <Circ c={c(0)} r={0.5} s={s} cls="tone-a" width={2} dash="6 4" />
                <Dot p={c(1)} s={s} name="1" cls="tone-c" />
                <Handle p={w} s={s} name="w" onMove={setW} />
              </>
            )}
          </Stage>
        }
        right={
          <Plot xmin={-1.5} xmax={1.5} ymin={-0.5} ymax={2} width={360} height={300} label="Graph of the factor for real w">
            {(s) => (
              <>
                <line x1={s.x(-1.5)} x2={s.x(1.5)} y1={s.y(1)} y2={s.y(1)} stroke="currentColor" opacity={0.4} strokeDasharray="4 4" />
                <path d={curve((x) => E(c(x)).x, -1.5, 1.5, s, 300)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
              </>
            )}
          </Plot>
        }
      />
      <Readout>
        E{"₀₁₂₃₄₅₆₇₈"[k]}({show(w)}) = {show(E(w), 4)}. Distance from 1: {fmt(gap, 5)}. {abs(w) <= 0.5 ? `Inside the dashed circle the lemma promises at most 2e·|w|${"⁰¹²³⁴⁵⁶⁷⁸⁹"[k + 1]} = ${fmt(bound, 5)}.` : "Outside the dashed circle the lemma says nothing."} With growing k the light region fills almost the whole unit disc, and still the zero at 1 stays.
      </Readout>
    </Viz>
  );
}
