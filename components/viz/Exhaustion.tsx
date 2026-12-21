"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "root" | "exp" | "harm";
const CASES: Record<Key, { name: string; set: string; piece: (N: number) => string; value: (N: number) => number; limit: number | null; limitText: string; top: number }> = {
  root: {
    name: "1/√(xy) on (0, 1)²",
    set: "(0, 1)²",
    piece: (N) => `[1/${N}, 1]²`,
    value: (N) => (2 - 2 / Math.sqrt(N)) ** 2,
    limit: 4,
    limitText: "4",
    top: 4.5,
  },
  exp: {
    name: "e^(−x−y) on (0, ∞)²",
    set: "(0, ∞)²",
    piece: (N) => `[1/${N}, ${N}]²`,
    value: (N) => (Math.exp(-1 / N) - Math.exp(-N)) ** 2,
    limit: 1,
    limitText: "1",
    top: 1.2,
  },
  harm: {
    name: "1/(1 + x + y)² on (0, ∞)²",
    set: "(0, ∞)²",
    piece: (N) => `[1/${N}, ${N}]²`,
    value: (N) => Math.log((1 + N + 1 / N) ** 2 / ((1 + 2 / N) * (1 + 2 * N))),
    limit: null,
    limitText: "no limit: the values grow like log N",
    top: 4.5,
  },
};

/** Munkres section 15 (Lemma 15.1 and Theorem 15.2): the extended integral over an open set A is the limit of ordinary integrals over compact rectifiable sets C_N that exhaust A, and it exists exactly when these integrals of |f| stay bounded. */
export function Exhaustion() {
  const [key, setKey] = useState<Key>("root");
  const [N, setN] = useState(4);
  const C = CASES[key];
  const pts = Array.from({ length: N }, (_, i) => ({ n: i + 1, v: C.value(i + 1) }));
  return (
    <Viz label="Exhausting an open set by compact pieces">
      <Controls>
        <Choice<Key> label="Integral" value={key} onChange={setKey} options={(Object.keys(CASES) as Key[]).map((k) => ({ value: k, label: CASES[k].name }))} />
        <Stepper label="N" value={N} min={1} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={61} ymin={0} ymax={C.top} width={380} height={240} label={`The integrals of ${C.name} over the pieces C_1 to C_${N}.`}>
        {(s) => (
          <>
            {C.limit !== null && <line x1={s.x(0)} x2={s.x(61)} y1={s.y(C.limit)} y2={s.y(C.limit)} stroke="currentColor" strokeDasharray="5 4" opacity={0.6} />}
            {pts.map((p) => (
              <circle key={p.n} cx={s.x(p.n)} cy={s.y(Math.min(p.v, C.top))} r={p.n === N ? 5 : 3} fill={p.n === N ? "var(--error)" : "var(--link)"} />
            ))}
          </>
        )}
      </Plot>
      <Readout>{`The integral over C_${N} = ${C.piece(N)} is ${fmt(C.value(N), 5)}. The pieces increase and fill ${C.set}, and the function is positive, so the values increase; their limit is ${C.limitText}.`}</Readout>
    </Viz>
  );
}
