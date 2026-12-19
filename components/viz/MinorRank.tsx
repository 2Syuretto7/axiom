"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { det } from "./linalg";

type Case = "a" | "b" | "c";
const CASES: Record<Case, { label: string; A: number[][] }> = {
  a: {
    label: "rank 2",
    A: [
      [1, 2, 0, 3],
      [2, 4, 1, 7],
      [3, 6, 1, 10],
    ],
  },
  b: {
    label: "rank 3",
    A: [
      [1, 0, 2, 1],
      [0, 1, 1, 0],
      [2, 1, 0, 3],
    ],
  },
  c: {
    label: "rank 1",
    A: [
      [1, -2, 3, 0],
      [2, -4, 6, 0],
      [-1, 2, -3, 0],
    ],
  },
};

function subsets(n: number, k: number): number[][] {
  if (k === 0) return [[]];
  if (n < k) return [];
  return [
    ...subsets(n - 1, k - 1).map((s) => [...s, n - 1]),
    ...subsets(n - 1, k),
  ].sort((x, y) => {
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i];
    return 0;
  });
}

const m = (x: number) => (x < 0 ? `−${-x}` : String(x));

/** Treil 3.6 (theorem 6.1): the rank is the largest order of a nonzero minor. */
export function MinorRank() {
  const [c, setC] = useState<Case>("a");
  const [k, setK] = useState(2);
  const [idx, setIdx] = useState(0);
  const A = CASES[c].A;
  const rows = subsets(A.length, k);
  const cols = subsets(A[0].length, k);
  const all = rows.flatMap((r) =>
    cols.map((cc) => ({
      r,
      c: cc,
      v: det(r.map((i) => cc.map((j) => A[i][j]))),
    })),
  );
  const s = Math.min(idx, all.length - 1);
  const cur = all[s];
  const nonzero = all.filter((x) => x.v !== 0).length;
  const rankOf = (kk: number) =>
    subsets(A.length, kk).some((r) =>
      subsets(A[0].length, kk).some(
        (cc) => det(r.map((i) => cc.map((j) => A[i][j]))) !== 0,
      ),
    );
  let rank = 0;
  for (let kk = 1; kk <= 3; kk++) if (rankOf(kk)) rank = kk;

  return (
    <Viz label="Minors of each order and the rank">
      <Controls>
        <Choice
          label="matrix"
          value={c}
          onChange={(v) => {
            setC(v);
            setIdx(0);
          }}
          options={(Object.keys(CASES) as Case[]).map((v) => ({
            value: v,
            label: CASES[v].label,
          }))}
        />
        <Stepper
          label="order k"
          value={k}
          min={1}
          max={3}
          onChange={(v) => {
            setK(v);
            setIdx(0);
          }}
        />
        <Stepper
          label="minor"
          value={s}
          min={0}
          max={all.length - 1}
          onChange={setIdx}
          format={(v) => `${v + 1} of ${all.length}`}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <table
          className="viz-table"
          aria-label="the matrix with the chosen rows and columns marked"
        >
          <tbody>
            {A.map((row, i) => (
              <tr key={i}>
                {row.map((x, j) => {
                  const inside = cur.r.includes(i) && cur.c.includes(j);
                  return (
                    <td
                      key={j}
                      className={inside ? "hot" : undefined}
                      style={{
                        textAlign: "center",
                        minWidth: 36,
                        opacity: inside ? 1 : 0.35,
                      }}
                    >
                      {m(x)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mono-line" style={{ textAlign: "center" }}>
        rows {cur.r.map((i) => i + 1).join(", ")} · columns{" "}
        {cur.c.map((j) => j + 1).join(", ")} · minor = {m(cur.v)}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        nonzero minors of order {k}: {nonzero} of {all.length}
      </p>
      <Readout>
        {nonzero > 0
          ? `Some ${k} × ${k} minor is nonzero, so some ${k} columns are independent and the rank is at least ${k}.${k === rank ? ` Every minor of order ${k + 1} is zero, so the rank is exactly ${rank}.` : ""}`
          : `Every minor of order ${k} is zero: any ${k} columns are dependent, so the rank is less than ${k}. The rank is ${rank}, the largest order with a nonzero minor.`}
      </Readout>
    </Viz>
  );
}
