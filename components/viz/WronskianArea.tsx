"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const EQS: Record<string, { label: string; p: (t: number) => number; q: (t: number) => number; P: (t: number) => number; text: string }> = {
  swing: { label: "swing", p: () => 0, q: (t) => 1 + 0.6 * Math.cos(2 * t), P: () => 0, text: "x'' + (1 + 0.6 cos 2t)x = 0" },
  friction: { label: "friction", p: () => 0.3, q: () => 1, P: (t) => 0.3 * t, text: "x'' + 0.3x' + x = 0" },
  pumping: { label: "varying friction", p: (t) => 0.8 * Math.sin(t), q: () => 1, P: (t) => 0.8 * (1 - Math.cos(t)), text: "x'' + 0.8 sin t · x' + x = 0" },
};

/** Arnold section 27.6: Liouville's theorem for x'' + p(t)x' + q(t)x = 0. The parallelogram spanned by the phase points of two solutions has area W(t) = W(0) exp(−∫p). */
export function WronskianArea({ eq = "pumping" }: Record<string, string>) {
  const [key, setKey] = useState(EQS[eq] ? eq : "pumping");
  const [t4, setT] = useState(8);
  const E = EQS[key];
  const t1 = t4 / 4;
  const n = Math.max(1, Math.round(t1 * 200));
  const h = t1 / n;
  const F = (t: number, x: number, v: number): [number, number] => [v, -E.p(t) * v - E.q(t) * x];
  const run = (x0: number, v0: number): [number, number][] => {
    let x = x0;
    let v = v0;
    const out: [number, number][] = [[x, v]];
    for (let i = 0; i < n; i++) {
      const t = i * h;
      const a = F(t, x, v);
      const b = F(t + h / 2, x + (h / 2) * a[0], v + (h / 2) * a[1]);
      const c = F(t + h / 2, x + (h / 2) * b[0], v + (h / 2) * b[1]);
      const d = F(t + h, x + h * c[0], v + h * c[1]);
      x += (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]);
      v += (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]);
      out.push([x, v]);
    }
    return out;
  };
  const u = run(1, 0);
  const w = run(0, 1);
  const [ux, uv] = u[u.length - 1];
  const [wx, wv] = w[w.length - 1];
  const W = ux * wv - wx * uv;
  const L = 2.2;
  const cl = (z: number) => Math.max(-L, Math.min(L, z));
  return (
    <Viz label="The Wronskian as an area">
      <Controls>
        <Choice label="equation" options={Object.entries(EQS).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="t" value={t4} min={0} max={60} onChange={setT} format={(v) => fmt(v / 4, 2)} />
      </Controls>
      <Plot xmin={-L} xmax={L} ymin={-L} ymax={L} width={340} height={340} label={`Phase points (x, x') of two solutions of ${E.text} and the parallelogram they span at t = ${fmt(t1, 2)}.`}>
        {(s) => (
          <>
            <polyline points={u.filter((_, i) => i % 4 === 0).map(([x, v]) => `${s.x(cl(x)).toFixed(1)},${s.y(cl(v)).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeOpacity={0.5} />
            <polyline points={w.filter((_, i) => i % 4 === 0).map(([x, v]) => `${s.x(cl(x)).toFixed(1)},${s.y(cl(v)).toFixed(1)}`).join(" ")} fill="none" stroke="var(--error)" strokeOpacity={0.5} />
            <polygon
              points={[
                [0, 0],
                [ux, uv],
                [ux + wx, uv + wv],
                [wx, wv],
              ]
                .map(([x, y]) => `${s.x(cl(x)).toFixed(1)},${s.y(cl(y)).toFixed(1)}`)
                .join(" ")}
              fill="var(--success)"
              fillOpacity={0.3}
              stroke="var(--success)"
              strokeWidth={1.5}
            />
            <circle cx={s.x(cl(ux))} cy={s.y(cl(uv))} r={3.5} fill="var(--link)" />
            <circle cx={s.x(cl(wx))} cy={s.y(cl(wv))} r={3.5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {E.text}. Blue: the solution starting at (x, x&apos;) = (1, 0); red: the one starting at (0, 1). The green parallelogram they span has area W(t) = {fmt(W, 4)} at t = {fmt(t1, 2)}, and Liouville&apos;s formula predicts W(0)·exp(−∫p) = {fmt(Math.exp(-E.P(t1)), 4)}.{" "}
        {key === "swing" ? "With no friction the trace of the system is 0 and the area never changes, however the parallelogram is sheared." : key === "friction" ? "Constant friction shrinks every area at the steady rate e^(−0.3t)." : "Where the friction coefficient is negative (sin t < 0) the area grows again; over a whole period 2π it returns exactly to its starting value."}
      </Readout>
    </Viz>
  );
}
