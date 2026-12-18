"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

/** A table of ax + by for small x and y: every entry is a multiple of gcd(a, b), and the smallest positive entry is the gcd itself. */
function bezout(a: number, b: number): [number, number] {
  // Extended Euclid: returns x, y with ax + by = gcd(a, b).
  let [r0, r1, x0, x1, y0, y1] = [a, b, 1, 0, 0, 1];
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    [r0, r1] = [r1, r0 - q * r1];
    [x0, x1] = [x1, x0 - q * x1];
    [y0, y1] = [y1, y0 - q * y1];
  }
  return [x0, y0];
}

export function LinearCombinations() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(15);
  const R = 4;
  const d = gcd(a, b);
  let best = Infinity;
  for (let x = -R; x <= R; x++)
    for (let y = -R; y <= R; y++) {
      const v = a * x + b * y;
      if (v > 0 && v < best) best = v;
    }
  const [bx, by] = bezout(a, b);
  const s = (n: number) => (n < 0 ? `−${-n}` : String(n));
  const xs = Array.from({ length: 2 * R + 1 }, (_, i) => i - R);
  return (
    <Viz label="the values of ax + by">
      <Controls>
        <Stepper label="a" value={a} min={1} max={30} onChange={setA} />
        <Stepper label="b" value={b} min={1} max={30} onChange={setB} />
      </Controls>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>y \ x</th>
              {xs.map((x) => (
                <th key={x}>{s(x)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {xs.map((y) => (
              <tr key={y}>
                <th>{s(y)}</th>
                {xs.map((x) => {
                  const v = a * x + b * y;
                  return (
                    <td key={x} className={v === best ? "hot" : undefined} style={v <= 0 ? { opacity: 0.4 } : undefined}>
                      {s(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mono-line">
        gcd({a}, {b}) = {d} = {a}·({s(bx)}) + {b}·({s(by)})
      </p>
      <Readout>
        {`Every entry is a multiple of ${d}, since ${d} divides both ${a} and ${b}. The smallest positive entry, highlighted, is ${best}${best === d ? `, which is exactly gcd(${a}, ${b}): Bézout's theorem.` : `; the table is too small to reach the gcd, but the line below the table shows a combination that does.`} ${d === 1 ? `Because the gcd is 1, every integer appears as some ${a}x + ${b}y.` : `No entry is ever ${d === 2 ? "odd" : `a non-multiple of ${d}`}.`}`}
      </Readout>
    </Viz>
  );
}
