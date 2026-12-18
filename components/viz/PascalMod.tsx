"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Pascal's triangle with each entry coloured by whether m divides it: row p is all multiples of p, inside its 1s, exactly when p is prime. */
export function PascalMod() {
  const [rowsN, setRowsN] = useState(32);
  const [m, setM] = useState(2);
  const [hi, setHi] = useState(7);
  // Residues mod m are built with Pascal's rule, so no big numbers are needed.
  const tri: number[][] = [[1 % m]];
  for (let n = 1; n < rowsN; n++) {
    const prev = tri[n - 1];
    const r = [1 % m];
    for (let k = 1; k < n; k++) r.push((prev[k - 1] + prev[k]) % m);
    r.push(1 % m);
    tri.push(r);
  }
  const W = 360;
  const s = W / rowsN;
  const cells = [];
  for (let n = 0; n < rowsN; n++) {
    for (let k = 0; k <= n; k++) {
      const x = W / 2 + (k - n / 2) * s - s / 2;
      const y = n * s * 0.9;
      const zero = tri[n][k] === 0;
      cells.push(
        <rect
          key={`${n}-${k}`}
          x={x + 0.5}
          y={y + 0.5}
          width={Math.max(s - 1, 0.5)}
          height={Math.max(s * 0.9 - 1, 0.5)}
          fill={n === hi ? "var(--link)" : "currentColor"}
          opacity={zero ? (n === hi ? 0.25 : 0.06) : n === hi ? 0.9 : 0.55}
        />,
      );
    }
  }
  const hr = hi < rowsN ? tri[hi] : [];
  const inner = hr.slice(1, -1);
  const allZero = hi >= 2 && inner.every((v) => v === 0);
  return (
    <Viz label="Pascal's triangle modulo m">
      <Controls>
        <Stepper label="Rows" value={rowsN} min={8} max={64} step={8} onChange={(v) => { setRowsN(v); setHi(Math.min(hi, v - 1)); }} />
        <Stepper label="m" value={m} min={2} max={12} onChange={setM} />
        <Stepper label="Row" value={hi} min={1} max={rowsN - 1} onChange={setHi} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${rowsN * s * 0.9}`} role="img" aria-label={`The first ${rowsN} rows of Pascal's triangle; bright cells are not divisible by ${m}, faint cells are.`} style={{ width: "100%", maxWidth: 420 }}>
        {cells}
      </svg>
      <p className="mono-line">
        row {hi} mod {m}: {hr.length <= 17 ? hr.join(" ") : `${hr.slice(0, 8).join(" ")} … ${hr.slice(-8).join(" ")}`}
      </p>
      <Readout>
        {allZero
          ? `Every entry of row ${hi} strictly between the 1s is divisible by ${m}.${m === hi ? ` Here m = ${hi} is the row number: this happens exactly when ${hi} is prime.` : ""}`
          : `Faint cells are multiples of ${m}. Set m to a prime p and the row to p: every inner entry goes faint. Set m and the row to a composite such as 4, 6 or 9 and some entry survives.`}
      </Readout>
    </Viz>
  );
}
