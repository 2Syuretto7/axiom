"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Start = "first" | "together" | "opposite" | "hit";
const STARTS: Record<
  Start,
  { label: string; u0: [number, number]; v0: [number, number] }
> = {
  first: { label: "hold the first mass at 1", u0: [1, 0], v0: [0, 0] },
  together: { label: "slow mode (1, 1)", u0: [1, 1], v0: [0, 0] },
  opposite: { label: "fast mode (1, −1)", u0: [1, -1], v0: [0, 0] },
  hit: { label: "hit the first mass", u0: [0, 0], v0: [1, 0] },
};

const fmt = (n: number, d = 3) => {
  const r = Math.round(n * 10 ** d) / 10 ** d;
  return r < 0 ? `−${-r}` : String(r === 0 ? 0 : r);
};
const T = 20;
const W2 = Math.sqrt(3);

/** Strang 5.4 (second-order equations d²u/dt² = Au, two masses and three springs, normal modes with ω = 1 and √3): every motion is a combination of the two eigenvector oscillations. */
export function SpringModes() {
  const [st, setSt] = useState<Start>("first");
  const [t, setT] = useState(2);
  const { u0, v0 } = STARTS[st];
  // Coordinates along x1 = (1, 1) and x2 = (1, −1).
  const a1 = (u0[0] + u0[1]) / 2;
  const a2 = (u0[0] - u0[1]) / 2;
  const b1 = (v0[0] + v0[1]) / 2;
  const b2 = (v0[0] - v0[1]) / 2 / W2;
  const m1 = (s: number) => a1 * Math.cos(s) + b1 * Math.sin(s);
  const m2 = (s: number) => a2 * Math.cos(W2 * s) + b2 * Math.sin(W2 * s);
  const u = (s: number): [number, number] => [m1(s) + m2(s), m1(s) - m2(s)];
  const [v, w] = u(t);
  const samples = Array.from({ length: 401 }, (_, i) => (T * i) / 400);

  // Spring picture: walls at 0 and 300, rest positions 100 and 200, displacement scaled by 40.
  const x1 = 100 + 40 * v;
  const x2 = 200 + 40 * w;
  const spring = (a: number, b: number, key: string) => {
    const n = 10;
    const pts = Array.from(
      { length: n + 1 },
      (_, i) =>
        `${a + ((b - a) * i) / n},${i === 0 || i === n ? 30 : i % 2 ? 20 : 40}`,
    );
    return (
      <polyline
        key={key}
        points={pts.join(" ")}
        fill="none"
        stroke="currentColor"
        opacity={0.6}
      />
    );
  };

  return (
    <Viz label="Two masses, three springs: d²u/dt² = Au with A = [−2 1; 1 −2]">
      <Controls>
        <Choice
          label="start"
          value={st}
          onChange={setSt}
          options={(Object.keys(STARTS) as Start[]).map((key) => ({
            value: key,
            label: STARTS[key].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper
          label="t"
          value={t}
          min={0}
          max={T}
          step={0.25}
          onChange={setT}
          format={(n) => fmt(n, 2)}
        />
      </Controls>
      <svg
        viewBox="-10 0 320 60"
        role="img"
        aria-label="the two masses between two walls"
        style={{ width: "100%", maxWidth: 520 }}
      >
        <line
          x1={0}
          x2={0}
          y1={5}
          y2={55}
          stroke="currentColor"
          strokeWidth={3}
        />
        <line
          x1={300}
          x2={300}
          y1={5}
          y2={55}
          stroke="currentColor"
          strokeWidth={3}
        />
        {spring(0, x1 - 10, "a")}
        {spring(x1 + 10, x2 - 10, "b")}
        {spring(x2 + 10, 300, "c")}
        <rect x={x1 - 10} y={20} width={20} height={20} fill="var(--link)" />
        <rect x={x2 - 10} y={20} width={20} height={20} fill="var(--error)" />
      </svg>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-0.5}
          xmax={T + 0.5}
          ymin={-1.3}
          ymax={1.3}
          width={520}
          height={240}
          label="displacements v(t) (blue) and w(t) (red)"
        >
          {(s) => (
            <>
              <polyline
                points={samples
                  .map((q) => `${s.x(q)},${s.y(u(q)[0])}`)
                  .join(" ")}
                fill="none"
                stroke="var(--link)"
              />
              <polyline
                points={samples
                  .map((q) => `${s.x(q)},${s.y(u(q)[1])}`)
                  .join(" ")}
                fill="none"
                stroke="var(--error)"
              />
              <line
                x1={s.x(t)}
                x2={s.x(t)}
                y1={s.y(-1.3)}
                y2={s.y(1.3)}
                stroke="currentColor"
                opacity={0.3}
              />
              <circle cx={s.x(t)} cy={s.y(v)} r={4} fill="var(--link)" />
              <circle cx={s.x(t)} cy={s.y(w)} r={4} fill="var(--error)" />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        u(t) = ({fmt(a1)} cos t{b1 ? ` + ${fmt(b1)} sin t` : ""})(1, 1) + (
        {fmt(a2)} cos √3t{b2 ? ` + ${fmt(b2)} sin √3t` : ""})(1, −1). At t ={" "}
        {fmt(t, 2)}: v = {fmt(v)}, w = {fmt(w)}. In the slow mode the masses
        move together with ω = 1; in the fast mode they move oppositely with ω =
        √3 ≈ 1.732. Since √3 is irrational, a mixture of the two never exactly
        repeats.
      </Readout>
    </Viz>
  );
}
