"use client";

import { useState } from "react";
import { add, factorSmall, mul, red, rem, show } from "./gfp";
import { up } from "./groups";
import { r1 } from "./gparts";
import { Choice, Controls, Readout, Viz } from "./parts";

const F: Record<string, { p: number; f: number[] }> = {
  "𝔽₂, x³ + x + 1": { p: 2, f: [1, 1, 0, 1] },
  "𝔽₂, x⁴ + x + 1": { p: 2, f: [1, 1, 0, 0, 1] },
  "𝔽₃, x² + 1": { p: 3, f: [1, 0, 1] },
  "𝔽₅, x² + 2": { p: 5, f: [2, 0, 1] },
  "𝔽₂, x² + 1": { p: 2, f: [1, 0, 1] },
  "𝔽₂, x³ + 1": { p: 2, f: [1, 0, 0, 1] },
  "𝔽₃, x² + 2": { p: 3, f: [2, 0, 1] },
};
const BASE: Record<string, number[]> = { α: [0, 1], "α + 1": [1, 1], "α + 2": [2, 1] };

/** Dummit and Foote 9.5: the powers of an element of F[x]/(f), round a clock when they come home. */
export function QuotientPowers() {
  const [key, setKey] = useState("𝔽₃, x² + 1");
  const [base, setBase] = useState("α");
  const { p, f } = F[key];
  const b = red(BASE[base], p);
  const powers: number[][] = [[1]];
  let loop = -1;
  while (loop < 0) {
    const next = rem(mul(powers[powers.length - 1], b, p), f, p);
    loop = powers.findIndex((x) => x.join() === next.join());
    if (loop < 0) powers.push(next);
  }
  const fs = factorSmall(f, p);
  const field = fs.length === 1 && fs[0].e === 1;
  const size = p ** (f.length - 1);
  const zero = powers.some((x) => x.length === 0);
  const n = powers.length;
  const spot = (i: number) => {
    const t = (2 * Math.PI * i) / n - Math.PI / 2;
    return [r1(180 + 135 * Math.cos(t)), r1(165 + 125 * Math.sin(t))];
  };
  const name = (v: number[]) => show(v, "α");
  // For a reducible f, two non-zero classes whose product is 0.
  const g = fs[0].f;
  let h: number[] = [1];
  fs.forEach((x, i) => {
    for (let k = 0; k < x.e - (i ? 0 : 1); k++) h = mul(h, x.f, p);
  });
  const small = n <= 16;
  return (
    <Viz label="powers in F[x]/(f)">
      <Controls>
        <Choice label="F and f" value={key} onChange={setKey} options={Object.keys(F).map((value) => ({ value, label: value }))} />
        <Choice label="Powers of" value={base} onChange={setBase} options={Object.keys(BASE).filter((k) => p > 2 || k !== "α + 2").map((value) => ({ value, label: value }))} />
      </Controls>
      <svg viewBox="0 0 360 330" width={360} height={330} role="img" aria-label={`The powers of ${base}: ${powers.map(name).join(", ")}`}>
        {powers.map((_, i) => {
          const [x1, y1] = spot(i);
          const [x2, y2] = spot(i === n - 1 ? loop : i + 1);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i === n - 1 ? "var(--link)" : "currentColor"} strokeOpacity={i === n - 1 ? 1 : 0.35} strokeWidth={i === n - 1 ? 2.5 : 1.5} />;
        })}
        {powers.map((v, i) => {
          const [x, y] = spot(i);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={small ? 6 : 4.5} fill={v.length ? (i ? "currentColor" : "var(--link)") : "var(--error)"} />
              {small && (
                <text x={r1(x + (x > 200 ? 9 : x < 160 ? -9 : 0))} y={r1(y + (y < 60 ? -10 : y > 270 ? 20 : 4))} textAnchor={x > 200 ? "start" : x < 160 ? "end" : "middle"} fontSize={11} fill="currentColor">
                  {n > 9 ? `${name(v)}`.replaceAll(" ", "") : name(v)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <Readout>
        K = F[x]/({show(f)}) has {p}{up(f.length - 1)} = {size} elements. {field ? `f is irreducible, so K is a field and its ${size - 1} non-zero elements form a cyclic group. ${base} has order ${n}${n === size - 1 ? ": it reaches every non-zero element, so it generates." : `, which divides ${size - 1}: it is not a generator. Try another.`}` : `f = ${fs.map((x) => `(${show(x.f)})${x.e > 1 ? up(x.e) : ""}`).join("")} is reducible, so K is not a field: (${name(g)})(${name(h)}) = 0 with neither factor 0. ${zero ? `The powers of ${base} run into 0: it is nilpotent.` : loop > 0 ? `The powers of ${base} never come back to 1, so ${base} is not a unit.` : `${base} is a unit of order ${n}, but the ${size - 1} non-zero elements are not all units.`}`} The rule is {base === "α" ? "" : `powers of ${base}, `}reduced by α{up(f.length - 1)} = {name(red(add([], f.slice(0, -1).map((x) => -x), p), p))}.
      </Readout>
    </Viz>
  );
}
