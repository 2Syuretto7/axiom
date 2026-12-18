"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";
import { Plot } from "./plot";

function factor(n: number): [number, number][] {
  const out: [number, number][] = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e++;
    }
    if (e) out.push([p, e]);
  }
  if (m > 1) out.push([m, 1]);
  return out;
}

const sup = (e: number) => (e === 1 ? "" : String(e).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]));

/** Lattice points on the circle x² + y² = n, with the factorisation test and the divisor count R(n) = 4(d₁ − d₃). */
export function TwoSquaresCircle() {
  const [n0, setN] = useState(65);
  const n = Math.min(Math.max(Math.round(n0) || 1, 1), 2000);
  const r = Math.sqrt(n);
  const R = Math.floor(r);
  const pts: [number, number][] = [];
  for (let x = -R; x <= R; x++) {
    const y2 = n - x * x;
    const y = Math.round(Math.sqrt(y2));
    if (y * y === y2) {
      pts.push([x, y]);
      if (y !== 0) pts.push([x, -y]);
    }
  }
  const essential = pts.filter(([x, y]) => x >= y && y >= 0);
  const f = factor(n);
  const bad = f.filter(([p, e]) => p % 4 === 3 && e % 2 === 1);
  let d1 = 0;
  let d3 = 0;
  for (let d = 1; d <= n; d += 2)
    if (n % d === 0) {
      if (d % 4 === 1) d1++;
      else d3++;
    }
  const lim = R + 1;
  const grid: number[] = [];
  for (let v = -lim; v <= lim; v++) grid.push(v);
  return (
    <Viz label="lattice points on a circle">
      <Controls>
        <NumberField label="n" value={n} min={1} max={2000} onChange={setN} />
      </Controls>
      <Plot xmin={-lim} xmax={lim} ymin={-lim} ymax={lim} width={400} height={400} label={`the circle x² + y² = ${n}`}>
        {(sc) => (
          <g>
            {lim <= 24 &&
              grid.map((a) =>
                grid.map((b) => <circle key={`${a},${b}`} cx={sc.x(a)} cy={sc.y(b)} r={1.2} fill="currentColor" opacity={0.25} />),
              )}
            <circle
              cx={sc.x(0)}
              cy={sc.y(0)}
              r={sc.x(r) - sc.x(0)}
              fill="none"
              stroke="var(--link)"
              strokeWidth={1.5}
            />
            {pts.map(([x, y]) => (
              <circle key={`${x},${y}`} cx={sc.x(x)} cy={sc.y(y)} r={4} fill="var(--link)" />
            ))}
          </g>
        )}
      </Plot>
      <p className="mono-line">
        n = {f.map(([p, e]) => `${p}${sup(e)}`).join(" · ") || "1"}
        {essential.length > 0 && <> ; n = {essential.map(([x, y]) => `${x}² + ${y}²`).join(" = ")}</>}
      </p>
      <Readout>
        {bad.length > 0
          ? `${bad.map(([p, e]) => `${p}${sup(e)}`).join(" and ")} ${bad.length > 1 ? "are powers" : "is a power"} of a prime 4k + 3 to an odd exponent, so ${n} is not a sum of two squares: the circle passes through no lattice point. `
          : `Every prime 4k + 3 in ${n} appears to an even power, so ${n} is a sum of two squares. The circle passes through R(${n}) = ${pts.length} lattice points, ${essential.length} of them essentially different (up to signs and order). `}
        {`Odd divisors: ${d1} of the form 4k + 1 and ${d3} of the form 4k + 3, and 4(${d1} − ${d3}) = ${4 * (d1 - d3)}.`}
      </Readout>
    </Viz>
  );
}
