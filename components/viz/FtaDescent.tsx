"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type C = [number, number];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const abs = (a: C) => Math.hypot(a[0], a[1]);
const div = (a: C, b: C): C => {
  const m = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m];
};

type Key = "cube" | "quartic" | "cycle";
/** Coefficients a₀, a₁, …, aₙ (real here). */
const POLYS: Record<Key, { name: string; a: number[] }> = {
  cube: { name: "z³ − 1", a: [-1, 0, 0, 1] },
  quartic: { name: "z⁴ + z + 1", a: [1, 1, 0, 0, 1] },
  cycle: { name: "z³ − 2z + 2", a: [2, -2, 0, 1] },
};

/** Taylor coefficients of P about z: P(z + w) = Σ cₖ wᵏ, by repeated synthetic division. */
function taylorAt(a: number[], z: C): C[] {
  let q: C[] = a.map((x) => [x, 0] as C);
  const out: C[] = [];
  while (q.length > 0) {
    const n = q.length - 1;
    const b: C[] = new Array(n + 1);
    b[n] = q[n];
    for (let k = n - 1; k >= 0; k--) b[k] = add(q[k], mul(b[k + 1], z));
    out.push(b[0]);
    q = b.slice(1);
  }
  return out;
}

/** Rudin 8.8 (d'Alembert's lemma): if P(z₀) ≠ 0, write P(z₀ + w)/P(z₀) = 1 + b_k wᵏ + …; moving a short distance in a direction where b_k wᵏ is negative real decreases |P|. Repeating this walks towards a root. */
export function FtaDescent() {
  const [key, setKey] = useState<Key>("cube");
  const [re10, setRe10] = useState(-10);
  const [im10, setIm10] = useState(-8);
  const [steps, setSteps] = useState(6);
  const a = POLYS[key].a;
  const path: C[] = [[re10 / 10, im10 / 10]];
  const vals: number[] = [];
  for (let s = 0; s <= steps; s++) {
    const z = path[path.length - 1];
    const c = taylorAt(a, z);
    const p0 = c[0];
    vals.push(abs(p0));
    if (s === steps || abs(p0) < 1e-12) break;
    let k = 1;
    while (k < c.length - 1 && abs(c[k]) < 1e-14) k++;
    const bk = div(c[k], p0);
    // direction: wᵏ = −t/b_k with t > 0, so w = (|b_k|⁻¹)^(1/k) · e^{iθ}, θ = (π − arg b_k)/k
    const theta = (Math.PI - Math.atan2(bk[1], bk[0])) / k;
    let r = Math.pow(1 / abs(bk), 1 / k);
    let next: C = z;
    for (let tries = 0; tries < 40; tries++) {
      const w: C = [r * Math.cos(theta), r * Math.sin(theta)];
      const cand = add(z, w);
      if (abs(taylorAt(a, cand)[0]) < abs(p0)) {
        next = cand;
        break;
      }
      r /= 2;
    }
    path.push(next);
  }
  const end = path[path.length - 1];
  return (
    <Viz label="Walking downhill on |P|">
      <Controls>
        <Choice label="Polynomial" value={key} onChange={setKey} options={(Object.keys(POLYS) as Key[]).map((k) => ({ value: k, label: POLYS[k].name }))} />
        <Stepper label="start, real part" value={re10} min={-20} max={20} onChange={setRe10} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="start, imaginary part" value={im10} min={-20} max={20} onChange={setIm10} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="steps" value={steps} min={0} max={30} onChange={setSteps} />
      </Controls>
      <Plot xmin={-2.2} xmax={2.2} ymin={-2} ymax={2} width={440} height={400} label={`The complex plane, with the path of ${path.length - 1} descent steps for ${POLYS[key].name} from the chosen start.`}>
        {(s) => (
          <>
            <line x1={s.x(-2.2)} x2={s.x(2.2)} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" opacity={0.2} />
            <line x1={s.x(0)} x2={s.x(0)} y1={s.y(-2)} y2={s.y(2)} stroke="currentColor" opacity={0.2} />
            <polyline points={path.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            {path.map(([x, y], i) => (
              <circle key={i} cx={s.x(x)} cy={s.y(y)} r={i === 0 ? 4.5 : 3} fill={i === 0 ? "var(--error)" : "var(--link)"} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {`|P| along the path: ${vals.slice(0, 8).map((v) => fmt(v, 4)).join(", ")}${vals.length > 8 ? ", …" : ""}. After ${path.length - 1} steps: z = ${fmt(end[0], 5)} + ${fmt(end[1], 5)}i with |P(z)| = ${fmt(vals[vals.length - 1], 8)}. Every step strictly decreases |P|, which is exactly why the minimum of |P| cannot be positive.`}
      </Readout>
    </Viz>
  );
}
