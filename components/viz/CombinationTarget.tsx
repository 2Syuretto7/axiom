"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { Arrow } from "./VectorSum";
import { num } from "./linalg";

const PAIRS = {
  strang: { v: [2, 1], w: [-1, 1], label: "v = (2, 1), w = (−1, 1)" },
  lay: { v: [1, -2], w: [2, 5], label: "v = (1, −2), w = (2, 5)" },
  parallel: { v: [1, 2], w: [-2, -4], label: "v = (1, 2), w = (−2, −4)" },
} as const;
type Pair = keyof typeof PAIRS;

/** Strang 1.2 and Lay 1.3: steer the combination cv + dw onto a target b. */
export function CombinationTarget() {
  const [pair, setPair] = useState<Pair>("strang");
  const [c, setC] = useState(2);
  const [d, setD] = useState(0);
  const [b1, setB1] = useState(1);
  const [b2, setB2] = useState(5);
  const { v, w } = PAIRS[pair];
  const C = c / 2;
  const D = d / 2;
  const r = [C * v[0] + D * w[0], C * v[1] + D * w[1]];
  const hit = Math.abs(r[0] - b1) < 1e-9 && Math.abs(r[1] - b2) < 1e-9;
  const det = v[0] * w[1] - v[1] * w[0];
  let verdict: string;
  if (det !== 0) {
    const x = (b1 * w[1] - b2 * w[0]) / det;
    const y = (v[0] * b2 - v[1] * b1) / det;
    verdict = hit
      ? `Hit: ${num(C)}v + ${num(D)}w = b. Since v and w point in different directions, this is the only pair that works.`
      : `Not yet. Exactly one pair (c, d) reaches b; the steppers move in halves, so ${Number.isInteger(2 * x) && Number.isInteger(2 * y) ? "it is within reach" : "this b needs finer steps than halves"}.`;
  } else {
    const inLine = v[0] * b2 - v[1] * b1 === 0;
    verdict = inLine
      ? hit
        ? "Hit, but here many pairs (c, d) work: v and w lie on one line, and so does b."
        : "v and w lie on one line, and b is on that line too, so infinitely many pairs reach it."
      : "v and w lie on one line, and b is off it. No combination can reach b: every cv + dw stays on the line.";
  }
  return (
    <Viz label="Reach b with a combination of v and w">
      <Controls>
        <Choice
          label="vectors"
          value={pair}
          onChange={(p: Pair) => setPair(p)}
          options={(Object.keys(PAIRS) as Pair[]).map((k) => ({ value: k, label: PAIRS[k].label }))}
        />
      </Controls>
      <Controls>
        <Stepper label="b₁" value={b1} min={-6} max={6} onChange={setB1} />
        <Stepper label="b₂" value={b2} min={-6} max={6} onChange={setB2} />
        <Stepper label="c" value={c} min={-10} max={10} onChange={setC} format={(n) => num(n / 2)} />
        <Stepper label="d" value={d} min={-10} max={10} onChange={setD} format={(n) => num(n / 2)} />
      </Controls>
      <p className="mono-line">
        {num(C)}({v.join(", ").replace(/-/g, "−")}) + {num(D)}({w.join(", ").replace(/-/g, "−")}) = <span className={hit ? "hot" : undefined}>({num(r[0])}, {num(r[1])})</span> · target b = ({num(b1)}, {num(b2)})
      </p>
      <Plot xmin={-8} xmax={8} ymin={-7} ymax={7} width={480} height={420} label={`The combination ${num(C)}v + ${num(D)}w and the target b.`}>
        {(s) => (
          <>
            {det === 0 ? (
              <line x1={s.x(-20 * v[0])} y1={s.y(-20 * v[1])} x2={s.x(20 * v[0])} y2={s.y(20 * v[1])} stroke="var(--link)" opacity={0.3} strokeWidth={6} />
            ) : null}
            <line x1={s.x(C * v[0])} y1={s.y(C * v[1])} x2={s.x(r[0])} y2={s.y(r[1])} stroke="currentColor" opacity={0.3} strokeDasharray="4 4" />
            <line x1={s.x(D * w[0])} y1={s.y(D * w[1])} x2={s.x(r[0])} y2={s.y(r[1])} stroke="currentColor" opacity={0.3} strokeDasharray="4 4" />
            <circle cx={s.x(b1)} cy={s.y(b2)} r={9} fill="none" stroke="var(--error)" strokeWidth={2} />
            <circle cx={s.x(b1)} cy={s.y(b2)} r={2.5} fill="var(--error)" />
            <Arrow s={s} x0={0} y0={0} x1={C * v[0]} y1={C * v[1]} color="var(--link)" />
            <Arrow s={s} x0={0} y0={0} x1={D * w[0]} y1={D * w[1]} color="var(--success)" />
            <Arrow s={s} x0={0} y0={0} x1={r[0]} y1={r[1]} color="currentColor" width={2.8} />
          </>
        )}
      </Plot>
      <Readout>{`Blue: cv. Green: dw. Black: their sum, the diagonal of the parallelogram. The ring is b. ${verdict}`}</Readout>
    </Viz>
  );
}
