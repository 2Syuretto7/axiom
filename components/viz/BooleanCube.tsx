"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { bitsOf } from "./boolParts";

/** Values of a function of x, y, z at index 4x + 2y + z. */
const PRESETS: Record<string, { label: string; f: (x: number, y: number, z: number) => number }> = {
  ex: { label: "xy + z̄ (Rosen)", f: (x, y, z) => (x & y) | (1 - z) },
  maj: { label: "majority: xy + xz + yz", f: (x, y, z) => (x & y) | (x & z) | (y & z) },
  xor: { label: "x ⊕ y ⊕ z", f: (x, y, z) => x ^ y ^ z },
  dist: { label: "x(y + z)", f: (x, y, z) => x & (y | z) },
  none: { label: "constant 0", f: () => 0 },
};

/** Screen positions of the corners of the cube, indexed by 4x + 2y + z. */
function corner(k: number): [number, number] {
  const [x, y, z] = bitsOf(k, 3);
  return [70 + 130 * x + 55 * y, 190 - 55 * y - 130 * z];
}

/** Rosen 12.1: a Boolean function of three variables, shown on the cube and as a table. Click corners to change it. */
export function BooleanCube() {
  const [vals, setVals] = useState<number[]>(() => Array.from({ length: 8 }, (_, k) => PRESETS.ex.f(...(bitsOf(k, 3) as [number, number, number]))));
  const [preset, setPreset] = useState("ex");
  const load = (key: string) => {
    setPreset(key);
    setVals(Array.from({ length: 8 }, (_, k) => PRESETS[key].f(...(bitsOf(k, 3) as [number, number, number]))));
  };
  const edges: [number, number][] = [];
  for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) if (!(a & bit)) edges.push([a, a | bit]);
  const ones = vals.filter((v) => v === 1).length;
  const code = vals.reduce((s, v, k) => s + v * 2 ** k, 0);
  return (
    <Viz label="A Boolean function on the cube">
      <Controls>
        <Choice label="start from" options={Object.entries(PRESETS).map(([value, p]) => ({ value, label: p.label }))} value={preset} onChange={load} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center", justifyContent: "center" }}>
        <svg viewBox="0 0 280 240" style={{ width: "100%", maxWidth: 300 }} role="img" aria-label="the cube of triples xyz, with corners where the function is 1 filled; click a corner to change its value">
          {edges.map(([a, b]) => {
            const [x1, y1] = corner(a);
            const [x2, y2] = corner(b);
            return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity={0.4} />;
          })}
          {vals.map((v, k) => {
            const [cx, cy] = corner(k);
            return (
              <g key={k} onClick={() => setVals(vals.map((w, j) => (j === k ? 1 - w : w)))} style={{ cursor: "pointer" }}>
                <circle cx={cx} cy={cy} r={17} fill={v ? "var(--link)" : "var(--canvas)"} stroke="currentColor" strokeWidth={1.5} />
                <text x={cx} y={cy + 4} fontSize={11} textAnchor="middle" fill={v ? "var(--canvas)" : "currentColor"}>
                  {bitsOf(k, 3).join("")}
                </text>
              </g>
            );
          })}
        </svg>
        <table className="viz-table viz-table-tight">
          <thead>
            <tr>
              <th>x</th>
              <th>y</th>
              <th>z</th>
              <th>F</th>
            </tr>
          </thead>
          <tbody>
            {[7, 6, 5, 4, 3, 2, 1, 0].map((k) => (
              <tr key={k}>
                {bitsOf(k, 3).map((b, i) => (
                  <td key={i}>{b}</td>
                ))}
                <td className={vals[k] ? "hot" : undefined}>{vals[k]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        F is 1 at {ones} of the 8 corners. Choosing a value at each corner independently gives 2 to the power 8, that is 256, Boolean functions of three variables; this one has code number {code} (the sum of 2 to the power 4x + 2y + z over the corners where F = 1).
      </Readout>
    </Viz>
  );
}
