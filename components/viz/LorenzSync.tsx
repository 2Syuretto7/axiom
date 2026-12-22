"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const SIGMA = 10;
const B = 8 / 3;
const R = 60;
const H = 0.004;
const STEPS = 3000;

/** The transmitter (first three) and the receiver (last three), which replaces one of its variables by the drive signal in the other equations. */
function field(p: number[], drive: string): number[] {
  const [x, y, z, u, v, w] = p;
  const X = drive === "x" ? x : u;
  const Y = drive === "y" ? y : v;
  const Z = drive === "z" ? z : w;
  return [SIGMA * (y - x), R * x - y - x * z, x * y - B * z, SIGMA * (Y - u), R * X - v - X * Z, X * Y - B * w];
}

function run(drive: string): number[][] {
  let p = [1, 2, 3, 15, -20, 70];
  const out = [p];
  const go = (q: number[], k: number[], h: number) => q.map((c, i) => c + h * k[i]);
  for (let i = 0; i < STEPS; i++) {
    const k1 = field(p, drive);
    const k2 = field(go(p, k1, H / 2), drive);
    const k3 = field(go(p, k2, H / 2), drive);
    const k4 = field(go(p, k3, H), drive);
    p = p.map((c, j) => c + (H / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    out.push(p);
  }
  return out;
}

/** Strogatz section 9.6 and exercises 9.6.2 to 9.6.4: a Lorenz system (σ = 10, b = 8/3, r = 60) drives a copy that starts elsewhere. With no drive the two stay unrelated; driven by x or by y the copy locks on exponentially fast; driven by z it does not. */
export function LorenzSync() {
  const [drive, setDrive] = useState("x");
  const path = useMemo(() => run(drive), [drive]);
  const tmax = H * STEPS;
  const err = (p: number[]) => {
    // When z is sent, the receiver has no use for a z of its own.
    return Math.hypot(p[0] - p[3], p[1] - p[4], drive === "z" ? 0 : p[2] - p[5]);
  };
  const end = err(path[path.length - 1]);
  const hit = path.findIndex((_, i) => i % 25 === 0 && path.slice(i).every((p) => err(p) < 0.1));
  return (
    <Viz label="Two Lorenz systems in step">
      <Controls>
        <Choice
          label="signal sent to the receiver"
          options={[
            { value: "none", label: "no signal" },
            { value: "x", label: "send x" },
            { value: "y", label: "send y" },
            { value: "z", label: "send z" },
          ]}
          value={drive}
          onChange={setDrive}
        />
      </Controls>
      <Plot xmin={0} xmax={tmax} ymin={-70} ymax={70} width={520} height={230} label="The variable y of the transmitter and of the receiver against time.">
        {(s) => (
          <>
            {[1, 4].map((c) => (
              <polyline key={c} points={path.filter((_, i) => i % 3 === 0).map((p, i) => `${s.x(i * 3 * H).toFixed(1)},${s.y(p[c]).toFixed(1)}`).join(" ")} fill="none" stroke={c === 1 ? "var(--link)" : "var(--error)"} strokeWidth={1.2} strokeDasharray={c === 1 ? undefined : "4 3"} />
            ))}
          </>
        )}
      </Plot>
      <Plot xmin={0} xmax={tmax} ymin={-8} ymax={3} width={520} height={200} label="The logarithm to base ten of the distance between the two states, against time.">
        {(s) => (
          <polyline points={path.filter((_, i) => i % 3 === 0).map((p, i) => `${s.x(i * 3 * H).toFixed(1)},${s.y(Math.max(-8, Math.log10(Math.max(1e-12, err(p))))).toFixed(1)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={1.3} />
        )}
      </Plot>
      <Readout>
        {`Top: y(t) for the transmitter (solid) and the receiver (dashed). Bottom: log₁₀ of the distance between their states. ${
          hit >= 0
            ? `The receiver hears only ${drive}(t), and from t ≈ ${fmt(hit * H, 1)} its state stays within 0.1 of the transmitter’s, although both are chaotic. The logarithm falls along a straight line on the whole: the error decays exponentially.`
            : `After ${fmt(tmax, 0)} time units the distance is still ${fmt(end, 1)}. ${drive === "none" ? "Two separate copies never fall into step." : "Given z(t), the receiver’s equations for x and y are linear, so every multiple c(x, y) of the transmitter’s motion obeys them, and the receiver follows one of these."}`
        }`}
      </Readout>
    </Viz>
  );
}
