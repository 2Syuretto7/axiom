"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { matmul, num } from "./linalg";

const A = [
  [1, 2, 0],
  [3, -1, 4],
];
const B = [
  [2, 1],
  [0, 3],
  [-1, 5],
];
const T = (M: number[][]) => M[0].map((_, j) => M.map((r) => r[j]));

type Pick = [number, number];

function Grid({
  M,
  name,
  rowHot,
  colHot,
  cellHot,
  onPick,
}: {
  M: number[][];
  name: string;
  rowHot?: number;
  colHot?: number;
  cellHot?: Pick;
  onPick?: (p: Pick) => void;
}) {
  return (
    <div style={{ textAlign: "center" }}>
      <p className="mono-line">{name}</p>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <tbody>
          {M.map((r, i) => (
            <tr key={i}>
              {r.map((x, j) => {
                const on = (rowHot === i) || (colHot === j) || (cellHot && cellHot[0] === i && cellHot[1] === j);
                const strong = cellHot && cellHot[0] === i && cellHot[1] === j;
                return (
                  <td key={j} className={on ? "hot" : undefined} style={{ fontWeight: strong ? 700 : undefined, padding: onPick ? 0 : undefined }}>
                    {onPick ? (
                      <button
                        type="button"
                        className="choice-option"
                        aria-pressed={!!strong}
                        aria-label={`entry ${i + 1}, ${j + 1} of ${name}`}
                        onClick={() => onPick([i, j])}
                        style={{ minWidth: 44 }}
                      >
                        {num(x)}
                      </button>
                    ) : (
                      num(x)
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Strang 1.6 (1M) and Lay 2.1 (theorem 3): (AB)ᵀ = BᵀAᵀ, entry by entry. */
export function TransposeProduct() {
  const [p, setP] = useState<Pick>([1, 0]);
  const [view, setView] = useState<"product" | "transpose">("product");
  const AB = matmul(A, B);
  const [i, j] = p;
  const BT = T(B);
  const AT = T(A);
  const BTAT = matmul(BT, AT);
  const par = (x: number) => (x < 0 ? `(${num(x)})` : num(x));
  const terms = A[i].map((a, k) => `${par(a)}·${par(B[k][j])}`).join(" + ");
  return (
    <Viz label="Transposing a product reverses the order">
      <Controls>
        <button type="button" className="choice-option" aria-pressed={view === "product"} onClick={() => setView("product")}>
          AB
        </button>
        <button type="button" className="choice-option" aria-pressed={view === "transpose"} onClick={() => setView("transpose")}>
          BᵀAᵀ
        </button>
      </Controls>
      {view === "product" ? (
        <div style={{ display: "flex", justifyContent: "center", gap: 24, flexWrap: "wrap", alignItems: "end" }}>
          <Grid M={A} name="A (2 × 3)" rowHot={i} />
          <Grid M={B} name="B (3 × 2)" colHot={j} />
          <Grid M={AB} name="AB (2 × 2): pick an entry" cellHot={p} onPick={setP} />
        </div>
      ) : (
        <div style={{ display: "flex", justifyContent: "center", gap: 24, flexWrap: "wrap", alignItems: "end" }}>
          <Grid M={BT} name="Bᵀ (2 × 3)" rowHot={j} />
          <Grid M={AT} name="Aᵀ (3 × 2)" colHot={i} />
          <Grid M={BTAT} name="BᵀAᵀ (2 × 2): pick an entry" cellHot={[j, i]} onPick={([r, c]) => setP([c, r])} />
        </div>
      )}
      <p className="mono-line">
        (AB) entry ({i + 1}, {j + 1}) = row {i + 1} of A · column {j + 1} of B = {terms} = {num(AB[i][j])}
        <br />
        (BᵀAᵀ) entry ({j + 1}, {i + 1}) = row {j + 1} of Bᵀ · column {i + 1} of Aᵀ = {num(BTAT[j][i])}
      </p>
      <Readout>
        {view === "product"
          ? `Entry (${i + 1}, ${j + 1}) of AB combines row ${i + 1} of A with column ${j + 1} of B. Switch to BᵀAᵀ: the same row and column reappear as column ${i + 1} of Aᵀ and row ${j + 1} of Bᵀ, so the same number sits in position (${j + 1}, ${i + 1}). That is (AB)ᵀ = BᵀAᵀ. In the other order, AᵀBᵀ would be 3 × 3, not even the right shape.`
          : `Row ${j + 1} of Bᵀ is column ${j + 1} of B, and column ${i + 1} of Aᵀ is row ${i + 1} of A. Their dot product is ${num(AB[i][j])}, the (${i + 1}, ${j + 1}) entry of AB, now standing at (${j + 1}, ${i + 1}). Every entry of AB is mirrored across the diagonal, so BᵀAᵀ is the transpose of AB.`}
      </Readout>
    </Viz>
  );
}
