"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type V = [number, number];
type LKey = "circle" | "twice" | "eight";

/** ∮ (−y dx + x dy)/(x² + y²) around a closed loop is 2π times the number of times the loop winds round the origin. */
export function WindingLoop() {
  const [lk, setLk] = useState<LKey>("circle");
  const [cx10, setCx] = useState(0);
  const [cy10, setCy] = useState(0);
  const cx = cx10 / 10;
  const cy = cy10 / 10;
  const loop = (t: number): V => {
    const th = 2 * Math.PI * t;
    if (lk === "circle") return [cx + Math.cos(th), cy + Math.sin(th)];
    if (lk === "twice") return [cx + (1 + 0.15 * Math.cos(2 * th)) * Math.cos(2 * th), cy + (1 + 0.15 * Math.cos(2 * th)) * Math.sin(2 * th)];
    return [cx + 1.2 * Math.sin(th), cy + 0.8 * Math.sin(th) * Math.cos(th)];
  };
  const n = 2000;
  let total = 0;
  let onOrigin = false;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = loop(i / n);
    const [x1, y1] = loop((i + 1) / n);
    const x = (x0 + x1) / 2;
    const y = (y0 + y1) / 2;
    const r2 = x * x + y * y;
    if (r2 < 1e-4) onOrigin = true;
    total += (-y * (x1 - x0) + x * (y1 - y0)) / r2;
  }
  const wind = total / (2 * Math.PI);
  return (
    <Viz label="A field that is curl-free but not a gradient">
      <Controls>
        <Choice<LKey> label="Loop" value={lk} onChange={setLk} options={[{ value: "circle", label: "circle" }, { value: "twice", label: "twice round" }, { value: "eight", label: "figure eight" }]} />
        <Stepper label="centre x" value={cx10} min={-25} max={25} onChange={setCx} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="centre y" value={cy10} min={-15} max={15} onChange={setCy} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-3.5} xmax={3.5} ymin={-2.5} ymax={2.5} width={420} height={300} label={`A closed loop centred at (${fmt(cx, 1)}, ${fmt(cy, 1)}) and the origin, where the field is undefined.`}>
        {(s) => (
          <>
            <path d={Array.from({ length: 241 }, (_, i) => loop(i / 240)).map(([x, y], i) => `${i ? "L" : "M"} ${s.x(x).toFixed(1)} ${s.y(y).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            <circle cx={s.x(0)} cy={s.y(0)} r={6} fill="var(--error)" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        ∮ f · dα = {onOrigin ? "undefined (the loop passes through the origin)" : `${fmt(total, 4)} = 2π × ${fmt(wind, 3)}`}
      </p>
      <Readout>
        {onOrigin
          ? "Move the loop off the origin; the field is not defined there."
          : Math.abs(wind) < 0.01
            ? `The loop does not enclose the origin, and the integral is 0, as it would be for a gradient. On any convex set avoiding the origin, such as a half-plane, f really is a gradient: it is ∇θ for a branch of the polar angle.`
            : `The loop winds ${fmt(Math.abs(wind), 0)} time${Math.abs(Math.round(wind)) === 1 ? "" : "s"} round the origin and the integral is ${fmt(total, 4)}, not 0. Yet D₁f₂ = D₂f₁ everywhere off the origin. The condition is necessary for a gradient but not sufficient: the punctured plane has a hole.`}
      </Readout>
    </Viz>
  );
}
