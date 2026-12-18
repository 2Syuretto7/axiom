"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cube" | "cubeplus" | "fifth";
const FN: Record<Key, { name: string; f: (x: number) => number }> = {
  cube: { name: "f(x) = x³", f: (x) => x ** 3 },
  cubeplus: { name: "f(x) = x + x³/3", f: (x) => x + x ** 3 / 3 },
  fifth: { name: "f(x) = x⁵ + x", f: (x) => x ** 5 + x },
};
const EPS = [0.8, 0.4, 0.2, 0.1, 0.05];

/** Spivak's proof that the inverse of a continuous increasing function is continuous: δ is read off the graph of f. */
export function InverseEpsilon() {
  const [key, setKey] = useState<Key>("cube");
  const [ai, setAi] = useState(4);
  const [ei, setEi] = useState(0);
  const F = FN[key];
  const a = (ai - 4) / 4;
  const eps = EPS[ei];
  const b = F.f(a);
  const up = F.f(a + eps) - b;
  const down = b - F.f(a - eps);
  const delta = Math.min(up, down);
  return (
    <Viz label="continuity of an inverse function">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="a" value={ai} min={0} max={8} onChange={setAi} format={(k) => fmt((k - 4) / 4, 2)} />
        <Stepper label="ε" value={ei} min={0} max={EPS.length - 1} onChange={setEi} format={(k) => String(EPS[k])} />
      </Controls>
      <Plot xmin={-2} xmax={2} ymin={-3} ymax={3} width={460} height={320} label={`Graph of ${F.name}. The vertical band has half-width ε = ${eps} around a = ${fmt(a, 2)}; the horizontal band has half-width δ = ${fmt(delta, 4)} around f(a).`}>
        {(s) => (
          <>
            <rect x={s.x(a - eps)} y={s.y(3)} width={s.x(a + eps) - s.x(a - eps)} height={s.y(-3) - s.y(3)} fill="var(--link)" opacity={0.1} />
            <rect x={s.x(-2)} y={s.y(b + delta)} width={s.x(2) - s.x(-2)} height={s.y(b - delta) - s.y(b + delta)} fill="var(--success)" opacity={0.18} />
            <path d={curve(F.f, -2, 2, s, 400)} fill="none" stroke="currentColor" strokeWidth={2} />
            <line x1={s.x(a - eps)} y1={s.y(F.f(a - eps))} x2={s.x(-2)} y2={s.y(F.f(a - eps))} stroke="var(--link)" strokeDasharray="4 3" />
            <line x1={s.x(a + eps)} y1={s.y(F.f(a + eps))} x2={s.x(-2)} y2={s.y(F.f(a + eps))} stroke="var(--link)" strokeDasharray="4 3" />
            <circle cx={s.x(a)} cy={s.y(b)} r={4} fill="currentColor" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        f(a + ε) − f(a) = {fmt(up, 4)} · f(a) − f(a − ε) = {fmt(down, 4)} · δ = smaller = {fmt(delta, 4)}
      </p>
      <Readout>
        {`Every y within δ = ${fmt(delta, 4)} of f(a) lies between f(a − ε) and f(a + ε). Since f is increasing, so is f⁻¹, and f⁻¹(y) lies between a − ε and a + ε. The green band is mapped by f⁻¹ inside the blue one. ${key === "cube" && a === 0 ? "At a = 0 the graph is flat, so δ = ε³ is tiny compared with ε: the inverse, the cube root, is continuous but very steep here." : ""}`}
      </Readout>
    </Viz>
  );
}
