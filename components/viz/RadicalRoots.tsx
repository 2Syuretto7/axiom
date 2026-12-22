"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";
import { Plot } from "./plot";
import { sup } from "./poly";

/** Dummit and Foote 13.4: the roots of xⁿ − 2 and the degree of its splitting field Q(ⁿ√2, ζₙ). */
export function RadicalRoots() {
  const [n, setN] = useState(3);
  const [got, setGot] = useState(1);
  const r = 2 ** (1 / n);
  const phi = Array.from({ length: n }, (_, k) => k + 1).filter((k) => gcd(k, n) === 1).length;
  const half = n % 8 === 0;
  const total = half ? (n * phi) / 2 : n * phi;
  const pts = Array.from({ length: n }, (_, k) => [r * Math.cos((2 * Math.PI * k) / n), r * Math.sin((2 * Math.PI * k) / n)]);
  const inFirst = (k: number) => k === 0 || (n % 2 === 0 && k === n / 2);
  return (
    <Viz label="the roots of xⁿ − 2">
      <Controls>
        <Stepper label="n" value={n} min={2} max={9} onChange={setN} />
        <Stepper label="roots adjoined" value={got} min={0} max={2} onChange={setGot} format={(v) => ["none", "one", "two"][v]} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-1.7} xmax={1.7} ymin={-1.7} ymax={1.7} width={340} height={340} label="the roots in the complex plane">
          {(s) => (
            <>
              <circle cx={s.x(0)} cy={s.y(0)} r={s.x(r) - s.x(0)} fill="none" stroke="currentColor" opacity={0.3} />
              {pts.map(([x, y], k) => (
                <circle key={k} cx={s.x(x)} cy={s.y(y)} r={6} fill={got === 2 || (got === 1 && inFirst(k)) ? "var(--error)" : "none"} stroke="currentColor" strokeWidth={1.5} />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        {got === 0
          ? `The ${n} roots of x${sup(n)} − 2 stand at the corners of a regular polygon. None is rational. Adjoin one.`
          : got === 1
            ? `Q(α) with α the positive real root has degree ${n} and contains only real numbers, so it catches ${n % 2 ? "just one root" : "the two real roots"}${n === 2 ? ", which is both of them: this is already the splitting field." : ". Adjoin the next one."}`
            : n === 2
              ? "Both roots were there after the first step. The splitting field has degree 2."
              : `The quotient of two neighbouring roots is ζ, a primitive ${n}-th root of unity, so all ${n} roots are now present. The splitting field Q(α, ζ) has degree ${total}${half ? `, only half of ${n} × ${phi}, because √2 = ζ₈ + ζ₈⁻¹ lies in both Q(α) and Q(ζ)` : ` = ${n} × ${phi}`}.`}
      </Readout>
    </Viz>
  );
}
