"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Kind = "const" | "lin" | "exp";

const fmt = (x: number) => {
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  for (let d = 2; d <= 60; d++) {
    if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return `${Math.round(x * d)}/${d}`;
  }
  return x.toFixed(4);
};

/** A particular solution of a(n) = c a(n-1) + F(n), by Rosen's Theorem 6, with a description of the trial form. */
function particular(c: number, kind: Kind, b: number, s: number): { p: (n: number) => number; trial: string; found: string } {
  if (kind === "const") {
    if (c !== 1) {
      const P = b / (1 - c);
      return { p: () => P, trial: "a constant P (s = 1 is not a root)", found: `P = ${fmt(P)}` };
    }
    return { p: (n) => b * n, trial: "P·n (s = 1 is a root, so multiply by n)", found: `P·n = ${fmt(b)}n` };
  }
  if (kind === "lin") {
    if (c !== 1) {
      const A = b / (1 - c);
      const B = (-c * A) / (1 - c);
      return { p: (n) => A * n + B, trial: "An + B (s = 1 is not a root)", found: `${fmt(A)}n + ${fmt(B)}` };
    }
    const A = b / 2;
    return { p: (n) => A * n * n + A * n, trial: "n(An + B) (s = 1 is a root, so multiply by n)", found: `${fmt(A)}n² + ${fmt(A)}n` };
  }
  if (c !== s) {
    const C = (b * s) / (s - c);
    return { p: (n) => C * s ** n, trial: `C·${s}ⁿ (s = ${s} is not a root)`, found: `${fmt(C)}·${s}ⁿ` };
  }
  return { p: (n) => b * n * s ** n, trial: `C·n·${s}ⁿ (s = ${s} is the root, so multiply by n)`, found: `${fmt(b)}n·${s}ⁿ` };
}

/** Rosen 8.2.3: every solution is a particular solution plus a solution of the homogeneous recurrence. */
export function ParticularSolution() {
  const [c, setC] = useState(2);
  const [kind, setKind] = useState<Kind>("const");
  const [b, setB] = useState(1);
  const [s, setS] = useState(3);
  const [a0, setA0] = useState(0);
  const P = particular(c, kind, b, s);
  const alpha = a0 - P.p(0);
  const F = (n: number) => (kind === "const" ? b : kind === "lin" ? b * n : b * s ** n);
  const seq = [a0];
  for (let n = 1; n <= 10; n++) seq.push(c * seq[n - 1] + F(n));
  const fText = kind === "const" ? `${b}` : kind === "lin" ? `${b}n` : `${b}·${s}ⁿ`;
  return (
    <Viz label="particular plus homogeneous">
      <Controls>
        <Choice
          label="F(n)"
          options={[
            { value: "const", label: "F(n) = b" },
            { value: "lin", label: "F(n) = bn" },
            { value: "exp", label: "F(n) = b·sⁿ" },
          ]}
          value={kind}
          onChange={setKind}
        />
      </Controls>
      <Controls>
        <Stepper label="c" value={c} min={-3} max={4} onChange={setC} />
        <Stepper label="b" value={b} min={-5} max={5} onChange={setB} />
        {kind === "exp" ? <Stepper label="s" value={s} min={-3} max={4} onChange={(v) => setS(v === 0 ? (s > 0 ? -1 : 1) : v)} /> : null}
        <Stepper label="a0" value={a0} min={-9} max={9} onChange={setA0} />
      </Controls>
      <p className="mono-line">
        a(n) = {c}·a(n−1) + {fText}, a(0) = {a0}
      </p>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>n</th>
            <th>a(n) by the recurrence</th>
            <th>particular p(n)</th>
            <th>homogeneous α·cⁿ</th>
            <th>sum</th>
          </tr>
        </thead>
        <tbody>
          {seq.map((v, n) => {
            const h = alpha * c ** n;
            return (
              <tr key={n}>
                <td>{n}</td>
                <td>{v.toLocaleString("en-IN")}</td>
                <td>{fmt(P.p(n))}</td>
                <td>{fmt(h)}</td>
                <td>{fmt(P.p(n) + h)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Readout>
        {`The homogeneous part a(n) = ${c}·a(n−1) has the characteristic root ${c}, so its solutions are α·${c}ⁿ. For F(n) = ${fText} the trial form is ${P.trial}; substituting it into the recurrence gives p(n) = ${P.found}. Matching a(0) = ${a0} fixes α = ${fmt(alpha)}, and the last column reproduces the recurrence. Set c equal to s, or c = 1 with F(n) = b or bn, to see the extra factor n at work.`}
      </Readout>
    </Viz>
  );
}
