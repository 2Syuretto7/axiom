"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { q, qdiv, qeq, qmul, qstr, qsub, qzero, toQ, type Q } from "./linalg";

const MATS = {
  strang: { m: [[1, 3, 5], [3, 12, 18], [5, 18, 30]], label: "1, 3, 5" },
  second: { m: [[2, -1, 0], [-1, 2, -1], [0, -1, 2]], label: "−1, 2, −1" },
  four: { m: [[4, 2, 2, 0], [2, 5, 1, 3], [2, 1, 6, 1], [0, 3, 1, 7]], label: "4 × 4" },
  zero: { m: [[1, 2, 0], [2, 4, 1], [0, 1, 3]], label: "zero pivot" },
} as const;
type Key = keyof typeof MATS;

type Frame = { A: Q[][]; L: (Q | null)[][]; j: number; text: string };

function frames(start: number[][]): { list: Frame[]; ok: boolean } {
  const n = start.length;
  const A = toQ(start);
  const L: (Q | null)[][] = A.map((_, i) => A.map((__, k) => (i === k ? q(1) : i < k ? q(0) : null)));
  const snap = (j: number, text: string): Frame => ({ A: A.map((r) => r.slice()), L: L.map((r) => r.slice()), j, text });
  const list: Frame[] = [snap(0, "A symmetric matrix: each entry equals its mirror image across the diagonal. The shaded block is the part elimination still has to work on.")];
  for (let j = 0; j < n; j++) {
    if (qzero(A[j][j])) {
      list.push(snap(j, `Zero in pivot position ${j + 1}. A row exchange would destroy the symmetry; to keep it we would have to exchange the matching columns too (PAPᵀ). This matrix has no A = LDLᵀ.`));
      return { list, ok: false };
    }
    for (let i = j + 1; i < n; i++) {
      const l = qdiv(A[i][j], A[j][j]);
      A[i] = A[i].map((x, c) => qsub(x, qmul(l, A[j][c])));
      L[i][j] = l;
    }
    if (j < n - 1) {
      let sym = true;
      for (let r = j + 1; r < n; r++) for (let c = j + 1; c < n; c++) if (!qeq(A[r][c], A[c][r])) sym = false;
      list.push(snap(j + 1, `Clear column ${j + 1} below the pivot ${qstr(A[j][j])}. The multipliers ${L.slice(j + 1).map((r) => qstr(r[j] as Q)).join(", ")} go into L. Look at the shaded block that remains: it is ${sym ? "still symmetric" : "not symmetric"}. Row ${j + 1} of U is the pivot times column ${j + 1} of L, turned on its side.`));
    }
  }
  list.push(snap(n, ""));
  return { list, ok: true };
}

function Grid({ M, j, label, shade }: { M: (Q | null)[][]; j: number; label: string; shade: boolean }) {
  return (
    <div style={{ textAlign: "center" }}>
      <p className="mono-line">{label}</p>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <tbody>
          {M.map((r, i) => (
            <tr key={i}>
              {r.map((x, c) => (
                <td key={c} style={shade && i >= j && c >= j ? { background: "var(--canvas)", fontWeight: 600 } : undefined}>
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

/** Strang 1.6 (1N): elimination keeps a symmetric matrix symmetric, and A = LDLᵀ. */
export function SymmetricLdl() {
  const [key, setKey] = useState<Key>("strang");
  const [k, setK] = useState(0);
  const { list, ok } = frames(MATS[key].m.map((r) => [...r]));
  const idx = Math.min(k, list.length - 1);
  const f = list[idx];
  const done = idx === list.length - 1 && ok;
  const n = f.A.length;
  const D = f.A.map((r, i) => r.map((_, c) => (i === c ? r[i] : q(0))));
  const LT = f.L.map((_, i) => f.L.map((r) => (r[i] ? r[i] : q(0))));
  return (
    <Viz label="Symmetric elimination: A = LDLᵀ">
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
        <button type="button" className="choice-option" disabled={idx === 0} onClick={() => setK(idx - 1)}>
          Back
        </button>
        <button type="button" className="choice-option" disabled={idx === list.length - 1} onClick={() => setK(idx + 1)}>
          Next step
        </button>
      </Controls>
      <div style={{ display: "flex", justifyContent: "center", gap: 24, flexWrap: "wrap" }}>
        <Grid M={f.L} j={n} label="L" shade={false} />
        {done ? (
          <>
            <Grid M={D} j={n} label="D" shade={false} />
            <Grid M={LT} j={n} label="Lᵀ" shade={false} />
          </>
        ) : (
          <Grid M={f.A} j={f.j} label="A, being reduced" shade />
        )}
      </div>
      <Readout>
        {done
          ? `Done. The pivots ${f.A.map((r, i) => qstr(r[i])).join(", ")} form D, and dividing each row of U by its pivot gives exactly Lᵀ: U = DLᵀ, so A = LDLᵀ. Symmetry halved the work, since only the entries on and above the diagonal of each shaded block were needed.`
          : f.text}
      </Readout>
    </Viz>
  );
}
