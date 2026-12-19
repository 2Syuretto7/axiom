"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { q, qdiv, qmul, qstr, qsub, qzero, toQ, type Q } from "./linalg";

const MATS = {
  strang: { m: [[2, 1, 1], [4, -6, 0], [-2, 7, 2]], label: "Strang's A" },
  ones: { m: [[1, 1, 1], [1, 2, 2], [1, 2, 3]], label: "all multipliers 1" },
  tri: { m: [[2, -1, 0, 0], [-1, 2, -1, 0], [0, -1, 2, -1], [0, 0, -1, 2]], label: "tridiagonal" },
  stuck: { m: [[1, 1, 0], [1, 1, 2], [1, 2, 1]], label: "zero pivot" },
} as const;
type Key = keyof typeof MATS;

type Frame = { A: Q[][]; L: (Q | null)[][]; text: string; hot?: [number, number] };

function frames(start: number[][]): { list: Frame[]; ok: boolean } {
  const n = start.length;
  const A = toQ(start);
  const L: (Q | null)[][] = A.map((_, i) => A.map((__, j) => (i === j ? q(1) : i < j ? q(0) : null)));
  const snap = (text: string, hot?: [number, number]): Frame => ({ A: A.map((r) => r.slice()), L: L.map((r) => r.slice()), text, hot });
  const list: Frame[] = [snap("Start: A, and L with its diagonal of 1s. The empty places in L wait for multipliers.")];
  for (let j = 0; j < n; j++) {
    if (qzero(A[j][j])) {
      list.push(snap(`Zero in pivot position ${j + 1}. Without a row exchange elimination stops here, and A has no factorization A = LU. (Lesson L2.1.2.3 adds the exchange: PA = LU.)`, [j, j]));
      return { list, ok: false };
    }
    for (let i = j + 1; i < n; i++) {
      const l = qdiv(A[i][j], A[j][j]);
      A[i] = A[i].map((x, c) => qsub(x, qmul(l, A[j][c])));
      L[i][j] = l;
      list.push(snap(`ℓ${"₁₂₃₄"[i]}${"₁₂₃₄"[j]} = ${qstr(l)}: subtract ${qstr(l)} × row ${j + 1} from row ${i + 1}, and write ${qstr(l)} into L at (${i + 1}, ${j + 1}).`, [i, j]));
    }
  }
  return { list, ok: true };
}

function Grid({ M, hot, label }: { M: (Q | null)[][]; hot?: [number, number]; label: string }) {
  return (
    <div style={{ textAlign: "center" }}>
      <p className="mono-line">{label}</p>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <tbody>
          {M.map((r, i) => (
            <tr key={i}>
              {r.map((x, j) => (
                <td key={j} className={hot && hot[0] === i && hot[1] === j ? "hot" : undefined} style={i === j && label === "U" ? { fontWeight: 600 } : undefined}>
                  {x ? qstr(x) : "·"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Strang 1.5 (1H) and Lay 2.5: elimination turns A into U while the multipliers drop into L. */
export function LuBuild() {
  const [key, setKey] = useState<Key>("strang");
  const [k, setK] = useState(0);
  const { list, ok } = frames(MATS[key].m.map((r) => [...r]));
  const f = list[Math.min(k, list.length - 1)];
  const done = k >= list.length - 1;
  return (
    <Viz label="A = LU, built during elimination">
      <Controls>
        <Choice
          label="matrix"
          value={key}
          onChange={(v: Key) => {
            setKey(v);
            setK(0);
          }}
          options={(Object.keys(MATS) as Key[]).map((v) => ({ value: v, label: MATS[v].label }))}
        />
      </Controls>
      <Controls>
        <button type="button" className="choice-option" disabled={k === 0} onClick={() => setK(k - 1)}>
          Back
        </button>
        <button type="button" className="choice-option" disabled={done} onClick={() => setK(k + 1)}>
          Next step
        </button>
      </Controls>
      <div style={{ display: "flex", justifyContent: "center", gap: 28, flexWrap: "wrap" }}>
        <Grid M={f.L} hot={f.hot} label="L" />
        <Grid M={f.A} hot={f.hot} label={done && ok ? "U" : "A, being reduced"} />
      </div>
      <Readout>{done && ok ? `Done. U is upper triangular with the pivots ${f.A.map((r, i) => qstr(r[i])).join(", ")} on its diagonal, L holds every multiplier, and LU = A exactly. Elimination went A → U by subtracting; L goes U → A by adding back.` : f.text}</Readout>
    </Viz>
  );
}
