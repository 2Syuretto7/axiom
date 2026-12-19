"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { num } from "./linalg";

const A = [
  [1, 1, 6],
  [3, 0, 1],
  [1, 1, 4],
];

/** Strang 1.4, equations (4) and (5): Ax a row at a time (inner products) or a column at a time (a combination). */
export function MatrixVectorTwoWays() {
  const [x, setX] = useState([2, 5, 0]);
  const [mode, setMode] = useState<"rows" | "columns">("columns");
  const [k, setK] = useState(1);
  const Ax = A.map((r) => r.reduce((s, a, j) => s + a * x[j], 0));
  const sx = (i: number) => (n: number) => setX(x.map((t, j) => (j === i ? n : t)));
  // Partial result after k steps.
  const partial =
    mode === "rows"
      ? Ax.map((v, i) => (i < k ? num(v) : "?"))
      : A.map((r) => num(r.slice(0, k).reduce((s, a, j) => s + a * x[j], 0)));
  const hot = (i: number, j: number) => (mode === "rows" ? i === k - 1 : j === k - 1);
  const explain =
    mode === "rows"
      ? `Row ${k} of A times x: ${A[k - 1].map((a, j) => `${num(a)}·${num(x[j])}`).join(" + ")} = ${num(Ax[k - 1])}. Each row gives one component of Ax.`
      : `Add ${num(x[k - 1])} times column ${k}, (${A.map((r) => num(r[k - 1])).join(", ")}). After ${k} column${k > 1 ? "s" : ""} the running total is (${partial.join(", ")}). Ax is a combination of the columns, with the components of x as weights.`;
  return (
    <Viz label="Ax by rows and by columns">
      <Controls>
        <Choice
          label="way"
          value={mode}
          onChange={(m: "rows" | "columns") => setMode(m)}
          options={[
            { value: "rows", label: "by rows" },
            { value: "columns", label: "by columns" },
          ]}
        />
        <Stepper label="step" value={k} min={1} max={3} onChange={setK} />
      </Controls>
      <Controls>
        {[0, 1, 2].map((i) => (
          <Stepper key={i} label={`x${"₁₂₃"[i]}`} value={x[i]} min={-6} max={6} onChange={sx(i)} />
        ))}
      </Controls>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
        <table className="viz-table">
          <tbody>
            {A.map((r, i) => (
              <tr key={i}>
                {r.map((a, j) => (
                  <td key={j} className={hot(i, j) ? "hot" : undefined}>
                    {num(a)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <table className="viz-table">
          <tbody>
            {x.map((v, j) => (
              <tr key={j}>
                <td className={mode === "columns" && j === k - 1 ? "hot" : undefined}>{num(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <span>=</span>
        <table className="viz-table">
          <tbody>
            {partial.map((v, i) => (
              <tr key={i}>
                <td className={mode === "rows" && i === k - 1 ? "hot" : undefined}>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>{explain}</Readout>
    </Viz>
  );
}
