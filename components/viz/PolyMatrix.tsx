"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve } from "./plot";
import { q, qadd, qmul, qstr, qval, qzero, type Q } from "./linalg";

type Op = "diff" | "int" | "mult" | "shift";

const BINOM = [
  [1, 0, 0, 0],
  [1, 1, 0, 0],
  [1, 2, 1, 0],
  [1, 3, 3, 1],
];

/** Column j of the matrix is the coordinate vector of T(t^j) in the basis 1, t, t², ... of the output space. */
function column(op: Op, j: number): Q[] {
  switch (op) {
    case "diff":
      return [0, 1, 2].map((i) => q(i === j - 1 ? j : 0));
    case "int":
      return [0, 1, 2, 3, 4].map((i) => (i === j + 1 ? q(1, j + 1) : q(0)));
    case "mult":
      return [0, 1, 2, 3, 4].map((i) => q(i === j ? 2 : i === j + 1 ? 3 : 0));
    case "shift":
      // (t + 1)^j = sum over i of C(j, i) t^i
      return [0, 1, 2, 3].map((i) => q(BINOM[j][i]));
  }
}

const INFO: Record<
  Op,
  { label: string; name: string; out: string; say: string }
> = {
  diff: {
    label: "d/dt",
    name: "D(p) = p′",
    out: "P₂",
    say: "D(tʲ) = j tʲ⁻¹, so column j has the single entry j, one row up. The first column is zero: constants are the kernel. The matrix is 3 × 4, because the output space P₂ has dimension 3.",
  },
  int: {
    label: "integrate from 0",
    name: "I(p) = ∫₀ᵗ p(s) ds",
    out: "P₄",
    say: "I(tʲ) = tʲ⁺¹ / (j + 1), so column j has the single entry 1/(j + 1), one row down. The first row is zero: every output vanishes at t = 0. The kernel is {0}.",
  },
  mult: {
    label: "multiply by 2 + 3t",
    name: "M(p) = (2 + 3t) p(t)",
    out: "P₄",
    say: "M(tʲ) = 2tʲ + 3tʲ⁺¹, so every column holds a 2 on the diagonal and a 3 just below it. Each column is the previous one moved down a place.",
  },
  shift: {
    label: "shift p(t + 1)",
    name: "S(p) = p(t + 1)",
    out: "P₃",
    say: "S(tʲ) = (t + 1)ʲ, expanded by the binomial theorem, so the columns are the rows of Pascal's triangle. The graph of S(p) is the graph of p moved one unit to the left.",
  },
};

const SUP = ["", "t", "t²", "t³", "t⁴"];

function polyStr(c: Q[]): string {
  const parts: string[] = [];
  c.forEach((a, i) => {
    if (qzero(a)) return;
    const neg = a.n < 0;
    const abs = q(Math.abs(a.n), a.d);
    const coef = i > 0 && abs.n === 1 && abs.d === 1 ? "" : qstr(abs);
    const term = coef + SUP[i];
    parts.push(
      (parts.length === 0 ? (neg ? "−" : "") : neg ? " − " : " + ") + term,
    );
  });
  return parts.length ? parts.join("") : "0";
}

const evalQ = (c: Q[], t: number) =>
  c.reduce((s, a, i) => s + qval(a) * t ** i, 0);

export function PolyMatrix() {
  const [op, setOp] = useState<Op>("diff");
  const [p, setP] = useState<number[]>([1, 2, 0, -1]);
  const [col, setCol] = useState<number | null>(null);

  const cols = [0, 1, 2, 3].map((j) => column(op, j));
  const rows = cols[0].length;
  const A: Q[][] = Array.from({ length: rows }, (_, i) =>
    cols.map((c) => c[i]),
  );
  const pq = p.map((x) => q(x));
  const out: Q[] = A.map((row) =>
    row.reduce((s, a, j) => qadd(s, qmul(a, pq[j])), q(0)),
  );
  const info = INFO[op];

  const set = (j: number, v: number) => {
    setCol(null);
    setP(p.map((x, i) => (i === j ? v : x)));
  };
  const basis = (j: number) => {
    setCol(j);
    setP([0, 1, 2, 3].map((i) => (i === j ? 1 : 0)));
  };

  return (
    <Viz label="The matrix of a linear map on polynomials">
      <Controls>
        <Choice
          label="map"
          value={op}
          onChange={(v) => {
            setOp(v);
          }}
          options={(Object.keys(INFO) as Op[]).map((k) => ({
            value: k,
            label: INFO[k].label,
          }))}
        />
      </Controls>
      <Controls>
        {["a₀", "a₁", "a₂", "a₃"].map((name, j) => (
          <Stepper
            key={name}
            label={name}
            value={p[j]}
            min={-3}
            max={3}
            step={1}
            onChange={(v) => set(j, v)}
            format={(n) => (n < 0 ? `−${-n}` : String(n))}
          />
        ))}
      </Controls>
      <Controls>
        <span>input a basis vector:</span>
        {[0, 1, 2, 3].map((j) => (
          <button
            key={j}
            type="button"
            className={`choice-option${col === j ? " hot" : ""}`}
            onClick={() => basis(j)}
          >
            {j === 0 ? "1" : SUP[j]}
          </button>
        ))}
      </Controls>
      <p className="mono-line" style={{ textAlign: "center" }}>
        p(t) = {polyStr(pq)} · {info.name} = {polyStr(out)}
      </p>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <table className="viz-table" aria-label="matrix times coordinates">
          <tbody>
            {Array.from({ length: Math.max(rows, 4) }, (_, i) => (
              <tr key={i}>
                {[0, 1, 2, 3].map((j) => (
                  <td
                    key={j}
                    className={col === j ? "hot" : undefined}
                    style={{ textAlign: "center", minWidth: 30 }}
                  >
                    {i < rows ? qstr(A[i][j]) : ""}
                  </td>
                ))}
                <td style={{ minWidth: 16, textAlign: "center", opacity: 0.6 }}>
                  {i === 1 ? "×" : ""}
                </td>
                <td style={{ textAlign: "center", minWidth: 30 }}>
                  {i < 4 ? (p[i] < 0 ? `−${-p[i]}` : p[i]) : ""}
                </td>
                <td style={{ minWidth: 16, textAlign: "center", opacity: 0.6 }}>
                  {i === 1 ? "=" : ""}
                </td>
                <td
                  style={{
                    textAlign: "center",
                    minWidth: 36,
                    color: "var(--error)",
                  }}
                >
                  {i < rows ? qstr(out[i]) : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Plot
          xmin={-2.5}
          xmax={2.5}
          ymin={-8}
          ymax={8}
          width={360}
          height={300}
          label="graphs of p and T(p)"
        >
          {(s) => (
            <>
              <path
                d={curve(
                  (t) => p.reduce((acc, a, i) => acc + a * t ** i, 0),
                  -2.5,
                  2.5,
                  s,
                )}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              />
              <path
                d={curve((t) => evalQ(out, t), -2.5, 2.5, s)}
                fill="none"
                stroke="var(--error)"
                strokeWidth={2}
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        Columns: T(1), T(t), T(t²), T(t³) in the basis 1, t, t², … of {info.out}{" "}
        · black: p · red: T(p)
      </p>
      <Readout>
        {col === null
          ? info.say
          : `T(${col === 0 ? "1" : SUP[col]}) = ${polyStr(out)}, and its coordinates are exactly the highlighted column of the matrix. ${info.say}`}
      </Readout>
    </Viz>
  );
}
