"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const m_ = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** An m × n integer matrix of rank exactly r: L · [I_r 0; 0 0] · U with unit triangular L and U. */
function build(m: number, n: number, r: number): number[][] {
  const L = Array.from({ length: m }, (_, i) =>
    Array.from({ length: m }, (_, j) =>
      i === j ? 1 : i > j ? ((2 * i + j) % 3) - 1 || 2 : 0,
    ),
  );
  const U = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      i === j ? 1 : j > i ? ((i + 2 * j) % 3) - 1 || 1 : 0,
    ),
  );
  // L · D keeps the first r columns of L; then multiply by the first r rows of U.
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      Array.from({ length: r }, (_, k) => L[i][k] * U[k][j]).reduce(
        (s, t) => s + t,
        0,
      ),
    ),
  );
}

function Bar({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  return (
    <div
      style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0" }}
    >
      <span style={{ width: 150, fontSize: 13 }}>{label}</span>
      <div style={{ display: "flex", gap: 2 }}>
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            style={{
              width: 22,
              height: 14,
              borderRadius: 3,
              background: i < value ? color : "transparent",
              border: `1px solid ${color}`,
              opacity: i < value ? 0.75 : 0.35,
            }}
          />
        ))}
      </div>
      <span className="mono-line" style={{ fontSize: 13 }}>
        {value}
      </span>
    </div>
  );
}

/** Strang 2.4 (2Q), Lay 2.3 and Treil 2.7: what the rank says about existence, uniqueness and one-sided inverses. */
export function RankCases() {
  const [m, setM] = useState(2);
  const [n, setN] = useState(3);
  const [r, setR] = useState(2);
  const rr = Math.min(r, m, n);
  const A = build(m, n, rr);
  const exist = rr === m;
  const unique = rr === n;
  const verdict = (ok: boolean) => (ok ? "yes" : "no");
  let text: string;
  if (exist && unique)
    text = `r = m = n = ${rr}: the square, invertible case. Every b has exactly one solution x = A⁻¹b, and the left and right inverses are the same matrix A⁻¹. Any one of the properties below brings all the others with it.`;
  else if (exist)
    text = `r = m = ${rr} < n = ${n}: full row rank. The columns span Rᵐ, so Ax = b has a solution for every b, and A has right inverses C with AC = I. But n − r = ${n - rr} free variable${n - rr === 1 ? " makes" : "s make"} every solution one of infinitely many, so there is no left inverse.`;
  else if (unique)
    text = `r = n = ${rr} < m = ${m}: full column rank. The columns are independent, so a solution, when one exists, is unique, and A has left inverses B with BA = I. But the left nullspace has dimension m − r = ${m - rr}, so some b have no solution and there is no right inverse.`;
  else
    text = `r = ${rr} is less than both m = ${m} and n = ${n}. Some b have no solution (the left nullspace is not {0}) and the solutions that exist are never unique (the nullspace is not {0}). A has neither a left nor a right inverse.`;
  return (
    <Viz label="Rank, existence and uniqueness">
      <Controls>
        <Stepper label="m (rows)" value={m} min={1} max={4} onChange={setM} />
        <Stepper
          label="n (columns)"
          value={n}
          min={1}
          max={4}
          onChange={setN}
        />
        <Stepper
          label="rank r"
          value={rr}
          min={0}
          max={Math.min(m, n)}
          onChange={setR}
        />
      </Controls>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <tbody>
          {A.map((row, i) => (
            <tr key={i}>
              {row.map((t, j) => (
                <td key={j} style={{ textAlign: "center", minWidth: 28 }}>
                  {m_(t)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ maxWidth: 420, margin: "10px auto" }}>
        <Bar
          label={`row space (in Rⁿ)`}
          value={rr}
          total={n}
          color="var(--link)"
        />
        <Bar
          label={`nullspace (in Rⁿ)`}
          value={n - rr}
          total={n}
          color="var(--error)"
        />
        <Bar
          label={`column space (in Rᵐ)`}
          value={rr}
          total={m}
          color="var(--success)"
        />
        <Bar
          label={`left nullspace (in Rᵐ)`}
          value={m - rr}
          total={m}
          color="var(--warning, #b7791f)"
        />
      </div>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <tbody>
          <tr className={exist ? "now" : undefined}>
            <td>Ax = b solvable for every b (r = m)</td>
            <td>{verdict(exist)}</td>
          </tr>
          <tr className={unique ? "now" : undefined}>
            <td>at most one solution for each b (r = n)</td>
            <td>{verdict(unique)}</td>
          </tr>
          <tr className={exist ? "now" : undefined}>
            <td>right inverse C with AC = I</td>
            <td>{verdict(exist)}</td>
          </tr>
          <tr className={unique ? "now" : undefined}>
            <td>left inverse B with BA = I</td>
            <td>{verdict(unique)}</td>
          </tr>
          <tr className={exist && unique ? "now" : undefined}>
            <td>invertible</td>
            <td>{verdict(exist && unique)}</td>
          </tr>
        </tbody>
      </table>
      <Readout>{text}</Readout>
    </Viz>
  );
}
