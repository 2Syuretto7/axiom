"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { polyString } from "./poly";

const disc = (p: number, q: number) => -4 * p ** 3 - 27 * q * q;
const square = (n: number) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
const root = (p: number, q: number) => {
  for (let r = -40; r <= 40; r++) if (r ** 3 + p * r + q === 0) return r;
  return null;
};
const n0 = (n: number) => String(n).replace("-", "−");

/** The (p, q)-plane of the cubics x³ + px + q, cut by the discriminant curve, with the group over ℚ. */
export function CubicGroup() {
  const [p, setP] = useState(-3);
  const [q, setQ] = useState(1);
  const D = disc(p, q);
  const r = root(p, q);
  const dots: { a: number; b: number; c: string }[] = [];
  for (let a = -9; a <= 9; a++) for (let b = -10; b <= 10; b++) if (root(a, b) === null) dots.push({ a, b, c: square(disc(a, b)) ? "var(--error)" : "currentColor" });
  return (
    <Viz label="the plane of cubics">
      <Controls>
        <Stepper label="p" value={p} min={-9} max={9} onChange={setP} format={n0} />
        <Stepper label="q" value={q} min={-10} max={10} onChange={setQ} format={n0} />
      </Controls>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <Plot xmin={-9.6} xmax={9.6} ymin={-10.6} ymax={10.6} width={440} height={400} label="points (p, q) with the curve where the discriminant is zero">
          {(s) => {
            const pts: string[] = [];
            for (let k = -60; k <= 60; k++) {
              const t = (k / 60) * 1.8;
              pts.push(`${s.x(-3 * t * t).toFixed(2)},${s.y(2 * t ** 3).toFixed(2)}`);
            }
            return (
              <>
                <polyline points={pts.join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
                {dots.map((d) => (
                  <circle key={`${d.a},${d.b}`} cx={s.x(d.a).toFixed(2)} cy={s.y(d.b).toFixed(2)} r={d.c === "currentColor" ? 1.6 : 5} fill={d.c} fillOpacity={d.c === "currentColor" ? 0.45 : 1} />
                ))}
                <circle cx={s.x(p).toFixed(2)} cy={s.y(q).toFixed(2)} r={8} fill="none" stroke="var(--success)" strokeWidth={3} />
              </>
            );
          }}
        </Plot>
      </div>
      <Readout>
        {polyString([q, p, 0, 1])} has D = {n0(D)}
        {D === 0 ? ": a repeated root." : D > 0 ? ": three real roots." : ": one real root."}{" "}
        {r !== null
          ? `It has the root ${n0(r)}, so it is reducible and the group over ℚ has order ${D === 0 || square(D) ? 1 : 2}.`
          : square(D)
            ? `D = ${Math.sqrt(D)}² is a square and the cubic is irreducible: the group is A₃, cyclic of order 3.`
            : "It is irreducible and D is not a square: the group is S₃."}{" "}
        Small dots are irreducible cubics with the group S₃, red ones have the group A₃. Horizontal p, vertical q.
      </Readout>
    </Viz>
  );
}
