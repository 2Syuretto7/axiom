"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { r1, Pick } from "./gparts";

type P = [number, number];
const F: P[] = [[0, 0], [0, 2], [1.2, 2], [1.2, 1.6], [0.4, 1.6], [0.4, 1.2], [1, 1.2], [1, 0.8], [0.4, 0.8], [0.4, 0]];
const at: P = [1, 0.6];
const K = 26;
const S = (p: P): P => [r1(180 + K * p[0]), r1(180 - K * p[1])];
const fix = (x: number) => String(Math.round(x * 100) / 100).replace("-", "−");

/** Artin 6.3.4: every plane isometry t_v ρ_θ or t_v ρ_θ r is a translation, a rotation, a reflection or a glide. */
export function IsometrySorter() {
  const [deg, setDeg] = useState(90);
  const [flip, setFlip] = useState<"no" | "yes">("no");
  const [vx, setVx] = useState(2);
  const [vy, setVy] = useState(-2);
  const t = (deg * Math.PI) / 180;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  const f = ([x, y]: P): P => {
    const Y = flip === "yes" ? -y : y;
    return [c * x - s * Y + vx, s * x + c * Y + vy];
  };
  const shape = F.map(([x, y]): P => [x + at[0], y + at[1]]);
  const poly = (ps: P[]) => ps.map((p) => S(p).join()).join(" ");
  let text: string;
  let mark: React.ReactNode = null;
  if (flip === "no") {
    if (deg % 360 === 0) text = vx || vy ? `a translation by (${fix(vx)}, ${fix(vy)}): nothing is fixed, and every arrow is the same` : "the identity";
    else {
      // Solve p = Rp + v.
      const D = 2 - 2 * c;
      const p: P = [((1 - c) * vx - s * vy) / D, (s * vx + (1 - c) * vy) / D];
      const [x, y] = S(p);
      mark = <circle cx={x} cy={y} r={6} fill="var(--error)" />;
      text = `a rotation through ${deg}° about the red point (${fix(p[0])}, ${fix(p[1])}), the one point it fixes`;
    }
  } else {
    // Reflection in the direction at θ/2, then the shift v = along + across.
    const u: P = [Math.cos(t / 2), Math.sin(t / 2)];
    const along = vx * u[0] + vy * u[1];
    const q: P = [(vx - along * u[0]) / 2, (vy - along * u[1]) / 2];
    const [a, b] = [S([q[0] - 12 * u[0], q[1] - 12 * u[1]]), S([q[0] + 12 * u[0], q[1] + 12 * u[1]])];
    mark = <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--error)" strokeWidth={2} strokeDasharray="7 5" />;
    text = Math.abs(along) < 1e-9 ? "a reflection in the red line, which it fixes point by point" : `a glide reflection: reflect in the red line, then slide ${fix(Math.abs(along))} along it. Nothing is fixed, and doing it twice is a translation by ${fix(2 * Math.abs(along))}`;
  }
  return (
    <Viz label="which kind of isometry?">
      <Controls>
        <Stepper label="θ" value={deg} min={0} max={345} step={15} onChange={setDeg} format={(d) => `${d}°`} />
        <Pick label="Reflect first" value={flip} onChange={setFlip} options={[{ value: "no", label: "no" }, { value: "yes", label: "yes" }]} />
        <Stepper label="v across" value={vx} min={-4} max={4} onChange={setVx} />
        <Stepper label="v up" value={vy} min={-4} max={4} onChange={setVy} />
      </Controls>
      <svg className="geo" viewBox="0 0 360 360" width={360} height={360} role="img" aria-label={`A letter F and its image under ${text}`}>
        {Array.from({ length: 13 }, (_, i) => i - 6).map((i) => (
          <g key={i} stroke="currentColor" strokeOpacity={i === 0 ? 0.45 : 0.1}>
            <line x1={S([i, 0])[0]} x2={S([i, 0])[0]} y1={0} y2={360} />
            <line y1={S([0, i])[1]} y2={S([0, i])[1]} x1={0} x2={360} />
          </g>
        ))}
        {mark}
        {[0, 2, 9].map((i) => {
          const [a, b] = [S(shape[i]), S(f(shape[i]))];
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="currentColor" strokeOpacity={0.5} strokeDasharray="3 4" />;
        })}
        <polygon points={poly(shape)} fill="currentColor" fillOpacity={0.35} />
        <polygon points={poly(shape.map(f))} fill="var(--link)" fillOpacity={0.8} />
      </svg>
      <Readout>
        f = t<sub>v</sub>ρ<sub>θ</sub>{flip === "yes" ? " r" : ""} is {text}. {flip === "yes" ? "The F has turned into its mirror image: orientation is reversed, and only reflections and glides do that." : "The F still reads as an F: orientation is preserved."}
      </Readout>
    </Viz>
  );
}
