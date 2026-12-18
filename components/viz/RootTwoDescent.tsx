"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Spivak's Problem 2-16: m/n ↦ (m + 2n)/(m + n) jumps across √2 and closes in, but never lands. */
export function RootTwoDescent() {
  const [steps, setSteps] = useState(3);
  const list: { m: number; n: number }[] = [{ m: 1, n: 1 }];
  for (let i = 0; i < steps; i++) {
    const { m, n } = list[list.length - 1];
    list.push({ m: m + 2 * n, n: m + n });
  }
  const last = list[list.length - 1];
  const r = Math.SQRT2;
  return (
    <Viz label="rational approximations to √2">
      <Controls>
        <Stepper label="Steps" value={steps} min={0} max={12} onChange={setSteps} />
      </Controls>
      <div className="viz-table" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>m/n</th>
              <th>m² − 2n²</th>
              <th>(m/n)² − 2</th>
              <th>side of √2</th>
            </tr>
          </thead>
          <tbody>
            {list.map(({ m, n }, i) => {
              const d = m * m - 2 * n * n;
              return (
                <tr key={i}>
                  <td className={i === list.length - 1 ? "hot" : undefined}>
                    {m}/{n}
                  </td>
                  <td>{d < 0 ? `−${-d}` : d}</td>
                  <td>{(m * m) / (n * n) - 2 < 0 ? "−" : "+"}{Math.abs((m * m) / (n * n) - 2).toExponential(2)}</td>
                  <td>{d < 0 ? "below" : "above"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Readout>
        {`After ${steps} step${steps === 1 ? "" : "s"}, ${last.m}/${last.n} = ${fmt(last.m / last.n, 10)}, within ${(Math.abs(last.m / last.n - r)).toExponential(2)} of √2. The column m² − 2n² is always +1 or −1, never 0: no fraction squares to exactly 2, which is the theorem of this lesson seen from another side.`}
      </Readout>
    </Viz>
  );
}
