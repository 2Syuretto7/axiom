"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { mod } from "./gfp";
import { sup } from "./poly";

const el = (i: number, s: number) => (i === 0 ? (s ? "x" : "1") : `a${i === 1 ? "" : sup(i)}${s ? "x" : ""}`);

/** Extensions of a group of order 2 by a cyclic group ⟨a⟩ of order n: x a x⁻¹ = a^±1 and x² = m. */
export function GroupExtension() {
  const [n, setN] = useState(4);
  const [act, setAct] = useState<"1" | "-1">("-1");
  const [step, setStep] = useState(1);
  const e = Number(act);
  const fixed = Array.from({ length: n }, (_, i) => i).filter((i) => mod(e * i, n) === i);
  const m = fixed[Math.min(step, fixed.length - 1)];
  const norms = [...new Set(Array.from({ length: n }, (_, i) => mod(i + e * i, n)))].sort((x, y) => x - y);
  const h2 = fixed.length / norms.length;
  const mul = ([i, s]: number[], [j, t]: number[]) => [mod(i + (s ? e * j : j) + (s && t ? m : 0), n), (s + t) % 2];
  const order = (g: number[]) => {
    let k = 1;
    for (let h = g; h[0] || h[1]; h = mul(h, g)) k++;
    return k;
  };
  const elements = [0, 1].flatMap((s) => Array.from({ length: n }, (_, i) => [i, s]));
  const split = norms.includes(m);
  const maxOrder = Math.max(...elements.map(order));
  const name =
    e === 1 || n === 2 ? (maxOrder === 2 * n ? `cyclic of order ${2 * n}` : `C${n} × C2`) : split ? `the dihedral group of order ${2 * n}${n === 3 ? ", S₃" : ""}` : n === 4 ? "the quaternion group Q₈" : `the generalised quaternion group of order ${2 * n}`;
  return (
    <Viz label="gluing two cyclic groups">
      <Controls>
        <Stepper label="order of a" value={n} min={2} max={8} onChange={setN} />
        <Choice label="action" value={act} options={[{ value: "1", label: "xax⁻¹ = a" }, { value: "-1", label: "xax⁻¹ = a⁻¹" }]} onChange={setAct} />
        <Stepper label="x² =" value={Math.min(step, fixed.length - 1)} min={0} max={fixed.length - 1} onChange={setStep} format={(i) => el(fixed[i], 0)} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center", overflowX: "auto" }}>
        <table className="viz-table viz-table-tight" style={{ width: "auto" }}>
          <tbody>
            {[0, 1].map((s) => [
              <tr key={`g${s}`}>
                <th style={{ padding: "2px 10px" }}>element</th>
                {Array.from({ length: n }, (_, i) => (
                  <td key={i} style={{ padding: "2px 9px", textAlign: "center", color: s ? "var(--link)" : undefined }}>
                    {el(i, s)}
                  </td>
                ))}
              </tr>,
              <tr key={`o${s}`}>
                <th style={{ padding: "2px 10px", opacity: 0.7 }}>order</th>
                {Array.from({ length: n }, (_, i) => (
                  <td key={i} style={{ padding: "2px 9px", textAlign: "center", color: s && order([i, s]) === 2 ? "var(--error)" : undefined }}>
                    {order([i, s])}
                  </td>
                ))}
              </tr>,
            ])}
          </tbody>
        </table>
      </div>
      <Readout>
        Possible values of x² are the fixed elements {fixed.map((i) => el(i, 0)).join(", ")}, and the norms are {norms.map((i) => el(i, 0)).join(", ")}. So H² has order {h2}. With x² = {el(m, 0)} the group is {name}. {split ? "x² is a norm, so the coset of x contains an element of order 2 (red) and the group is a semidirect product." : "x² is no norm: the coset of x has no element of order 2, and the extension does not split."}
      </Readout>
    </Viz>
  );
}
