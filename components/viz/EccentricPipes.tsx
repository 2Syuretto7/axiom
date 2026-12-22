"use client";

import { useState } from "react";
import { abs, arg, by, type C, c, conj, Curve, minus, over, Paint, polar, sample, show, times } from "./complex";
import { Circ, Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Temperature between two eccentric pipes, by a Möbius map to concentric circles. */
export function EccentricPipes() {
  const [m, setM] = useState<C>(c(0.4, 0));
  const [r, setR] = useState(0.4);
  const [q, setQ] = useState<C>(c(-0.5, 0.1));
  const lim = 0.97 - r;
  const d = Math.min(abs(m), lim);
  const dir = arg(m);
  // a with psi_a(d - r) = -psi_a(d + r) on the line through the centres
  const u = d - r;
  const v = d + r;
  const sum = u + v;
  const a = Math.abs(sum) < 1e-9 ? 0 : (1 + u * v - Math.sqrt((1 + u * v) ** 2 - sum * sum)) / sum;
  const rho = Math.abs((a - v) / (1 - a * v));
  const A = polar(a, dir);
  const mod = (z: C) => abs(over(minus(A, z), minus(c(1), times(conj(A), z))));
  const inPipe = (z: C) => abs(minus(z, polar(d, dir))) < r;
  const temp = (z: C) => (inPipe(z) ? 100 : abs(z) > 1 ? 0 : (100 * Math.log(mod(z))) / Math.log(rho));
  const psi = (w: C) => over(minus(A, w), minus(c(1), times(conj(A), w)));
  const loss = (2 * Math.PI) / Math.log(1 / rho);
  const even = (2 * Math.PI) / Math.log(1 / r);
  return (
    <Viz label="a hot pipe in a cold duct">
      <Controls>
        <Stepper label="radius of the pipe" value={r} min={0.1} max={0.7} step={0.05} onChange={setR} format={(x) => fmt(x, 2)} />
      </Controls>
      <Stage xmin={-1.25} xmax={1.25} ymin={-1.15} ymax={1.15} width={440} label="Isotherms and lines of heat flow between two circles" grid={false}>
        {(s) => (
          <>
            <Paint s={s} at={(z) => { if (abs(z) > 1) return [0, 0, 0, 0]; const t = temp(z) / 100; return [70 + 175 * t, 130 - 30 * t, 220 - 160 * t, 130]; }} />
            {Array.from({ length: 9 }, (_, j) => <Curve key={j} pts={sample((t) => psi(polar(rho ** ((j + 1) / 10), t)), 0, 2 * Math.PI, 220)} s={s} width={1.3} />)}
            {Array.from({ length: 24 }, (_, j) => <Curve key={`h${j}`} pts={sample((t) => psi(polar(t, (j * Math.PI) / 12)), rho, 1, 60)} s={s} cls="tone-b" width={1} dash="4 3" />)}
            <Circ c={c(0)} r={1} s={s} cls="tone-a" width={4} />
            <Circ c={polar(d, dir)} r={r} s={s} cls="tone-c" width={4} />
            <Handle p={polar(d, dir)} s={s} name="pipe" onMove={(z) => setM(abs(z) > lim ? by(z, lim / abs(z)) : z)} />
            <Handle p={q} s={s} name="z" onMove={(z) => setQ(abs(z) > 1 ? by(z, 1 / abs(z)) : z)} />
          </>
        )}
      </Stage>
      <Readout>
        The map to concentric circles has a = {show(A)}; the pipe becomes a circle of radius {fmt(rho, 3)}. The temperature at z is {fmt(temp(q), 1)}°. The black isotherms are 10° apart. The total loss of heat is {fmt(loss / even, 2)} times the loss of a pipe of the same size in the middle.
      </Readout>
    </Viz>
  );
}
