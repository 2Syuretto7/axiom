"use client";

import { useState } from "react";
import { Circ, Dot, Label, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Threads of the solenoid: a point of the circle, a square root of it, a square root of that, … */
export function SolenoidThreads() {
  const [k, setK] = useState(5);
  const [bits, setBits] = useState([0, 1, 0, 1]);
  const turn = [k / 24];
  bits.forEach((b, i) => turn.push((turn[i] + b) / 2));
  const c = (i: number): Pt => ({ x: 2.5 * i, y: 0 });
  const at = (i: number, t: number): Pt => ({ x: 2.5 * i + Math.cos(2 * Math.PI * t), y: Math.sin(2 * Math.PI * t) });
  const flip = (i: number) => setBits(bits.map((b, j) => (j === i ? 1 - b : b)));
  const deg = (t: number) => Math.round((((t % 1) + 1) % 1) * 3600) / 10;
  return (
    <Viz label="threads of the solenoid">
      <Controls>
        <Stepper label="x₀ has turned by" value={k} min={0} max={96} onChange={setK} format={(v) => `${v * 15}°`} />
      </Controls>
      <Stage xmin={-1.4} xmax={11.4} ymin={-1.7} ymax={1.5} width={640} label="Five circles; each point is the square of the next one">
        {(s) => (
          <>
            {turn.map((t, i) => (
              <g key={i}>
                <Circ c={c(i)} r={1} s={s} width={2} />
                <Seg a={c(i)} b={at(i, t)} s={s} cls="tone-a" width={1.5} />
                <Label p={{ x: 2.5 * i, y: -1.5 }} s={s}>{`x${"₀₁₂₃₄"[i]}`}</Label>
                {i > 0 && (
                  <g role="button" tabIndex={0} aria-label={`Take the other square root for x${i}`} style={{ cursor: "pointer" }} onClick={() => flip(i - 1)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(i - 1); } }}>
                    <circle cx={s.x(at(i, t + 0.5).x)} cy={s.y(at(i, t + 0.5).y)} r={16} fill="transparent" />
                    <circle cx={s.x(at(i, t + 0.5).x)} cy={s.y(at(i, t + 0.5).y)} r={6} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />
                  </g>
                )}
                <Dot p={at(i, t)} s={s} cls="tone-a" />
              </g>
            ))}
          </>
        )}
      </Stage>
      <Readout>{`Angles: ${turn.map((t) => `${deg(t)}°`).join(", ")}. Each angle is twice the next one (up to full turns). Click a white point to take the other square root. Turn x₀ by 360°: x₀ is back, x₁ is on the other side, and you are at a different thread.`}</Readout>
    </Viz>
  );
}
