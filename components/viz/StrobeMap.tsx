"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { type Pt, pts } from "./ode";

/** Strogatz section 8.7: Poincaré maps of forced systems, obtained by strobing once per drive period. For the forced RC circuit x′ + x = A sin ωt the strobe map is P(x) = e^(−2π/ω)x + c, a contraction with a unique, globally attracting fixed point. For the forced double-well Duffing oscillator x″ + 0.25x′ − x + x³ = γ cos t, the strobe points of one solution settle on a fixed point or a periodic orbit for weak forcing and scatter over a strange attractor for γ = 0.3. */
export function StrobeMap({ system = "rc" }: Record<string, string>) {
  const [key, setKey] = useState(system === "duffing" ? "duffing" : "rc");
  const [kw, setKw] = useState(4);
  const [kg, setKg] = useState(3);
  if (key === "rc") {
    const w = kw / 4;
    const T = (2 * Math.PI) / w;
    const c3 = -w / (1 + w * w);
    const c2 = 1 / (1 + w * w);
    const lam = Math.exp(-T);
    const P = (x: number) => lam * x + c3 * (1 - lam);
    const sol = (x0: number) => Array.from({ length: 401 }, (_, i) => {
      const t = (5 * T * i) / 400;
      return [t, (x0 - c3) * Math.exp(-t) + c2 * Math.sin(w * t) + c3 * Math.cos(w * t)] as Pt;
    });
    const hits = [2];
    for (let i = 0; i < 6; i++) hits.push(P(hits[i]));
    const cob: Pt[] = [[hits[0], -2.2]];
    for (let i = 0; i + 1 < hits.length; i++) cob.push([hits[i], hits[i + 1]], [hits[i + 1], hits[i + 1]]);
    return (
      <Viz label="Strobing a forced system">
        <Controls>
          <Choice label="system" options={[{ value: "rc", label: "forced RC circuit" }, { value: "duffing", label: "forced Duffing" }]} value={key} onChange={setKey} />
          <Stepper label="ω" value={kw} min={1} max={12} onChange={setKw} format={(v) => fmt(v / 4, 2)} />
        </Controls>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Plot xmin={0} xmax={5 * T} ymin={-2.2} ymax={2.2} width={320} height={260} label="Two solutions of x′ + x = sin ωt over five drive periods, with the strobe times marked.">
            {(s) => (
              <>
                {Array.from({ length: 6 }, (_, i) => (
                  <line key={i} x1={s.x(i * T)} y1={s.y(-2.2)} x2={s.x(i * T)} y2={s.y(2.2)} stroke="currentColor" strokeOpacity={0.2} />
                ))}
                <polyline points={pts(sol(2), s)} fill="none" stroke="var(--link)" strokeWidth={1.4} />
                <polyline points={pts(sol(-1.5), s)} fill="none" stroke="var(--success)" strokeWidth={1.4} />
              </>
            )}
          </Plot>
          <Plot xmin={-2.2} xmax={2.2} ymin={-2.2} ymax={2.2} width={240} height={260} label="The strobe map P, the diagonal and a cobweb.">
            {(s) => (
              <>
                <path d={curve((x) => x, -2.2, 2.2, s, 2)} fill="none" stroke="currentColor" strokeOpacity={0.4} />
                <path d={curve(P, -2.2, 2.2, s, 2)} fill="none" stroke="var(--link)" strokeWidth={2} />
                <polyline points={pts(cob, s)} fill="none" stroke="var(--error)" strokeWidth={1.2} />
              </>
            )}
          </Plot>
        </div>
        <Readout>
          ω = {fmt(w, 2)}, A = 1. The strobe map is P(x) = {fmt(lam, 4)}x {c3 * (1 - lam) < 0 ? "−" : "+"} {fmt(Math.abs(c3 * (1 - lam)), 4)}, with slope e^(−2π/ω) &lt; 1, so its unique fixed point x* = {fmt(c3, 4)} attracts every start. That fixed point is the forced
          oscillation the circuit settles into.
        </Readout>
      </Viz>
    );
  }
  const g = kg / 10;
  const h = (2 * Math.PI) / 200;
  let x = 1;
  let v = 0;
  let t = 0;
  const G = (tt: number, a: number, b: number): Pt => [b, -0.25 * b + a - a * a * a + g * Math.cos(tt)];
  const strobe: Pt[] = [];
  for (let n = 0; n < 700; n++) {
    for (let i = 0; i < 200; i++) {
      const k1 = G(t, x, v);
      const k2 = G(t + h / 2, x + (h / 2) * k1[0], v + (h / 2) * k1[1]);
      const k3 = G(t + h / 2, x + (h / 2) * k2[0], v + (h / 2) * k2[1]);
      const k4 = G(t + h, x + h * k3[0], v + h * k3[1]);
      x += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      v += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      t += h;
    }
    if (n >= 100) strobe.push([x, v]);
  }
  const distinct: Pt[] = [];
  for (const p of strobe) if (!distinct.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.01)) distinct.push(p);
  return (
    <Viz label="Strobing a forced system">
      <Controls>
        <Choice label="system" options={[{ value: "rc", label: "forced RC circuit" }, { value: "duffing", label: "forced Duffing" }]} value={key} onChange={setKey} />
        <Stepper label="forcing γ" value={kg} min={1} max={5} onChange={setKg} format={(w) => fmt(w / 10, 1)} />
      </Controls>
      <Plot xmin={-2} xmax={2} ymin={-1.5} ymax={1.5} width={460} height={340} label={`600 strobe points (x, x′) at times t = 2πn of x″ + 0.25x′ − x + x³ = ${fmt(g, 1)} cos t.`}>
        {(s) => (
          <>
            {strobe.map((p, i) => (
              <circle key={i} cx={s.x(p[0])} cy={s.y(p[1])} r={1.3} fill="var(--link)" />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        γ = {fmt(g, 1)}.{" "}
        {distinct.length <= 8
          ? `The strobe points settle on ${distinct.length} point${distinct.length === 1 ? "" : "s"}: a periodic solution whose period is ${distinct.length} drive period${distinct.length === 1 ? "" : "s"}, a fixed point of P${distinct.length === 1 ? "" : ` to the power ${distinct.length}`}.`
          : "The strobe points never settle: they scatter over a folded, layered set, a strange attractor of the Poincaré map. This is chaos, the subject of units 18 to 20."}
      </Readout>
    </Viz>
  );
}
