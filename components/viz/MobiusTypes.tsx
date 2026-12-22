"use client";

import { useState } from "react";
import { abs, arg, type C, c, Curve, inv, minus, over, plus, polar, pow, sample, times } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type T = "elliptic" | "hyperbolic" | "loxodromic" | "parabolic";
const MUL: Record<T, C> = { elliptic: polar(1, Math.PI / 9), hyperbolic: c(1.35), loxodromic: polar(1.18, Math.PI / 9), parabolic: c(0) };
const flow = (z: C, t: number, k: T): C => {
  if (k === "parabolic") return inv(plus(inv(z), c(0.25 * t)));
  const a = over(minus(z, c(1)), plus(z, c(1)));
  const m = pow(MUL[k], 1);
  const w = times(a, polar(abs(m) ** t, arg(m) * t));
  return over(plus(c(1), w), minus(c(1), w));
};

/** The four kinds of Möbius maps, shown by the orbits of points. */
export function MobiusTypes() {
  const [k, setK] = useState<T>("elliptic");
  const [z, setZ] = useState<C>(c(0.4, 0.6));
  const [n, setN] = useState(6);
  const seeds = [c(0.75, 0), c(1.35, 0), c(-0.75, 0), c(0.3, 0.1), c(0, 0.9), c(0, -0.7), c(0, 1.8), c(-0.4, 0.2), c(0, -1.6), c(2, 1), c(-2, -1)];
  return (
    <Viz label="four kinds of motion">
      <Controls>
        <Choice label="kind" options={(Object.keys(MUL) as T[]).map((v) => ({ value: v, label: v }))} value={k} onChange={setK} />
        <Stepper label="steps" value={n} min={0} max={30} onChange={setN} />
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-2.4} ymax={2.4} label="Stream lines and an orbit of a Möbius map">
        {(s) => (
          <>
            {seeds.map((q, j) => <Curve key={j} pts={sample((t) => flow(q, t, k), -40, 40, 900)} s={s} width={1} opacity={0.4} reach={3} />)}
            <Curve pts={sample((t) => flow(z, t, k), 0, n, 12 * n + 1)} s={s} cls="tone-b" width={1.6} reach={3} />
            {Array.from({ length: n + 1 }, (_, j) => flow(z, j, k)).map((p, j) => <circle key={j} cx={s.x(p.x)} cy={s.y(p.y)} r={4} fill="var(--success)" />)}
            {k === "parabolic" ? <Dot p={c(0)} s={s} name="ξ" cls="tone-c" offset={{ x: 0, y: 20 }} /> : (
              <>
                <Dot p={c(1)} s={s} name="ξ₊" cls="tone-c" offset={{ x: 14, y: 16 }} />
                <Dot p={c(-1)} s={s} name="ξ₋" cls="tone-c" offset={{ x: -14, y: 16 }} />
              </>
            )}
            <Handle p={z} s={s} name="z" onMove={setZ} />
          </>
        )}
      </Stage>
      <Readout>
        {{
          elliptic: "Multiplier e^{iα}: each point goes round on an Apollonius circle and never comes nearer to a fixed point.",
          hyperbolic: "Multiplier real and positive: each point moves on a circle through both fixed points, from one to the other.",
          loxodromic: "Every other multiplier: the point turns and moves at the same time. It leaves one fixed point in a spiral and enters the other in a spiral.",
          parabolic: "Only one fixed point: each point moves on a circle that touches one line at ξ, and comes back to ξ from the other side.",
        }[k]}
      </Readout>
    </Viz>
  );
}
