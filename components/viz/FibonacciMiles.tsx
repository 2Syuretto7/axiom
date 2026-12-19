"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const F: number[] = [0, 1];
while (F.length < 30) F.push(F[F.length - 1] + F[F.length - 2]);

/** Indices k ≥ 2 of the greedy (Zeckendorf) representation of n, largest first. */
function zeckendorf(n: number): number[] {
  const ks: number[] = [];
  let r = n;
  let k = F.length - 1;
  while (r > 0) {
    while (F[k] > r) k--;
    ks.push(k);
    r -= F[k];
    k -= 2;
  }
  return ks;
}

type Dir = "down" | "up";
const KM_PER_MILE = 1.609344;

/** Concrete Mathematics 6.6: the Fibonacci number system, and converting kilometres and miles by shifting it. */
export function FibonacciMiles() {
  const [n, setN] = useState(30);
  const [dir, setDir] = useState<Dir>("down");
  const ks = zeckendorf(n);
  const top = ks[0];
  let bits = "";
  for (let k = top; k >= 2; k--) bits += ks.includes(k) ? "1" : "0";
  const shifted = ks.map((k) => (dir === "down" ? k - 1 : k + 1));
  const estimate = shifted.reduce((s, k) => s + F[k], 0);
  const exact = dir === "down" ? n / KM_PER_MILE : n * KM_PER_MILE;
  return (
    <Viz label="Kilometres and miles by Fibonacci">
      <Controls>
        <Choice
          label="convert"
          options={[
            { value: "down", label: "km to miles (shift down)" },
            { value: "up", label: "miles to km (shift up)" },
          ]}
          value={dir}
          onChange={setDir}
        />
      </Controls>
      <Controls>
        <Stepper label="n" value={n} min={1} max={500} onChange={setN} />
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <tbody>
          <tr>
            <th>k</th>
            {Array.from({ length: top - 1 }, (_, i) => top - i).map((k) => (
              <td key={k}>{k}</td>
            ))}
          </tr>
          <tr>
            <th>F_k</th>
            {Array.from({ length: top - 1 }, (_, i) => top - i).map((k) => (
              <td key={k} className={ks.includes(k) ? "viz-cell on" : ""}>
                {F[k]}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        {`${n} = ${ks.map((k) => `F_${k}`).join(" + ")} = ${ks.map((k) => F[k]).join(" + ")} = (${bits})_F, with no two adjacent 1s. Shifting each index ${dir === "down" ? "down" : "up"} one place multiplies roughly by ${
          dir === "down" ? "1/φ" : "φ"
        }: ${shifted.map((k) => F[k]).join(" + ")} = ${estimate} ${dir === "down" ? "miles" : "km"}. The exact value is ${exact.toFixed(2)} ${dir === "down" ? "miles" : "km"}, so the estimate is off by ${Math.abs(estimate - exact).toFixed(2)}.`}
      </Readout>
    </Viz>
  );
}
