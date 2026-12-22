"use client";

import { useState } from "react";
import { gcd, up } from "./groups";
import { evalPoly, polyString } from "./poly";
import { r1 } from "./gparts";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The cyclotomic polynomials, by dividing xⁿ − 1 by the earlier ones. */
const PHI: number[][] = [[]];
for (let n = 1; n <= 12; n++) {
  let f = [-1, ...Array(n - 1).fill(0), 1];
  for (let d = 1; d < n; d++) {
    if (n % d) continue;
    const [g, q, r] = [PHI[d], [] as number[], [...f]];
    for (let k = f.length - g.length; k >= 0; k--) {
      q[k] = r[k + g.length - 1];
      g.forEach((c, i) => (r[k + i] -= q[k] * c));
    }
    f = q;
  }
  PHI.push(f);
}

/** Herstein 7.2: Φₙ(q) divides q − 1, but every primitive root is further from q than 1 is. */
export function WedderburnCircle() {
  const [q, setQ] = useState(3);
  const [n, setN] = useState(4);
  const value = evalPoly(PHI[n], q);
  const s = 230 / (q + 1.15);
  const [cx, cy] = [r1(20 + s), 130];
  const roots = Array.from({ length: n }, (_, k) => k + 1).filter((k) => gcd(k, n) === 1).map((k) => (2 * Math.PI * k) / n);
  const ds = Array.from({ length: n - 1 }, (_, i) => i + 1).filter((d) => n % d === 0);
  return (
    <Viz label="why n must be 1">
      <Controls>
        <Stepper label="q" value={q} min={2} max={9} onChange={setQ} />
        <Stepper label="n" value={n} min={1} max={12} onChange={setN} />
      </Controls>
      <svg viewBox="0 0 290 260" width={290} height={260} role="img" aria-label={`The primitive roots of order ${n} on the unit circle, and the point ${q}`}>
        <line x1={0} x2={290} y1={cy} y2={cy} stroke="currentColor" strokeOpacity={0.3} />
        <circle cx={cx} cy={cy} r={r1(s)} fill="none" stroke="currentColor" strokeOpacity={0.6} />
        {roots.map((t, i) => (
          <g key={i}>
            <line x1={r1(cx + s * q)} y1={cy} x2={r1(cx + s * Math.cos(t))} y2={r1(cy - s * Math.sin(t))} stroke="var(--link)" strokeWidth={1.8} />
            <circle cx={r1(cx + s * Math.cos(t))} cy={r1(cy - s * Math.sin(t))} r={5} fill="var(--link)" />
          </g>
        ))}
        {n > 1 && <line x1={r1(cx + s)} x2={r1(cx + s * q)} y1={cy} y2={cy} stroke="var(--error)" strokeWidth={4} />}
        <circle cx={r1(cx + s * q)} cy={cy} r={6} fill="currentColor" />
        <text x={r1(cx + s * q)} y={cy + 24} textAnchor="middle" fontSize={14} fill="currentColor">
          {q}
        </text>
        <text x={r1(cx + s + 6)} y={cy + 24} textAnchor="middle" fontSize={14} fill="currentColor">
          1
        </text>
      </svg>
      <Readout>
        The centre has {q} elements, and the ring has dimension {n} over it.{" "}
        Φ<sub>{n}</sub>(x) = {polyString(PHI[n])}, so Φ<sub>{n}</sub>({q}) = {value}, the product of the {roots.length === 1 ? "one distance" : `${roots.length} distances`} drawn from {q}. {n === 1 ? "With n = 1 the division ring is its own centre, and there is no contradiction: it is a field." : `The class equation of a division ring with ${q}${up(n)} elements would be ${q ** n - 1} = ${q - 1} + terms (${q}${up(n)} − 1)/(${q}ᵈ − 1) with d in {${ds.join(", ")}}, each term being one of ${ds.map((d) => (q ** n - 1) / (q ** d - 1)).join(", ")}. All of them are multiples of ${value}, so ${value} would divide ${q - 1}. But each blue line is longer than the red one, of length ${q - 1}, so ${value} > ${q - 1}. No such ring exists.`}
      </Readout>
    </Viz>
  );
}
