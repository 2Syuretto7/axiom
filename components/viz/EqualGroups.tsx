"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** n objects into m groups as equally as possible: group k gets ⌊(n + k − 1)/m⌋. */
export function EqualGroups() {
  const [n, setN] = useState(37);
  const [m, setM] = useState(5);
  const sizes = Array.from({ length: m }, (_, i) => Math.floor((n + i) / m));
  const big = n % m;
  let start = 1;
  const groups = sizes.map((s) => {
    const g = Array.from({ length: s }, (_, j) => start + j);
    start += s;
    return g;
  });
  return (
    <Viz label="sharing n things among m groups">
      <Controls>
        <Stepper label="objects n" value={n} min={0} max={60} onChange={setN} />
        <Stepper label="groups m" value={m} min={1} max={10} onChange={setM} />
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>group k</th>
            <th>⌊(n + k − 1)/m⌋</th>
            <th>items</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td className={sizes[i] > Math.floor(n / m) ? "hot" : undefined}>{sizes[i]}</td>
              <td className="mono-line">{g.length ? `${g[0]}–${g[g.length - 1]}` : "none"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`${n} = ${m}·${Math.floor(n / m)} + ${big}, so ${n} mod ${m} = ${big}. The last ${big} group${big === 1 ? " gets" : "s get"} ⌈n/m⌉ = ${Math.ceil(n / m)} and the other ${m - big} get ⌊n/m⌋ = ${Math.floor(n / m)}. The sizes add to ${sizes.reduce((s, x) => s + x, 0)} = n.`}
      </Readout>
    </Viz>
  );
}
