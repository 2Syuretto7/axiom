"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "osc" | "alt" | "sin" | "three";
type Seq = { name: string; a: (n: number) => number; sup: string; inf: string; ymin: number; ymax: number; note: string };
const SEQS: Record<Key, Seq> = {
  osc: { name: "(−1)ⁿ (1 + 1/n)", a: (n) => (n % 2 ? -1 : 1) * (1 + 1 / n), sup: "1", inf: "−1", ymin: -2.2, ymax: 2.2, note: "The tail suprema 1 + 1/n (n even) decrease to 1 and the tail infima rise to −1, so lim sup = 1 and lim inf = −1: the sequence diverges." },
  alt: { name: "(−1)ⁿ / n", a: (n) => (n % 2 ? -1 : 1) / n, sup: "0", inf: "0", ymin: -1.1, ymax: 0.7, note: "Both envelopes close in on 0, so lim sup = lim inf = 0 and the sequence converges to 0." },
  sin: { name: "sin n", a: (n) => Math.sin(n), sup: "1", inf: "−1", ymin: -1.3, ymax: 1.3, note: "Every tail of (sin n) comes as close as we like to 1 and to −1 (the multiples of 1 are dense modulo 2π), so every tail supremum is 1 and every tail infimum is −1." },
  three: { name: "1/n + (n mod 3)", a: (n) => 1 / n + (n % 3), sup: "2", inf: "0", ymin: -0.4, ymax: 3.2, note: "The terms gather near 0, 1 and 2. The envelopes find the outermost of these, 2 and 0; the middle cluster point 1 is invisible to them." },
};
const NMAX = 40;
const FAR = 6000;

/** Abbott 2.4.7: the tail suprema yₙ = sup{aₖ : k ≥ n} decrease, the tail infima zₙ increase, and their limits are lim sup and lim inf. */
export function TailEnvelope() {
  const [key, setKey] = useState<Key>("osc");
  const [n, setN] = useState(5);
  const S = SEQS[key];
  const terms = Array.from({ length: FAR }, (_, i) => S.a(i + 1));
  // Suffix sup and inf over the first FAR terms stand in for the true tail sup and inf.
  const ys: number[] = new Array(FAR);
  const zs: number[] = new Array(FAR);
  for (let i = FAR - 1; i >= 0; i--) {
    ys[i] = i === FAR - 1 ? terms[i] : Math.max(terms[i], ys[i + 1]);
    zs[i] = i === FAR - 1 ? terms[i] : Math.min(terms[i], zs[i + 1]);
  }
  const clip = (v: number) => Math.max(S.ymin, Math.min(S.ymax, v));
  return (
    <Viz label="tail suprema and tail infima">
      <Controls>
        <Choice label="Sequence" value={key} onChange={setKey} options={(Object.keys(SEQS) as Key[]).map((k) => ({ value: k, label: SEQS[k].name }))} />
        <Stepper label="tail from n" value={n} min={1} max={NMAX} onChange={setN} />
      </Controls>
      <p className="mono-line">
        y<sub>{n}</sub> = sup{"{"}aₖ : k ≥ {n}{"}"} ≈ {fmt(ys[n - 1])} · z<sub>{n}</sub> = inf{"{"}aₖ : k ≥ {n}{"}"} ≈ {fmt(zs[n - 1])} ·{" "}
        <span className="hot">
          lim sup = {S.sup}, lim inf = {S.inf}
        </span>
      </p>
      <Plot xmin={0} xmax={NMAX + 1} ymin={S.ymin} ymax={S.ymax} width={520} height={290} label={`The first ${NMAX} terms of ${S.name} with the tail suprema and infima drawn as step lines.`}>
        {(s) => (
          <>
            <rect x={s.x(n - 0.5)} y={s.y(clip(ys[n - 1]))} width={s.x(NMAX + 1) - s.x(n - 0.5)} height={Math.max(1, s.y(clip(zs[n - 1])) - s.y(clip(ys[n - 1])))} fill="var(--link)" opacity={0.1} />
            {ys.slice(0, NMAX).map((v, i) => (
              <line key={`y${i}`} x1={s.x(i + 0.5)} x2={s.x(i + 1.5)} y1={s.y(clip(v))} y2={s.y(clip(v))} stroke="var(--error)" strokeWidth={1.6} />
            ))}
            {zs.slice(0, NMAX).map((v, i) => (
              <line key={`z${i}`} x1={s.x(i + 0.5)} x2={s.x(i + 1.5)} y1={s.y(clip(v))} y2={s.y(clip(v))} stroke="var(--success)" strokeWidth={1.6} />
            ))}
            {terms.slice(0, NMAX).map((v, i) => (
              <circle key={i} cx={s.x(i + 1)} cy={s.y(clip(v))} r={3} fill="var(--link)" opacity={i + 1 >= n ? 1 : 0.3} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {`The red steps are the tail suprema yₙ, the green steps the tail infima zₙ, and the shaded strip is the band [z${n}, y${n}] that holds every term from n = ${n} on. Dropping terms from the front can only lower a supremum and raise an infimum, so the red steps never rise and the green steps never fall: both converge by the monotone convergence theorem. ${S.note}`}
      </Readout>
    </Viz>
  );
}
