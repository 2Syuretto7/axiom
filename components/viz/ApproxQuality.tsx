"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz, gcd } from "./parts";
import { Plot } from "./plot";

type Key = "phi" | "sqrt2" | "pi" | "e";

const VALUES: Record<Key, { x: number; cf: number[]; name: string }> = {
  phi: { x: (1 + Math.sqrt(5)) / 2, cf: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], name: "the golden ratio" },
  sqrt2: { x: Math.SQRT2, cf: [1, 2, 2, 2, 2, 2, 2, 2, 2, 2], name: "√2" },
  pi: { x: Math.PI, cf: [3, 7, 15, 1, 292, 1, 1], name: "π" },
  e: { x: Math.E, cf: [2, 1, 2, 1, 1, 4, 1, 1, 6, 1, 1, 8], name: "e" },
};

/** For each denominator q ≤ Q, the best numerator p and the scaled error q²|x − p/q|, with the thresholds 1/2 and 1/√5. */
export function ApproxQuality() {
  const [key, setKey] = useState<Key>("phi");
  const { x, cf, name } = VALUES[key];
  const Q = 120;
  const P = [0, 1];
  const Qs = [1, 0];
  for (const a of cf) {
    P.push(a * P[P.length - 1] + P[P.length - 2]);
    Qs.push(a * Qs[Qs.length - 1] + Qs[Qs.length - 2]);
  }
  const convQ = new Set(Qs.slice(2).filter((q) => q <= Q));
  const pts: { q: number; p: number; v: number; conv: boolean }[] = [];
  for (let q = 1; q <= Q; q++) {
    const p = Math.round(q * x);
    if (gcd(p, q) !== 1) continue;
    const v = q * q * Math.abs(x - p / q);
    pts.push({ q, p, v, conv: convQ.has(q) && P[Qs.indexOf(q)] === p });
  }
  const under1 = pts.filter((t) => t.v < 1);
  const hurwitz = pts.filter((t) => t.v < 1 / Math.sqrt(5));
  const half = pts.filter((t) => t.v < 0.5);
  const top = 1.05;
  return (
    <Viz label="how well fractions approximate x">
      <Controls>
        <Choice
          label="x"
          value={key}
          options={[
            { value: "phi", label: "golden ratio" },
            { value: "sqrt2", label: "√2" },
            { value: "pi", label: "π" },
            { value: "e", label: "e" },
          ]}
          onChange={setKey}
        />
      </Controls>
      <Plot xmin={0} xmax={Q} ymin={0} ymax={top} width={520} height={300} label="scaled error q² times the distance from x">
        {(sc) => (
          <g>
            <line x1={sc.x(0)} x2={sc.x(Q)} y1={sc.y(0.5)} y2={sc.y(0.5)} stroke="currentColor" strokeDasharray="5 4" opacity={0.6} />
            <line
              x1={sc.x(0)}
              x2={sc.x(Q)}
              y1={sc.y(1 / Math.sqrt(5))}
              y2={sc.y(1 / Math.sqrt(5))}
              stroke="var(--link)"
              strokeDasharray="2 3"
            />
            {pts
              .filter((t) => t.v <= top)
              .map((t) => (
                <circle
                  key={t.q}
                  cx={sc.x(t.q)}
                  cy={sc.y(t.v)}
                  r={t.conv ? 4.5 : 2.2}
                  fill={t.conv ? "var(--link)" : "currentColor"}
                  opacity={t.conv ? 1 : 0.45}
                />
              ))}
          </g>
        )}
      </Plot>
      <p className="mono-line">
        q²|x − p/q| &lt; 1/√5 for: {hurwitz.map((t) => `${t.p}/${t.q} (${t.v.toFixed(3)})`).join(", ") || "none"}
      </p>
      <Readout>
        {`Each dot is the nearest fraction p/q in lowest terms to ${name} with denominator q ≤ ${Q}; its height is q²|x − p/q|. The large dots are the convergents. ${under1.length} fractions lie below height 1 and ${half.length} below the dashed line at 1/2; every fraction below 1/2 is a convergent (Legendre). Below the dotted line at 1/√5 ≈ 0.447 there are ${hurwitz.length}. ${
          key === "phi"
            ? "For the golden ratio the convergents settle down towards 1/√5 from alternate sides, which is why √5 cannot be improved in Hurwitz's theorem."
            : "Hurwitz's theorem promises infinitely many below 1/√5."
        }`}
      </Readout>
    </Viz>
  );
}
