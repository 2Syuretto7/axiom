"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "texp" | "atan" | "log" | "sq";
type Ex = { name: string; u: (t: number) => number; v: (t: number) => number; du: (t: number) => number; dv: (t: number) => number; a: number; bmax: number; udv: string; vdu: string };
const EX: Record<Key, Ex> = {
  texp: { name: "u = x, v = eˣ: ∫ x eˣ dx", u: (t) => t, v: Math.exp, du: () => 1, dv: Math.exp, a: 0, bmax: 1.6, udv: "∫ x eˣ dx", vdu: "∫ eˣ dx" },
  atan: { name: "u = arctan x, v = x: ∫ arctan x dx", u: Math.atan, v: (t) => t, du: (t) => 1 / (1 + t * t), dv: () => 1, a: 0, bmax: 3, udv: "∫ arctan x dx", vdu: "∫ x/(1 + x²) dx" },
  log: { name: "u = ln x, v = x: ∫ ln x dx", u: Math.log, v: (t) => t, du: (t) => 1 / t, dv: () => 1, a: 1, bmax: 7, udv: "∫ ln x dx", vdu: "∫ 1 dx" },
  sq: { name: "u = x², v = sin x: ∫ x² cos x dx", u: (t) => t * t, v: Math.sin, du: (t) => 2 * t, dv: Math.cos, a: 0, bmax: 1.5, udv: "∫ x² cos x dx", vdu: "∫ 2x sin x dx" },
};

function integral(f: (t: number) => number, a: number, b: number) {
  const n = 2000;
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h);
  return s * h;
}

/** Integration by parts as areas: the curve (u(x), v(x)) splits the rectangle uv into ∫u dv (left of the curve) and ∫v du (below it). */
export function PartsArea() {
  const [key, setKey] = useState<Key>("texp");
  const [bi, setBi] = useState(8);
  const E = EX[key];
  const b = E.a + ((E.bmax - E.a) * bi) / 10;
  const N = 120;
  const ts = Array.from({ length: N + 1 }, (_, i) => E.a + ((b - E.a) * i) / N);
  const ua = E.u(E.a), va = E.v(E.a), ub = E.u(b), vb = E.v(b);
  const I1 = integral((t) => E.u(t) * E.dv(t), E.a, b);
  const I2 = integral((t) => E.v(t) * E.du(t), E.a, b);
  const U = E.u(E.bmax) * 1.08;
  const V = E.v(E.bmax) * 1.08;
  return (
    <Viz label="integration by parts as areas">
      <Controls>
        <Choice label="Pair" value={key} onChange={(v) => { setKey(v); setBi(8); }} options={(Object.keys(EX) as Key[]).map((v) => ({ value: v, label: EX[v].name }))} />
        <Stepper label="upper limit b" value={bi} min={1} max={10} onChange={setBi} format={(i) => fmt(E.a + ((E.bmax - E.a) * i) / 10, 3)} />
      </Controls>
      <p className="mono-line">
        <span style={{ color: "var(--link)" }}>∫u dv = {fmt(I1, 4)}</span> + <span style={{ color: "var(--error)" }}>∫v du = {fmt(I2, 4)}</span> = {fmt(I1 + I2, 4)} · <span className="hot">uv|ₐᵇ = {fmt(ub * vb, 4)} − {fmt(ua * va, 4)} = {fmt(ub * vb - ua * va, 4)}</span>
      </p>
      <Plot xmin={-U * 0.06} xmax={U} ymin={-V * 0.06} ymax={V} width={440} height={320} label={`The curve traced by the point (u, v) as x runs from ${fmt(E.a, 2)} to ${fmt(b, 2)}, splitting the rectangle into two areas.`}>
        {(s) => {
          const curvePts = ts.map((t) => `${s.x(E.u(t))},${s.y(E.v(t))}`);
          const blue = [`${s.x(0)},${s.y(va)}`, ...curvePts, `${s.x(0)},${s.y(vb)}`].join(" ");
          const red = [`${s.x(ua)},${s.y(0)}`, ...curvePts, `${s.x(ub)},${s.y(0)}`].join(" ");
          return (
            <>
              <polygon points={blue} fill="var(--link)" opacity={0.35} />
              <polygon points={red} fill="var(--error)" opacity={0.3} />
              <rect x={s.x(0)} y={s.y(vb)} width={s.x(ub) - s.x(0)} height={s.y(0) - s.y(vb)} fill="none" stroke="currentColor" strokeDasharray="4 3" />
              {ua * va > 0 ? <rect x={s.x(0)} y={s.y(va)} width={s.x(ua) - s.x(0)} height={s.y(0) - s.y(va)} fill="currentColor" opacity={0.12} /> : null}
              <polyline points={curvePts.join(" ")} fill="none" stroke="currentColor" strokeWidth={2.2} />
              <circle cx={s.x(ub)} cy={s.y(vb)} r={4} fill="currentColor" />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`Horizontal axis u, vertical axis v. As x runs from a to b the point (u(x), v(x)) traces the curve. The blue region, between the curve and the v-axis, has area ${E.udv}; the red region, between the curve and the u-axis, has area ${E.vdu}. Together they fill the big dashed rectangle u(b)v(b), apart from the small grey rectangle u(a)v(a). That is integration by parts: ∫u dv = uv − ∫v du.`}
      </Readout>
    </Viz>
  );
}
