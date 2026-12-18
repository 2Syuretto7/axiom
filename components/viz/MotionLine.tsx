"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cubic" | "stone" | "train";
const M: Record<Key, { name: string; s: (t: number) => number; v: (t: number) => number; a: (t: number) => number; T: number; smin: number; smax: number }> = {
  cubic: { name: "s = t³ − 9t² + 24t + 4", s: (t) => t ** 3 - 9 * t * t + 24 * t + 4, v: (t) => 3 * t * t - 18 * t + 24, a: (t) => 6 * t - 18, T: 5.5, smin: 0, smax: 40 },
  stone: { name: "s = −4.9t² + 14.7t + 40", s: (t) => -4.9 * t * t + 14.7 * t + 40, v: (t) => -9.8 * t + 14.7, a: () => -9.8, T: 4.7, smin: 0, smax: 55 },
  train: { name: "s = t³ − 8t", s: (t) => t ** 3 - 8 * t, v: (t) => 3 * t * t - 8, a: (t) => 6 * t, T: 3.5, smin: -8, smax: 16 },
};
const N = 50;

/** A particle on a line: position, velocity and acceleration, and whether it is speeding up. */
export function MotionLine() {
  const [key, setKey] = useState<Key>("cubic");
  const [i, setI] = useState(0);
  const P = M[key];
  const t = (P.T * i) / N;
  const s = P.s(t);
  const v = P.v(t);
  const a = P.a(t);
  const W = 460;
  const lx = (y: number) => 24 + ((y - P.smin) / (P.smax - P.smin)) * (W - 48);
  const eps = 1e-9;
  const state =
    Math.abs(v) < 1e-6 ? "momentarily at rest" : Math.abs(a) < eps ? "moving at constant speed for an instant" : v * a > 0 ? "speeding up (v and a have the same sign)" : "slowing down (v and a have opposite signs)";
  return (
    <Viz label="motion along a line">
      <Controls>
        <Choice label="Position" value={key} onChange={(k) => { setKey(k); setI(0); }} options={(Object.keys(M) as Key[]).map((k) => ({ value: k, label: M[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="t" value={i} min={0} max={N} onChange={setI} format={(n) => fmt((P.T * n) / N, 2)} />
      </Controls>
      <p className="mono-line">
        s = {fmt(s, 3)} · v = {fmt(v, 3)} · a = {fmt(a, 3)} · <span className="hot">{state}</span>
      </p>
      <Plot xmin={0} xmax={P.T} ymin={P.smin} ymax={P.smax} width={W} height={220} label={`Graph of position against time, ${P.name}, up to t = ${fmt(t, 2)}.`}>
        {(sc) => (
          <>
            <path d={curve(P.s, 0, P.T, sc, 300)} fill="none" stroke="currentColor" strokeWidth={1.2} opacity={0.25} />
            <path d={curve(P.s, 0, Math.max(t, 1e-6), sc, 300)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
            <circle cx={sc.x(t)} cy={sc.y(s)} r={4.5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <svg viewBox={`0 0 ${W} 70`} role="img" aria-label={`The particle at position ${fmt(s, 3)} on the line, moving with velocity ${fmt(v, 3)}.`} style={{ width: "100%", maxWidth: W }}>
        <defs>
          <marker id="motion-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
          </marker>
        </defs>
        <line x1={24} x2={W - 24} y1={40} y2={40} stroke="currentColor" opacity={0.5} />
        {[0, 0.25, 0.5, 0.75, 1].map((q) => {
          const y = P.smin + q * (P.smax - P.smin);
          return (
            <g key={q}>
              <line x1={lx(y)} x2={lx(y)} y1={36} y2={44} stroke="currentColor" opacity={0.5} />
              <text x={lx(y)} y={62} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.6}>{fmt(y, 1)}</text>
            </g>
          );
        })}
        {Math.abs(v) > 1e-6 ? (
          <line x1={lx(s)} x2={lx(s) + Math.sign(v) * Math.min(120, 8 + Math.abs(v) * 4)} y1={22} y2={22} stroke="var(--link)" strokeWidth={2.4} markerEnd="url(#motion-arrow)" />
        ) : null}
        <circle cx={lx(s)} cy={40} r={7} fill="var(--link)" />
      </svg>
      <Readout>
        {`At t = ${fmt(t, 2)} the particle is ${v > 1e-6 ? "moving forward" : v < -1e-6 ? "moving backward" : "at rest"} at speed ${fmt(Math.abs(v), 3)}, and it is ${state}. The arrow shows the velocity; its length is the speed.`}
      </Readout>
    </Viz>
  );
}
