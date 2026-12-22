"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { polyString } from "./poly";

const n0 = (n: number) => String(n).replace("-", "−");
const isq = (n: number) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
const PRE: Record<string, [number, number, number]> = {
  "S₄": [0, -4, 2],
  "A₄": [0, 8, 12],
  "D₈": [0, 0, -2],
  "C₄": [0, 5, 5],
  V: [0, 0, 1],
};

/** Integer factorisation test for y⁴ + py² + qy + r (Gauss's lemma: integer factors are enough). */
function factor(p: number, q: number, r: number): string | null {
  for (let a = -30; a <= 30; a++) if (a ** 4 + p * a * a + q * a + r === 0) return `it has the root ${n0(a)}`;
  for (let u = 0; u <= 30; u++)
    for (let v = -400; v <= 400; v++) {
      const z = p + u * u - v;
      if (v * z === r && u * (z - v) === q) return `it is (${polyString([v, u, 1], "y")})(${polyString([z, -u, 1], "y")})`;
    }
  return null;
}

/** Dummit and Foote 14.6, with the test of Theorem 2 of the lesson: the group of a quartic from its resolvent cubic. */
export function QuarticGroup() {
  const [c, setC] = useState<[number, number, number]>([0, -4, 2]);
  const [p, q, r] = c;
  const set = (i: number) => (v: number) => setC((o) => o.map((x, j) => (j === i ? v : x)) as [number, number, number]);
  const D = 16 * p ** 4 * r - 4 * p ** 3 * q * q - 128 * p * p * r * r + 144 * p * q * q * r - 27 * q ** 4 + 256 * r ** 3;
  const h = [q * q, p * p - 4 * r, -2 * p, 1];
  const roots: number[] = [];
  for (let t = -900; t <= 900; t++) if (((t + h[2]) * t + h[1]) * t + h[0] === 0) roots.push(t);
  const red = factor(p, q, r);
  let group = "";
  let why = "";
  if (!red && D !== 0) {
    if (roots.length === 0) {
      group = isq(D) ? "A₄" : "S₄";
      why = `h has no rational root and D is ${isq(D) ? "a square" : "not a square"}`;
    } else if (roots.length === 3) {
      group = "V";
      why = "h has three rational roots";
    } else {
      const t = roots[0];
      const ok = (m: number) => isq(m) || (m * D >= 0 && isq(m * D));
      const m1 = -t;
      const m2 = (p - t) ** 2 - 4 * r;
      group = ok(m1) && ok(m2) ? "C₄" : "D₈";
      why = `h has the one rational root θ = ${n0(t)}; −θ = ${n0(m1)} and (p − θ)² − 4r = ${n0(m2)} are ${group === "C₄" ? "both" : "not both"} squares in ℚ(√D)`;
    }
  }
  const order: Record<string, number> = { "S₄": 24, "A₄": 12, "D₈": 8, "C₄": 4, V: 4 };
  return (
    <Viz label="the group of a quartic">
      <Controls>
        <Choice label="Examples" value={Object.keys(PRE).find((k) => PRE[k].join() === c.join()) ?? ""} onChange={(k) => setC(PRE[k])} options={Object.keys(PRE).map((v) => ({ value: v, label: `an ${v} example`.replace("an C", "a C").replace("an D", "a D").replace("an V", "a V") }))} />
      </Controls>
      <Controls>
        <Stepper label="p" value={p} min={-12} max={12} onChange={set(0)} format={n0} />
        <Stepper label="q" value={q} min={-12} max={12} onChange={set(1)} format={n0} />
        <Stepper label="r" value={r} min={-12} max={12} onChange={set(2)} format={n0} />
      </Controls>
      <Readout>
        g = {polyString([r, q, p, 0, 1], "y")}. The resolvent cubic is h = {polyString(h)}, and D = {n0(D)}.
      </Readout>
      <Readout>
        {red ? `g is reducible: ${red}.` : D === 0 ? "g has a repeated root." : `g is irreducible and ${why}. So the Galois group over ℚ is ${group}, of order ${order[group]}.`}
      </Readout>
    </Viz>
  );
}
