"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cont" | "jump" | "point";
const C = 1;
const FN: Record<Key, { name: string; f: (x: number) => number; F: (x: number) => number }> = {
  cont: { name: "f(t) = 1 + t² (continuous at 1)", f: (t) => 1 + t * t, F: (x) => x + x ** 3 / 3 },
  jump: { name: "f(t) = 1 for t < 1, 2 for t ≥ 1 (jump at 1)", f: (t) => (t < 1 ? 1 : 2), F: (x) => (x < 1 ? x : 1 + 2 * (x - 1)) },
  point: { name: "f(t) = 1, except f(1) = 3 (one bad point)", f: (t) => (t === 1 ? 3 : 1), F: (x) => x },
};
const H = [0.5, 0.25, 0.1, 0.05, 0.01, 0.001];

function infsup(f: (x: number) => number, a: number, b: number) {
  let m = Infinity;
  let M = -Infinity;
  for (let k = 0; k <= 400; k++) {
    const v = f(a + ((b - a) * k) / 400);
    m = Math.min(m, v);
    M = Math.max(M, v);
  }
  return { m, M };
}

/** The quotient (F(c + h) − F(c))/h is an average of f over [c, c + h], trapped between the infimum and supremum there. */
export function AverageSqueeze() {
  const [key, setKey] = useState<Key>("cont");
  const [hi, setHi] = useState(0);
  const [side, setSide] = useState<"right" | "left">("right");
  const P = FN[key];
  const h = side === "right" ? H[hi] : -H[hi];
  const lo = Math.min(C, C + h);
  const up = Math.max(C, C + h);
  const { m, M } = infsup(P.f, lo, up);
  const q = (P.F(C + h) - P.F(C)) / h;
  return (
    <Viz label="the first fundamental theorem">
      <Controls>
        <Choice label="Integrand" value={key} onChange={(k) => { setKey(k); setHi(0); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Choice label="Side" value={side} onChange={setSide} options={[{ value: "right", label: "h > 0" }, { value: "left", label: "h < 0" }]} />
        <Stepper label="|h|" value={hi} min={0} max={H.length - 1} onChange={setHi} format={(i) => String(H[i])} />
      </Controls>
      <Plot xmin={0} xmax={2} ymin={0} ymax={3.4} width={460} height={260} label={`The integrand ${P.name}, with the strip between c = 1 and c + h shaded at the height of the average value.`}>
        {(s) => (
          <>
            <rect x={s.x(lo)} y={s.y(q)} width={Math.max(s.x(up) - s.x(lo), 1)} height={s.y(0) - s.y(q)} fill="var(--success)" opacity={0.3} />
            <path d={curve(P.f, 0, 2, s, 800, 1e4, 0.5)} fill="none" stroke="currentColor" strokeWidth={2} />
            {key === "point" ? <circle cx={s.x(1)} cy={s.y(3)} r={4} fill="currentColor" /> : null}
            <line x1={s.x(C)} y1={s.y(0)} x2={s.x(C)} y2={s.y(3.4)} stroke="var(--link)" strokeDasharray="4 3" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        inf f = {fmt(m, 5)} ≤ (F(1 + h) − F(1))/h = {fmt(q, 5)} ≤ sup f = {fmt(M, 5)} · f(1) = {fmt(P.f(C), 3)}
      </p>
      <Readout>
        {key === "cont"
          ? "f is continuous at 1, so the infimum and supremum on the strip both tend to f(1) = 2, and the quotient is squeezed to f(1): F′(1) = f(1)."
          : key === "jump"
            ? "From the right the quotient is 2, from the left it is 1. F has a corner at 1: no derivative, because f jumps there."
            : "The quotient is 1 for every h, so F′(1) = 1 exists, but f(1) = 3. Changing f at one point changes nothing about F, so F′(1) need not equal f(1) where f is discontinuous."}
      </Readout>
    </Viz>
  );
}
