"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { q, qdiv, qmul, qstr, qsub, qzero, toQ, type Q } from "./linalg";

const MATS = {
  early: { m: [[0, 2, 1], [3, 4, 1], [1, 1, 1]], label: "zero in the corner" },
  late: { m: [[1, 1, 1], [1, 1, 3], [2, 5, 8]], label: "zero later on" },
  four: { m: [[1, 2, 0, 1], [2, 4, 1, 0], [0, 1, 1, 1], [1, 3, 2, 0]], label: "4 by 4" },
  singular: { m: [[1, 2, 3], [2, 4, 6], [1, 3, 4]], label: "singular" },
} as const;
type Key = keyof typeof MATS;

type Frame = { A: Q[][]; L: (Q | null)[][]; perm: number[]; text: string; swapped?: [number, number] };

function frames(start: number[][]): Frame[] {
  const n = start.length;
  const A = toQ(start);
  const L: (Q | null)[][] = A.map((_, i) => A.map((__, j) => (i === j ? q(1) : i < j ? q(0) : null)));
  const perm = A.map((_, i) => i);
  const snap = (text: string, swapped?: [number, number]): Frame => ({ A: A.map((r) => r.slice()), L: L.map((r) => r.slice()), perm: perm.slice(), text, swapped });
  const out: Frame[] = [snap("Start. P = I so far, L has its 1s, and A is untouched.")];
  for (let j = 0; j < n; j++) {
    let p = j;
    while (p < n && qzero(A[p][j])) p++;
    if (p === n) {
      out.push(snap(`Column ${j + 1} has no nonzero entry on or below the diagonal. No exchange can help: A is singular and has only ${j} pivots.`));
      return out;
    }
    if (p !== j) {
      [A[p], A[j]] = [A[j], A[p]];
      [perm[p], perm[j]] = [perm[j], perm[p]];
      for (let c = 0; c < j; c++) [L[p][c], L[j][c]] = [L[j][c], L[p][c]];
      out.push(snap(`Zero pivot in position ${j + 1}: exchange rows ${j + 1} and ${p + 1}. The same rows of P are exchanged, and so are the multipliers already stored in those rows of L.`, [j, p]));
    }
    for (let i = j + 1; i < n; i++) {
      const l = qdiv(A[i][j], A[j][j]);
      if (qzero(l)) {
        L[i][j] = q(0);
        continue;
      }
      A[i] = A[i].map((x, c) => qsub(x, qmul(l, A[j][c])));
      L[i][j] = l;
      out.push(snap(`Subtract ${qstr(l)} × row ${j + 1} from row ${i + 1}; ℓ = ${qstr(l)} goes into L.`));
    }
  }
  out.push(snap("Done: PA = LU, with P recording every exchange."));
  return out;
}

function Grid({ rows, label, hotRows }: { rows: string[][]; label: string; hotRows?: number[] }) {
  return (
    <div style={{ textAlign: "center" }}>
      <p className="mono-line">{label}</p>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={hotRows?.includes(i) ? "hot" : undefined}>
              {r.map((x, j) => (
                <td key={j} className={hotRows?.includes(i) ? "hot" : undefined}>
                  {x}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Strang 1.5 (1J): elimination with row exchanges gives PA = LU. */
export function PluBuild() {
  const [key, setKey] = useState<Key>("early");
  const [k, setK] = useState(0);
  const list = frames(MATS[key].m.map((r) => [...r]));
  const f = list[Math.min(k, list.length - 1)];
  const n = f.A.length;
  const P = f.perm.map((r) => Array.from({ length: n }, (_, c) => (c === r ? "1" : "0")));
  const hot = f.swapped ? [...f.swapped] : undefined;
  return (
    <Viz label="PA = LU: elimination with row exchanges">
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
        <button type="button" className="choice-option" disabled={k >= list.length - 1} onClick={() => setK(k + 1)}>
          Next step
        </button>
      </Controls>
      <div style={{ display: "flex", justifyContent: "center", gap: 22, flexWrap: "wrap" }}>
        <Grid rows={P} label="P" hotRows={hot} />
        <Grid rows={f.L.map((r) => r.map((x) => (x ? qstr(x) : "·")))} label="L" hotRows={hot} />
        <Grid rows={f.A.map((r) => r.map(qstr))} label="U (so far)" hotRows={hot} />
      </div>
      <Readout>{f.text}</Readout>
    </Viz>
  );
}
