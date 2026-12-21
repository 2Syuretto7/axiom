"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { lineKind, rk1, zeros } from "./ode";

type Mode = "oscillator" | "firefly";

/** Strogatz chapter 4: the flow θ′ = ω − a sin θ on the circle (or, for fireflies, the phase difference φ′ = Ω − ω − A sin φ), drawn on the circle, as a graph over one turn, and as a solution in time. */
export function CircleFlow({ mode = "oscillator" }: Record<string, string>) {
  const m: Mode = mode === "firefly" ? "firefly" : "oscillator";
  // oscillator: p = ω (in tenths), q = a (in tenths). firefly: p = Ω (in tenths, with ω = 1), q = A (in tenths).
  const [p10, setP] = useState(m === "firefly" ? 14 : 10);
  const [q10, setQ] = useState(m === "firefly" ? 5 : 8);
  const p = p10 / 10;
  const q = q10 / 10;
  const mu = m === "firefly" ? p - 1 : p;
  const f = (th: number) => mu - q * Math.sin(th);
  const fixed = zeros(f, -Math.PI, Math.PI, 1200, 1e-7).filter((z) => z < Math.PI - 1e-9);
  const kinds = fixed.map((z) => lineKind(f, z));
  const T = Math.abs(mu) > q ? (2 * Math.PI) / Math.sqrt(mu * mu - q * q) : Infinity;
  const sol = rk1((_t, th) => f(th), 0, -Math.PI / 2 + 0.3, 0.02, 2000, 1e6);
  const tmax = 40;
  const ymax = Math.max(8, ...sol.map(([, th]) => Math.abs(th)).slice(0, 2001));
  const R = 70;
  const cx = 90;
  const cy = 90;
  const ticks = Array.from({ length: 24 }, (_, i) => -Math.PI + (i * 2 * Math.PI) / 24);
  const name = m === "firefly" ? "φ" : "θ";

  return (
    <Viz label={m === "firefly" ? "A firefly and a flashing light" : "The nonuniform oscillator"}>
      <Controls>
        {m === "firefly" ? (
          <>
            <Stepper label="Ω" value={p10} min={0} max={30} onChange={setP} format={(v) => fmt(v / 10, 1)} />
            <Stepper label="A" value={q10} min={1} max={15} onChange={setQ} format={(v) => fmt(v / 10, 1)} />
          </>
        ) : (
          <>
            <Stepper label="ω" value={p10} min={1} max={20} onChange={setP} format={(v) => fmt(v / 10, 1)} />
            <Stepper label="a" value={q10} min={0} max={20} onChange={setQ} format={(v) => fmt(v / 10, 1)} />
          </>
        )}
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <svg viewBox="0 0 180 180" role="img" aria-label={`The flow on the circle, with ${fixed.length} fixed points.`} style={{ width: 180 }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="currentColor" opacity={0.5} />
          {ticks.map((th, i) => {
            const v = f(th);
            if (Math.abs(v) < 0.02) return null;
            const dir = v > 0 ? 1 : -1;
            const x = cx + R * Math.cos(th);
            const y = cy - R * Math.sin(th);
            // Tangent direction of increasing θ is (−sin θ, cos θ) in maths coordinates.
            const tx = -Math.sin(th) * dir;
            const ty = -Math.cos(th) * dir;
            const L = 4 + 6 * Math.min(1, Math.abs(v) / 2);
            return <path key={i} d={`M${x - tx * L} ${y - ty * L}L${x + tx * L} ${y + ty * L}`} stroke="var(--link)" strokeWidth={2} />;
          })}
          {ticks.map((th, i) => {
            const v = f(th);
            if (Math.abs(v) < 0.02) return null;
            const dir = v > 0 ? 1 : -1;
            const x = cx + R * Math.cos(th);
            const y = cy - R * Math.sin(th);
            const tx = -Math.sin(th) * dir;
            const ty = -Math.cos(th) * dir;
            const L = 4 + 6 * Math.min(1, Math.abs(v) / 2);
            const hx = x + tx * L;
            const hy = y + ty * L;
            return <path key={`h${i}`} d={`M${hx} ${hy}L${hx - tx * 4 - ty * 3} ${hy - ty * 4 + tx * 3}L${hx - tx * 4 + ty * 3} ${hy - ty * 4 - tx * 3}Z`} fill="var(--link)" />;
          })}
          {fixed.map((z, i) => (
            <circle key={`z${i}`} cx={cx + R * Math.cos(z)} cy={cy - R * Math.sin(z)} r={5} fill={kinds[i] === "stable" ? "currentColor" : "var(--canvas)"} stroke="currentColor" strokeWidth={1.5} />
          ))}
          <text x={cx + R + 4} y={cy + 4} fontSize={10} fill="currentColor" opacity={0.6}>
            0
          </text>
        </svg>
        <Plot xmin={-Math.PI} xmax={Math.PI} ymin={-3.5} ymax={3.5} width={260} height={200} label={`The graph of ${name}′ over one turn.`}>
          {(s) => (
            <>
              <path d={curve(f, -Math.PI, Math.PI, s, 300)} fill="none" stroke="var(--link)" strokeWidth={2} />
              {fixed.map((z, i) => (
                <circle key={i} cx={s.x(z)} cy={s.y(0)} r={4.5} fill={kinds[i] === "stable" ? "currentColor" : "var(--canvas)"} stroke="currentColor" strokeWidth={1.5} />
              ))}
            </>
          )}
        </Plot>
        <Plot xmin={0} xmax={tmax} ymin={-ymax} ymax={ymax} width={260} height={200} label={`The solution ${name}(t), not reduced modulo 2π.`}>
          {(s) => (
            <path
              d={sol
                .filter(([t]) => t <= tmax)
                .map(([t, th], i) => `${i ? "L" : "M"}${s.x(t).toFixed(1)} ${s.y(Math.max(-ymax, Math.min(ymax, th))).toFixed(1)}`)
                .join(" ")}
              fill="none"
              stroke="var(--success)"
              strokeWidth={2}
            />
          )}
        </Plot>
      </div>
      <Readout>
        {m === "firefly"
          ? `The phase difference φ = Θ − θ between the light (frequency Ω = ${fmt(p, 1)}) and the firefly (natural frequency ω = 1) obeys φ′ = ${fmt(mu, 1)} − ${fmt(q, 1)} sin φ. ${
              Number.isFinite(T)
                ? `|Ω − ω| > A, so the firefly cannot keep up: φ drifts, slipping a whole cycle every ${fmt(T, 2)} time units.`
                : `|Ω − ω| ≤ A, so the firefly is entrained: it flashes at frequency Ω, with the stable phase difference φ* = ${fixed.length ? fmt(fixed[kinds.indexOf("stable") >= 0 ? kinds.indexOf("stable") : 0], 3) : "0"}. (positive when the firefly lags the light). The range of entrainment is ${fmt(1 - q, 1)} ≤ Ω ≤ ${fmt(1 + q, 1)}.`
            }`
          : `θ′ = ${fmt(p, 1)} − ${fmt(q, 1)} sin θ. ${
              Number.isFinite(T)
                ? `With a < ω there are no fixed points, and θ goes round for ever with period T = 2π/√(ω² − a²) = ${fmt(T, 3)}, slowest near θ = π/2 where the flow is weakest.`
                : fixed.length === 1
                  ? "With a = ω the two fixed points have merged at θ = π/2 in a saddle-node: the oscillation has stopped."
                  : `With a > ω the flow has a stable fixed point and an unstable one, and every solution except the unstable equilibrium settles down: no oscillation.`
            }`}
      </Readout>
    </Viz>
  );
}
