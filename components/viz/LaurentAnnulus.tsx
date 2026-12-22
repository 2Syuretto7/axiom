"use client";

import { useState } from "react";
import { abs, by, type C, c, inv, ipow, minus, plus, show, times } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Laurent series of 1/((z − 1)(2 − z)) in its three rings. */
export function LaurentAnnulus() {
  const [z, setZ] = useState<C>(c(0.9, 1.1));
  const [n, setN] = useState(8);
  const r = abs(z);
  const f = (w: C) => inv(times(minus(w, c(1)), minus(c(2), w)));
  const ring = r < 1 ? 0 : r < 2 ? 1 : 2;
  let s0 = c(0);
  for (let j = 0; j <= n; j++) {
    // 1/(z−1) + 1/(2−z)
    s0 = plus(s0, ring === 0 ? by(ipow(z, j), -1) : ipow(z, -j - 1));
    s0 = plus(s0, ring === 2 ? by(ipow(z, -j - 1), -(2 ** j)) : by(ipow(z, j), 2 ** (-j - 1)));
  }
  const v = f(z);
  const edge = Math.abs(r - 1) < 0.001 || Math.abs(r - 2) < 0.001;
  return (
    <Viz label="one function, three Laurent series">
      <Controls>
        <Stepper label="terms each way" value={n} min={0} max={40} onChange={setN} />
      </Controls>
      <Stage xmin={-3.4} xmax={3.4} ymin={-2.8} ymax={2.8} label="The three regions of convergence" axes>
        {(s) => (
          <>
            {ring === 2 ? <path d={`M0 0H480V${s.y(-2.8)}H0Z M${s.x(2)} ${s.y(0)}A${2 * s.k} ${2 * s.k} 0 1 0 ${s.x(-2)} ${s.y(0)}A${2 * s.k} ${2 * s.k} 0 1 0 ${s.x(2)} ${s.y(0)}Z`} fillRule="evenodd" fill="var(--link)" opacity={0.18} /> : null}
            {ring === 1 ? <circle cx={s.x(0)} cy={s.y(0)} r={1.5 * s.k} fill="none" stroke="var(--link)" strokeWidth={s.k} opacity={0.18} /> : null}
            {ring === 0 ? <circle cx={s.x(0)} cy={s.y(0)} r={s.k} fill="var(--link)" opacity={0.18} /> : null}
            <Circ c={c(0)} r={1} s={s} />
            <Circ c={c(0)} r={2} s={s} />
            <Dot p={c(1)} s={s} name="1" cls="tone-c" offset={{ x: -10, y: 18 }} />
            <Dot p={c(2)} s={s} name="2" cls="tone-c" offset={{ x: 12, y: 18 }} />
            <Handle p={z} s={s} name="z" onMove={setZ} />
          </>
        )}
      </Stage>
      <Readout>
        {["|z| < 1: only powers zⁿ, the Taylor series Σ (2⁻ⁿ⁻¹ − 1) zⁿ.", "1 < |z| < 2: powers of both kinds. Σ z⁻ⁿ⁻¹ comes from the pole 1 inside, Σ zⁿ/2ⁿ⁺¹ from the pole 2 outside.", "|z| > 2: only negative powers, Σ (1 − 2ⁿ) z⁻ⁿ⁻¹."][ring]}{" "}
        {edge ? "On the circle itself the series does not converge." : `Value ${show(v, 4)}, sum so far ${show(s0, 4)}, error ${abs(minus(v, s0)).toFixed(6)}.`}
      </Readout>
    </Viz>
  );
}
