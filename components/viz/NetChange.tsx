"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "lin" | "quad" | "trip" | "osc";
const FN: Record<Key, { name: string; v: (t: number) => number; T: number; vy: [number, number]; unit: string }> = {
  lin: { name: "3t − 5", v: (t) => 3 * t - 5, T: 3, vy: [-5.5, 4.5], unit: "m" },
  quad: { name: "t² − 3t − 18", v: (t) => t * t - 3 * t - 18, T: 8, vy: [-21, 24], unit: "m" },
  trip: { name: "40, then −30 (car)", v: (t) => (t < 2 ? 40 : -30), T: 3, vy: [-35, 45], unit: "miles" },
  osc: { name: "2 sin t (a spring)", v: (t) => 2 * Math.sin(t), T: 4 * Math.PI, vy: [-2.4, 2.4], unit: "m" },
};
const N = 48;

/** Integrating a velocity: net change (displacement) against total distance, with the moving point on a line. */
export function NetChange() {
  const [key, setKey] = useState<Key>("lin");
  const [ti, setTi] = useState(N);
  const F = FN[key];
  const t = (F.T * ti) / N;
  const M = 1200;
  const path: number[] = [0];
  let dist = 0;
  const d = t / M;
  for (let k = 0; k < M; k++) {
    const v = F.v((k + 0.5) * d);
    path.push(path[k] + v * d);
    dist += Math.abs(v) * d;
  }
  const disp = path[M];
  const lo = Math.min(...path);
  const hi = Math.max(...path);
  const fill = (s: { x: (v: number) => number; y: (v: number) => number }, sign: 1 | -1) => {
    const K = 200;
    let p = `M${s.x(0)},${s.y(0)}`;
    for (let k = 0; k <= K; k++) {
      const u = (t * k) / K;
      const v = F.v(u);
      p += ` L${s.x(u)},${s.y(sign === 1 ? Math.max(v, 0) : Math.min(v, 0))}`;
    }
    return p + ` L${s.x(t)},${s.y(0)} Z`;
  };
  // A horizontal track for the position.
  const span = Math.max(1, Math.abs(lo), Math.abs(hi)) * 1.15;
  const W = 480;
  const px = (x: number) => W / 2 + (x / span) * (W / 2 - 20);
  return (
    <Viz label="displacement and distance from a velocity">
      <Controls>
        <Choice label="Velocity" value={key} onChange={(k) => { setKey(k); setTi(N); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `v(t) = ${FN[k].name}` }))} />
        <Stepper label="t" value={ti} min={0} max={N} onChange={setTi} format={(i) => fmt((F.T * i) / N, 3)} />
      </Controls>
      <p className="mono-line">
        <span className="hot">displacement ∫v dt = {fmt(disp, 4)}</span> · distance ∫|v| dt = {fmt(dist, 4)} {F.unit}
      </p>
      <Plot xmin={0} xmax={F.T} ymin={F.vy[0]} ymax={F.vy[1]} width={W} height={220} label={`Velocity ${F.name} from 0 to ${fmt(t, 3)}: displacement ${fmt(disp, 3)}, distance ${fmt(dist, 3)}.`}>
        {(s) => (
          <>
            <path d={fill(s, 1)} fill="var(--link)" opacity={0.3} />
            <path d={fill(s, -1)} fill="var(--error)" opacity={0.3} />
            <path d={curve(F.v, 0, F.T, s, 400, 1e4, 20)} fill="none" stroke="currentColor" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <svg viewBox={`0 0 ${W} 60`} role="img" aria-label={`The moving point is at position ${fmt(disp, 3)}.`} style={{ width: "100%", maxWidth: W }}>
        <line x1={10} x2={W - 10} y1={34} y2={34} stroke="currentColor" opacity={0.5} />
        <line x1={px(0)} x2={px(0)} y1={26} y2={42} stroke="currentColor" />
        <text x={px(0)} y={56} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.7}>
          start
        </text>
        <line x1={px(lo)} x2={px(hi)} y1={34} y2={34} stroke="var(--link)" strokeWidth={4} opacity={0.5} />
        <circle cx={px(disp)} cy={34} r={7} fill="var(--error)" />
      </svg>
      <Readout>
        {`Blue area counts forward motion and red area backward motion. The displacement subtracts them; the odometer adds them. The thick band on the line is the stretch the point has covered. `}
        {Math.abs(dist - Math.abs(disp)) < 1e-6 ? "So far the point has never turned round, so distance equals |displacement|." : "The point has turned round at least once, so the distance is larger than |displacement|."}
      </Readout>
    </Viz>
  );
}
