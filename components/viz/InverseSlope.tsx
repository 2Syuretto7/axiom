"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sq" | "exp" | "sin" | "tan" | "cube";
const FN: Record<Key, { name: string; inv: string; f: (x: number) => number; d: (x: number) => number; lo: number; hi: number; win: number }> = {
  sq: { name: "x² (x ≥ 0)", inv: "√x", f: (x) => x * x, d: (x) => 2 * x, lo: 0, hi: 2, win: 4.2 },
  exp: { name: "eˣ", inv: "ln x", f: Math.exp, d: Math.exp, lo: -2, hi: 1.3, win: 3.8 },
  sin: { name: "sin x (−π/2 ≤ x ≤ π/2)", inv: "sin⁻¹ x", f: Math.sin, d: Math.cos, lo: -Math.PI / 2, hi: Math.PI / 2, win: 2 },
  tan: { name: "tan x (−π/2 < x < π/2)", inv: "tan⁻¹ x", f: Math.tan, d: (x) => 1 / Math.cos(x) ** 2, lo: -1.3, hi: 1.3, win: 3.2 },
  cube: { name: "x³", inv: "∛x", f: (x) => x ** 3, d: (x) => 3 * x * x, lo: -1.5, hi: 1.5, win: 3.2 },
};
const N = 24;

/** A graph, its reflection in y = x, and the two tangent lines: reflection turns slope m into 1/m. */
export function InverseSlope() {
  const [key, setKey] = useState<Key>("sq");
  const [i, setI] = useState(16);
  const F = FN[key];
  const a = F.lo + ((F.hi - F.lo) * i) / N;
  const b = F.f(a);
  const m = F.d(a);
  const W = F.win;
  const L = 0.9;
  // Tangent to f at (a, b) along direction (1, m), and to f⁻¹ at (b, a) along (m, 1), both of fixed length.
  const n1 = Math.hypot(1, m);
  return (
    <Viz label="the slope of an inverse function">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setI(16); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `f(x) = ${FN[k].name}` }))} />
      </Controls>
      <Controls>
        <Stepper label="a" value={i} min={0} max={N} onChange={setI} format={(n) => fmt(F.lo + ((F.hi - F.lo) * n) / N, 3)} />
      </Controls>
      <p className="mono-line">
        f at ({fmt(a, 3)}, {fmt(b, 3)}): slope {fmt(m, 4)} · f⁻¹ = {F.inv} at ({fmt(b, 3)}, {fmt(a, 3)}): <span className="hot">slope {Math.abs(m) < 1e-9 ? "undefined (vertical)" : fmt(1 / m, 4)}</span>
      </p>
      <Plot xmin={-W} xmax={W} ymin={-W} ymax={W} width={380} height={380} label={`Graphs of f(x) = ${F.name} and its inverse ${F.inv}, reflected in y = x, with tangent lines at corresponding points.`}>
        {(s) => {
          const pts: string[] = [];
          for (let k = 0; k <= 300; k++) {
            const t = F.lo + ((F.hi - F.lo) * k) / 300;
            const y = F.f(t);
            if (!Number.isFinite(y) || Math.abs(y) > W * 1.5) continue;
            pts.push(`${pts.length ? "L" : "M"}${s.x(y).toFixed(2)} ${s.y(t).toFixed(2)}`);
          }
          return (
            <>
              <line x1={s.x(-W)} y1={s.y(-W)} x2={s.x(W)} y2={s.y(W)} stroke="currentColor" opacity={0.3} strokeDasharray="4 5" />
              <path d={curve(F.f, F.lo, F.hi, s, 300, W * 1.5)} fill="none" stroke="currentColor" strokeWidth={2.2} />
              <path d={pts.join(" ")} fill="none" stroke="var(--link)" strokeWidth={2.2} />
              <line x1={s.x(a - L / n1)} y1={s.y(b - (L * m) / n1)} x2={s.x(a + L / n1)} y2={s.y(b + (L * m) / n1)} stroke="currentColor" strokeWidth={1.6} opacity={0.75} />
              <line x1={s.x(b - (L * m) / n1)} y1={s.y(a - L / n1)} x2={s.x(b + (L * m) / n1)} y2={s.y(a + L / n1)} stroke="var(--link)" strokeWidth={1.6} opacity={0.85} />
              <circle cx={s.x(a)} cy={s.y(b)} r={4} fill="currentColor" />
              <circle cx={s.x(b)} cy={s.y(a)} r={4} fill="var(--link)" />
            </>
          );
        }}
      </Plot>
      <Readout>
        {Math.abs(m) < 1e-9
          ? "Here f has a horizontal tangent, so the reflected tangent is vertical: the inverse has no derivative at this point."
          : `Reflecting in y = x swaps rise and run, so the slope ${fmt(m, 4)} of f at x = ${fmt(a, 3)} becomes ${fmt(1 / m, 4)} for f⁻¹ at x = ${fmt(b, 3)}. Note the two slopes belong to different x-values: the point (a, b) and its mirror (b, a).`}
      </Readout>
    </Viz>
  );
}
