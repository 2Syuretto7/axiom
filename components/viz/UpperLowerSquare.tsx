"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "bowl" | "diagonal" | "dirichlet";
const NAMES: Record<Key, string> = {
  bowl: "f = x² + y²",
  diagonal: "f = 1 on the diagonal y = x, 0 elsewhere",
  dirichlet: "f = 1 if x is rational, 0 otherwise",
};

/** Munkres section 10 (Theorem 10.3, the Riemann condition, and exercise 3): the partition of [0, 1]² into n × n squares, each shaded by the gap M_R − m_R between the supremum and infimum of f on it. U(f, P) − L(f, P) is the total shaded volume; f is integrable exactly when it can be made as small as we like. */
export function UpperLowerSquare() {
  const [key, setKey] = useState<Key>("bowl");
  const [n, setN] = useState(4);
  const h = 1 / n;
  const cells: { i: number; j: number; m: number; M: number }[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      let m = 0;
      let M = 0;
      if (key === "bowl") {
        m = (i * h) ** 2 + (j * h) ** 2;
        M = ((i + 1) * h) ** 2 + ((j + 1) * h) ** 2;
      } else if (key === "diagonal") {
        m = 0;
        M = Math.abs(i - j) <= 1 ? 1 : 0;
      } else {
        m = 0;
        M = 1;
      }
      cells.push({ i, j, m, M });
    }
  const area = h * h;
  const L = cells.reduce((s, c) => s + c.m * area, 0);
  const U = cells.reduce((s, c) => s + c.M * area, 0);
  const gapMax = key === "bowl" ? 4 * h : 1;
  const verdict =
    key === "bowl"
      ? `Each gap is at most ${fmt(4 * h, 3)}, so U − L ≤ ${fmt(4 * h, 3)} → 0: integrable, with integral 2/3.`
      : key === "diagonal"
        ? `Only the 3n − 2 = ${3 * n - 2} squares meeting the diagonal have a gap, so U − L = (3n − 2)/n² → 0: integrable, with integral 0.`
        : "Every square contains points with x rational and points with x irrational, so every gap is 1 and U − L = 1 for every partition: not integrable.";
  return (
    <Viz label="Upper and lower sums over a square">
      <Controls>
        <Choice<Key> label="Function" value={key} onChange={setKey} options={(Object.keys(NAMES) as Key[]).map((k) => ({ value: k, label: NAMES[k] }))} />
        <Stepper label="squares per side n" value={n} min={1} max={40} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={0} ymax={1} width={340} height={340} label={`The unit square cut into ${n} × ${n} squares, each shaded by the difference between the supremum and infimum of ${NAMES[key]} on it.`}>
        {(s) => (
          <>
            {cells.map((c) => (
              <rect key={`${c.i}-${c.j}`} x={s.x(c.i * h)} y={s.y((c.j + 1) * h)} width={s.x(h) - s.x(0)} height={s.y(0) - s.y(h)} fill="var(--link)" opacity={gapMax > 0 ? (0.85 * (c.M - c.m)) / Math.max(gapMax, 1e-9) : 0} stroke="currentColor" strokeOpacity={0.25} />
            ))}
            {key === "diagonal" && <line x1={s.x(0)} y1={s.y(0)} x2={s.x(1)} y2={s.y(1)} stroke="var(--error)" strokeWidth={2} />}
          </>
        )}
      </Plot>
      <Readout>{`With ${n * n} squares: L(f, P) = ${fmt(L, 4)}, U(f, P) = ${fmt(U, 4)}, U − L = ${fmt(U - L, 4)}. ${verdict}`}</Readout>
    </Viz>
  );
}
