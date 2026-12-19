"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const N = 12;

type Base = "ones" | "count" | "pow2" | "fib" | "recip" | "alt";
type Op = "right" | "left" | "scale" | "deriv" | "integ" | "cumul" | "even" | "square";

const BASES: Record<Base, { label: string; closed: string; seq: () => number[] }> = {
  ones: { label: "1, 1, 1, …", closed: "1/(1 − z)", seq: () => Array.from({ length: N }, () => 1) },
  count: { label: "1, 2, 3, …", closed: "1/(1 − z)²", seq: () => Array.from({ length: N }, (_, n) => n + 1) },
  pow2: { label: "1, 2, 4, …", closed: "1/(1 − 2z)", seq: () => Array.from({ length: N }, (_, n) => 2 ** n) },
  fib: {
    label: "Fibonacci",
    closed: "z/(1 − z − z²)",
    seq: () => {
      const f = [0, 1];
      for (let n = 2; n < N; n++) f.push(f[n - 1] + f[n - 2]);
      return f;
    },
  },
  recip: { label: "0, 1, 1/2, 1/3, …", closed: "ln(1/(1 − z))", seq: () => Array.from({ length: N }, (_, n) => (n === 0 ? 0 : 1 / n)) },
  alt: { label: "1, −1, 1, …", closed: "1/(1 + z)", seq: () => Array.from({ length: N }, (_, n) => (n % 2 === 0 ? 1 : -1)) },
};

const fmt = (x: number) => {
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  for (let d = 2; d <= 3000; d++) {
    if (Math.abs(x * d - Math.round(x * d)) < 1e-7) return `${Math.round(x * d)}/${d}`;
  }
  return x.toFixed(4);
};

/** Concrete Mathematics 7.2: what the basic operations on G(z) do to the coefficient sequence. */
export function SeriesManoeuvres() {
  const [base, setBase] = useState<Base>("ones");
  const [op, setOp] = useState<Op>("cumul");
  const [m, setM] = useState(2);
  const [c, setC] = useState(-1);
  const g = BASES[base].seq();
  let h: number[] = [];
  let rule = "";
  let effect = "";
  switch (op) {
    case "right":
      h = g.map((_, n) => (n >= m ? g[n - m] : 0));
      rule = `z^${m}·G(z)`;
      effect = `shifts the sequence right ${m} places, inserting zeros`;
      break;
    case "left":
      h = g.map((_, n) => (n + m < N ? g[n + m] : NaN));
      rule = `(G(z) − g₀ − ⋯ − g${m - 1}z^${m - 1})/z^${m}`;
      effect = `discards the first ${m} terms and shifts left`;
      break;
    case "scale":
      h = g.map((x, n) => c ** n * x);
      rule = `G(${c}z)`;
      effect = `multiplies gₙ by (${c})ⁿ`;
      break;
    case "deriv":
      h = g.map((x, n) => n * x);
      rule = "z·G′(z)";
      effect = "multiplies gₙ by n";
      break;
    case "integ":
      h = g.map((_, n) => (n === 0 ? 0 : g[n - 1] / n));
      rule = "∫₀ᶻ G(t) dt";
      effect = "gives the sequence 0, g₀, g₁/2, g₂/3, …";
      break;
    case "cumul": {
      h = [];
      let s = 0;
      for (const x of g) {
        s += x;
        h.push(s);
      }
      rule = "G(z)/(1 − z)";
      effect = "takes cumulative sums g₀ + g₁ + ⋯ + gₙ";
      break;
    }
    case "even":
      h = g.map((x, n) => (n % 2 === 0 ? x : 0));
      rule = "(G(z) + G(−z))/2";
      effect = "keeps the even-numbered terms and zeros the odd ones";
      break;
    case "square":
      h = g.map((_, n) => {
        let s = 0;
        for (let k = 0; k <= n; k++) s += g[k] * g[n - k];
        return s;
      });
      rule = "G(z)²";
      effect = "convolves the sequence with itself: Σ gₖ gₙ₋ₖ";
      break;
  }
  return (
    <Viz label="manoeuvres on generating functions">
      <Controls>
        <Choice
          label="sequence"
          options={(Object.keys(BASES) as Base[]).map((k) => ({ value: k, label: BASES[k].label }))}
          value={base}
          onChange={setBase}
        />
      </Controls>
      <Controls>
        <Choice
          label="operation"
          options={[
            { value: "right", label: "shift right" },
            { value: "left", label: "shift left" },
            { value: "scale", label: "G(cz)" },
            { value: "deriv", label: "zG′" },
            { value: "integ", label: "integrate" },
            { value: "cumul", label: "÷ (1 − z)" },
            { value: "even", label: "even part" },
            { value: "square", label: "square" },
          ]}
          value={op}
          onChange={setOp}
        />
      </Controls>
      {op === "right" || op === "left" ? (
        <Controls>
          <Stepper label="m" value={m} min={1} max={4} onChange={setM} />
        </Controls>
      ) : null}
      {op === "scale" ? (
        <Controls>
          <Stepper label="c" value={c} min={-3} max={3} onChange={setC} />
        </Controls>
      ) : null}
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <tbody>
          <tr>
            <th>n</th>
            {g.map((_, n) => (
              <th key={n}>{n}</th>
            ))}
          </tr>
          <tr>
            <th>gₙ</th>
            {g.map((x, n) => (
              <td key={n}>{fmt(x)}</td>
            ))}
          </tr>
          <tr>
            <th>new</th>
            {h.map((x, n) => (
              <td key={n} className="hot">
                {Number.isNaN(x) ? "…" : fmt(x)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>{`G(z) = ${BASES[base].closed}. The operation ${rule} ${effect}. Combining a few of these operations with the simple generating functions in the table is enough to find most of the closed forms we need.`}</Readout>
    </Viz>
  );
}
