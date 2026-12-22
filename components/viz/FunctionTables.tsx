"use client";

import { useState } from "react";
import { Handle, Label, Poly, Seg, Stage, Trace } from "./geo";
import { Readout, Viz } from "./parts";

const MAX = 0.3;
const X = [0.125, 0.375, 0.625, 0.875];
/** A curve and its table: the row in which it lies at four marks. */
export function FunctionTables() {
  const [v, setV] = useState([0.3, 0.52, 0.71, 0.48]);
  const row = (y: number) => Math.min(4, Math.floor(y * 5));
  const change = (i: number, y: number) => {
    const w = [...v];
    w[i] = Math.min(0.99, Math.max(0.01, y));
    for (let j = i + 1; j < 4; j++) w[j] = Math.min(w[j - 1] + MAX, Math.max(w[j - 1] - MAX, w[j]));
    for (let j = i - 1; j >= 0; j--) w[j] = Math.min(w[j + 1] + MAX, Math.max(w[j + 1] - MAX, w[j]));
    setV(w);
  };
  const pts = [{ x: 0, y: v[0] }, ...v.map((y, i) => ({ x: X[i], y })), { x: 1, y: v[3] }];
  return (
    <Viz label="tables of functions">
      <Stage xmin={-0.12} xmax={1.05} ymin={-0.08} ymax={1.08} width={500} label="A curve over four columns and five rows">
        {(s) => (
          <>
            {v.map((y, i) => (
              <g key={i}>
                <Poly pts={[{ x: i / 4, y: Math.max(0, row(y) / 5 - 0.15) }, { x: (i + 1) / 4, y: Math.max(0, row(y) / 5 - 0.15) }, { x: (i + 1) / 4, y: Math.min(1, row(y) / 5 + 0.35) }, { x: i / 4, y: Math.min(1, row(y) / 5 + 0.35) }]} s={s} cls="tone-a" fill="currentColor" opacity={0.13} width={0} />
                <Poly pts={[{ x: i / 4, y: row(y) / 5 }, { x: (i + 1) / 4, y: row(y) / 5 }, { x: (i + 1) / 4, y: (row(y) + 1) / 5 }, { x: i / 4, y: (row(y) + 1) / 5 }]} s={s} cls="tone-a" fill="currentColor" opacity={0.25} width={0} />
              </g>
            ))}
            {[0, 1, 2, 3, 4].map((i) => <Seg key={i} a={{ x: i / 4, y: 0 }} b={{ x: i / 4, y: 1 }} s={s} width={1} />)}
            {[0, 1, 2, 3, 4, 5].map((i) => <Seg key={i} a={{ x: 0, y: i / 5 }} b={{ x: 1, y: i / 5 }} s={s} width={0.7} />)}
            {[1, 2, 3, 4, 5].map((i) => <Label key={i} p={{ x: -0.05, y: i / 5 - 0.12 }} s={s}>{i}</Label>)}
            <Trace pts={pts} s={s} cls="tone-c" width={2.8} />
            {v.map((y, i) => <g key={i} className="tone-c"><Handle p={{ x: X[i], y }} s={s} name="" onMove={(p) => change(i, p.y)} constrain={(p) => ({ x: X[i], y: Math.min(0.99, Math.max(0.01, p.y)) })} /></g>)}
          </>
        )}
      </Stage>
      <Readout>{`Table of this curve: (${v.map((y) => row(y) + 1).join(", ")}), one of at most 5⁴ = 625. Every function of the family with the same table runs inside the light region. So two of them are never further apart than one row and twice the possible movement within half a column.`}</Readout>
    </Viz>
  );
}
