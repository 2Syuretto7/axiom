"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";
import { Plot } from "./plot";
import { polyString } from "./poly";

const divide = (f: number[], g: number[]) => {
  // exact division of integer polynomials, g monic, lowest coefficient first
  const r = [...f];
  const q: number[] = Array(f.length - g.length + 1).fill(0);
  for (let i = q.length - 1; i >= 0; i--) {
    q[i] = r[i + g.length - 1];
    g.forEach((c, j) => (r[i + j] -= q[i] * c));
  }
  return q;
};
const PHI: number[][] = [[]];
for (let n = 1; n <= 30; n++) {
  let f: number[] = [-1, ...Array(n - 1).fill(0), 1];
  for (let d = 1; d < n; d++) if (n % d === 0) f = divide(f, PHI[d]);
  PHI.push(f);
}

/** Dummit and Foote 13.6: the n-th roots of unity sorted by their exact order d. The roots of order d are the roots of the cyclotomic polynomial of index d. */
export function CyclotomicRoots() {
  const [n, setN] = useState(12);
  const [i, setI] = useState(5);
  const divisors = Array.from({ length: n }, (_, k) => k + 1).filter((d) => n % d === 0);
  const at = Math.min(i, divisors.length - 1);
  const d = divisors[at];
  const ks = Array.from({ length: n }, (_, k) => k);
  const order = (k: number) => n / gcd(k, n);
  const chosen = ks.filter((k) => order(k) === d);
  return (
    <Viz label="roots of unity by order">
      <Controls>
        <Stepper
          label="n"
          value={n}
          min={2}
          max={30}
          onChange={(v) => {
            setN(v);
            setI(99);
          }}
        />
        <Stepper label="order d" value={at} min={0} max={divisors.length - 1} onChange={setI} format={(v) => String(divisors[v])} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-1.35} xmax={1.35} ymin={-1.35} ymax={1.35} width={340} height={340} label="the roots of unity in the complex plane">
          {(s) => (
            <>
              <circle cx={s.x(0)} cy={s.y(0)} r={s.x(1) - s.x(0)} fill="none" stroke="currentColor" opacity={0.3} />
              {ks.map((k) => {
                const t = (2 * Math.PI * k) / n;
                const on = order(k) === d;
                const pos = (r: number) => [s.x(r * Math.cos(t)).toFixed(2), s.y(r * Math.sin(t)).toFixed(2)];
                const [x, y] = pos(1);
                const [tx, ty] = pos(1.18);
                return (
                  <g key={k}>
                    <circle cx={x} cy={y} r={on ? 7 : 4} fill={on ? "var(--error)" : "currentColor"} opacity={on ? 1 : 0.5} />
                    <text x={tx} y={Number(ty) + 4} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.7}>
                      {order(k)}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </Plot>
      </div>
      <p className="mono-line" style={{ textAlign: "center" }}>
        Φ{String(d).replace(/\d/g, (c) => "₀₁₂₃₄₅₆₇₈₉"[Number(c)])} = {polyString(PHI[d])}
      </p>
      <Readout>
        Every root of unity carries its order. {chosen.length} of the {n} {chosen.length === 1 ? "has" : "have"} order {d}, and φ({d}) = {chosen.length}. Over all divisors: {divisors.map((e) => ks.filter((k) => order(k) === e).length).join(" + ")} = {n}.
      </Readout>
    </Viz>
  );
}
