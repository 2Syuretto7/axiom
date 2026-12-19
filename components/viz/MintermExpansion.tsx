"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { ProductOfSums, SumOfProducts, bitsOf } from "./boolParts";

const NAMES = ["x", "y", "z", "w"];

/** Rosen 12.2: from a table of values to the sum-of-products and product-of-sums expansions. Click an output to change it. */
export function MintermExpansion() {
  const [n, setN] = useState(3);
  const [vals, setVals] = useState<Record<number, number[]>>({ 2: [0, 1, 1, 0], 3: [0, 0, 0, 1, 0, 1, 1, 1], 4: new Array(16).fill(0) });
  const v = vals[n];
  const names = NAMES.slice(0, n);
  const rows = Array.from({ length: 2 ** n }, (_, k) => k);
  const ones = rows.filter((k) => v[k] === 1);
  const zeros = rows.filter((k) => v[k] === 0);
  const toggle = (k: number) => setVals({ ...vals, [n]: v.map((x, j) => (j === k ? 1 - x : x)) });
  return (
    <Viz label="Sum-of-products expansion">
      <Controls>
        <Choice
          label="variables"
          options={[2, 3, 4].map((q) => ({ value: `${q}`, label: `${q}` }))}
          value={`${n}`}
          onChange={(s) => setN(Number(s))}
        />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "flex-start" }}>
        <table className="viz-table viz-table-tight">
          <thead>
            <tr>
              {names.map((x) => (
                <th key={x}>{x}</th>
              ))}
              <th>F</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((k) => (
              <tr key={k}>
                {bitsOf(k, n).map((b, i) => (
                  <td key={i}>{b}</td>
                ))}
                <td>
                  <button type="button" className="viz-button" onClick={() => toggle(k)} aria-label={`change F at ${bitsOf(k, n).join("")}`}>
                    {v[k]}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ flex: "1 1 14rem" }}>
          <p>
            <strong>Sum of products</strong> (one minterm for each 1):
            <br />
            F = <SumOfProducts names={names} terms={ones.map((k) => bitsOf(k, n))} />
          </p>
          <p>
            <strong>Product of sums</strong> (one maxterm for each 0):
            <br />
            F = <ProductOfSums names={names} terms={zeros.map((k) => bitsOf(k, n))} />
          </p>
        </div>
      </div>
      <Readout>
        F has {ones.length} ones and {zeros.length} zeros. Each minterm is 1 at exactly one row, so the sum of the minterms for the rows where F = 1 equals F; each maxterm is 0 at exactly one row, so the product of the maxterms for the rows where F = 0 equals F.
      </Readout>
    </Viz>
  );
}
