"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

function farey(n: number): [number, number][] {
  // Next-term rule: after a/b, c/d comes (k c − a)/(k d − b) with k = ⌊(n + b)/d⌋.
  const out: [number, number][] = [[0, 1]];
  let a = 0;
  let b = 1;
  let c = 1;
  let d = n;
  while (c <= n) {
    out.push([c, d]);
    if (c === 1 && d === 1) break;
    const k = Math.floor((n + b) / d);
    const e = k * c - a;
    const f = k * d - b;
    a = c;
    b = d;
    c = e;
    d = f;
  }
  return out;
}

/** The Farey sequence of order n in [0, 1], drawn as Ford circles: circle of radius 1/(2b²) touching the axis at a/b. */
export function FordCircles() {
  const [n, setN] = useState(5);
  const [pick0, setPick] = useState(4);
  const F = farey(n);
  const pick = Math.min(Math.max(pick0, 1), F.length - 1);
  const [a, b] = F[pick - 1];
  const [c, d] = F[pick];
  const det = c * b - a * d;
  return (
    <Viz label="Farey sequence and Ford circles">
      <Controls>
        <Stepper label="order n" value={n} min={1} max={14} onChange={setN} />
        <Stepper label="pair" value={pick} min={1} max={F.length - 1} onChange={setPick} />
      </Controls>
      <Plot xmin={-0.02} xmax={1.02} ymin={0} ymax={0.55} width={520} height={290} label={`Ford circles of the Farey fractions of order ${n}`}>
        {(sc) => (
          <g>
            {F.map(([p, q], i) => {
              const r = 1 / (2 * q * q);
              const hot = i === pick - 1 || i === pick;
              return (
                <circle
                  key={`${p}/${q}`}
                  cx={sc.x(p / q)}
                  cy={sc.y(r)}
                  r={sc.x(r) - sc.x(0)}
                  fill={hot ? "var(--link)" : "none"}
                  fillOpacity={hot ? 0.25 : 0}
                  stroke={hot ? "var(--link)" : "currentColor"}
                  strokeOpacity={hot ? 1 : 0.6}
                />
              );
            })}
          </g>
        )}
      </Plot>
      <p className="mono-line">
        F{n}: {F.map(([p, q]) => `${p}/${q}`).join(", ")}
      </p>
      <Readout>
        {`F${n} has ${F.length} terms from 0/1 to 1/1. The highlighted neighbours ${a}/${b} and ${c}/${d} satisfy ${c}·${b} − ${a}·${d} = ${det}, and ${b} + ${d} = ${b + d} > ${n}, so their mediant ${a + c}/${b + d} first appears in F${b + d}. Their Ford circles touch; circles of fractions that are not neighbours in any Farey sequence never meet.`}
      </Readout>
    </Viz>
  );
}
