"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type P = "quarter" | "threequarter" | "third" | "half" | "tenth" | "nineteen";
const POINTS: Record<P, { name: string; num: number; den: number }> = {
  quarter: { name: "1/4", num: 1, den: 4 },
  threequarter: { name: "3/4", num: 3, den: 4 },
  third: { name: "1/3", num: 1, den: 3 },
  half: { name: "1/2", num: 1, den: 2 },
  tenth: { name: "1/10", num: 1, den: 10 },
  nineteen: { name: "19/27", num: 19, den: 27 },
};

/** Base-3 digits of num/den in [0, 1), exactly, by long division. */
function ternary(num: number, den: number, n: number): number[] {
  const d: number[] = [];
  let r = num;
  for (let k = 0; k < n; k++) {
    r *= 3;
    d.push(Math.floor(r / den));
    r %= den;
  }
  return d;
}

/** The intervals of Cₙ, the n-th stage of the Cantor construction. */
function stage(n: number): [number, number][] {
  let iv: [number, number][] = [[0, 1]];
  for (let k = 0; k < n; k++) {
    const next: [number, number][] = [];
    for (const [a, b] of iv) {
      const t = (b - a) / 3;
      next.push([a, a + t], [b - t, b]);
    }
    iv = next;
  }
  return iv;
}

/** Abbott 3.1: the Cantor set as the intersection of the stages Cₙ, and its points read off from base-3 expansions. */
export function CantorSet() {
  const [n, setN] = useState(3);
  const [p, setP] = useState<P>("quarter");
  const P0 = POINTS[p];
  const x = P0.num / P0.den;
  const W = 520;
  const X = (v: number) => 20 + v * (W - 40);
  const rows = Array.from({ length: n + 1 }, (_, k) => stage(k));
  const digits = ternary(P0.num, P0.den, Math.max(n, 12));
  const inStage = rows.map((iv) => iv.some(([a, b]) => x >= a - 1e-12 && x <= b + 1e-12));
  const firstOne = digits.slice(0, n).indexOf(1);
  return (
    <Viz label="the Cantor set">
      <Controls>
        <Stepper label="stage n" value={n} min={0} max={7} onChange={setN} />
        <Choice label="Point" value={p} onChange={setP} options={(Object.keys(POINTS) as P[]).map((k) => ({ value: k, label: POINTS[k].name }))} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${24 * (n + 1) + 20}`} role="img" aria-label={`The stages C0 to C${n} of the Cantor set, with the point ${P0.name} marked.`} style={{ width: "100%", maxWidth: W }}>
        {rows.map((iv, k) => (
          <g key={k}>
            <text x={4} y={24 * k + 20} fontSize={10} fill="currentColor" opacity={0.6}>
              {k}
            </text>
            {iv.map(([a, b], i) => (
              <rect key={i} x={X(a)} y={24 * k + 10} width={Math.max(0.6, X(b) - X(a))} height={12} fill={inStage[k] ? "var(--link)" : "var(--error)"} opacity={0.75} />
            ))}
          </g>
        ))}
        <line x1={X(x)} x2={X(x)} y1={4} y2={24 * (n + 1) + 14} stroke="currentColor" strokeDasharray="3 3" />
      </svg>
      <p className="mono-line">
        {P0.name} = 0.{digits.join("")}… in base 3 ·{" "}
        <span className="hot">{inStage[n] ? `in C${n}` : `removed by stage ${inStage.indexOf(false)}`}</span>
      </p>
      <Readout>
        {`C${n} consists of ${2 ** n} closed intervals of length 1/${3 ** n}, total length (2/3)^${n} ≈ ${fmt((2 / 3) ** n, 4)}, which tends to 0. A point survives stage k exactly when it has a base-3 expansion whose first k digits avoid 1. ${
          inStage[n] && firstOne >= 0
            ? `The expansion shown has a 1 at digit ${firstOne + 1}, but this point also has an expansion that replaces the final 1000… by 0222…, which avoids 1. So it survives: it is an endpoint of an interval of a stage.`
            : firstOne >= 0
              ? `Here digit ${firstOne + 1} is a 1, and no other expansion avoids it, so the point lies in an open middle third removed at stage ${firstOne + 1}.`
              : `None of the first ${n} digits is 1. ${p === "quarter" || p === "threequarter" ? "The expansion repeats without ever using a 1, so this point is in C, though it is not an endpoint of any stage." : ""}`
        }`}
      </Readout>
    </Viz>
  );
}
