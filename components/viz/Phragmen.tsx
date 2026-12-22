"use client";

import { useState } from "react";
import { abs, arg, type C, c, Paint, polar } from "./complex";
import { Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Where the modulus of exp(z^p) exceeds 1, compared with a sector. */
export function Phragmen() {
  const [deg, setDeg] = useState(90);
  const [p, setP] = useState(2);
  const half = (deg * Math.PI) / 360;
  const beta = Math.PI / (2 * half);
  const re = (z: C) => abs(z) ** p * Math.cos(p * arg(z));
  const edge = Math.cos(p * half);
  const onEdge = Math.abs(edge) < 1e-6 ? 0 : edge;
  return (
    <Viz label="the enemy in the sector">
      <Controls>
        <Stepper label="opening angle" value={deg} min={30} max={300} step={30} onChange={setDeg} format={(x) => `${x}°`} />
        <Stepper label="exponent p" value={p} min={0.25} max={4} step={0.25} onChange={setP} format={(x) => fmt(x, 2)} />
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-2.4} ymax={2.4} label="Size of exp of z to the power p in a sector" grid={false} axes>
        {(s) => (
          <>
            <Paint s={s} at={(z) => { if (Math.abs(arg(z)) > half) return [0, 0, 0, 0]; const t = Math.tanh(re(z) / 2); return t > 0 ? [215, 80, 60, 40 + 190 * t] : [70, 130, 210, 40 - 150 * t]; }} n={200} />
            {[half, -half].map((t) => <Seg key={t} a={c(0)} b={polar(6, t)} s={s} width={2.6} />)}
          </>
        )}
      </Stage>
      <Readout>
        For this sector β = {fmt(beta, 2)}. The function is exp(zᵖ); in the red part its modulus is above 1, in the blue part below. {onEdge > 0 ? "It is already large on the edges, so the theorem does not apply to it." : p < 1 ? "" : onEdge === 0 ? "Here p = β: on the edges the modulus is exactly 1, and inside it explodes. This is why growth of order β must be forbidden." : "Here p > β: on the edges it is even below 1, inside it explodes. Such growth must be forbidden."} {onEdge > 0 && p < beta ? "With p < β, no such function can be small on both edges and large inside." : ""}
      </Readout>
    </Viz>
  );
}
