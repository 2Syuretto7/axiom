"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Mode = "sums" | "rearrange";
type Key = "harm" | "sq" | "sqrt" | "leibniz" | "fact";
const SERIES: Record<Key, { b: (n: number) => number; name: string; sum: number; sumName: string }> = {
  harm: { b: (n) => 1 / n, name: "1 − 1/2 + 1/3 − ⋯", sum: Math.log(2), sumName: "ln 2" },
  sq: { b: (n) => 1 / (n * n), name: "1 − 1/4 + 1/9 − ⋯", sum: (Math.PI * Math.PI) / 12, sumName: "π²/12" },
  sqrt: { b: (n) => 1 / Math.sqrt(n), name: "1 − 1/√2 + 1/√3 − ⋯", sum: 0.6048986434216304, sumName: "0.604899" },
  leibniz: { b: (n) => 1 / (2 * n - 1), name: "1 − 1/3 + 1/5 − ⋯", sum: Math.PI / 4, sumName: "π/4" },
  fact: { b: (n) => { let f = 1; for (let k = 2; k <= n; k++) f *= k; return 1 / f; }, name: "1/1! − 1/2! + 1/3! − ⋯", sum: 1 - Math.exp(-1), sumName: "1 − 1/e" },
};
const TARGETS = [-1, 0, 0.5, Math.log(2), 1, 1.5, 2];

/** Alternating series: partial sums that zig-zag onto the sum, with the error bound b_{N+1}; and Riemann's rearrangement of the alternating harmonic series onto any target. */
export function AlternatingSeries() {
  const [mode, setMode] = useState<Mode>("sums");
  const [key, setKey] = useState<Key>("harm");
  const [N, setN] = useState(20);
  const [ti, setTi] = useState(4);
  const S = SERIES[key];
  const A = TARGETS[ti];
  const pts: { v: number; pos: boolean }[] = [];
  let acc = 0;
  if (mode === "sums") {
    for (let n = 1; n <= N; n++) { acc += (n % 2 ? 1 : -1) * S.b(n); pts.push({ v: acc, pos: n % 2 === 1 }); }
  } else {
    // take positive terms 1, 1/3, 1/5, … while below A, negative terms −1/2, −1/4, … otherwise
    let odd = 1;
    let even = 2;
    for (let k = 0; k < N * 4; k++) {
      if (acc < A) { acc += 1 / odd; odd += 2; pts.push({ v: acc, pos: true }); }
      else { acc -= 1 / even; even += 2; pts.push({ v: acc, pos: false }); }
    }
  }
  const target = mode === "sums" ? S.sum : A;
  const last = pts[pts.length - 1].v;
  const bound = mode === "sums" ? S.b(N + 1) : null;
  const vals = pts.map((p) => p.v);
  const lo = Math.min(...vals, target) - 0.1;
  const hi = Math.max(...vals, target) + 0.1;
  const M = pts.length;
  return (
    <Viz label="alternating series">
      <Controls>
        <Choice label="Show" value={mode} onChange={setMode} options={[{ value: "sums", label: "partial sums and the error bound" }, { value: "rearrange", label: "rearranging 1 − 1/2 + 1/3 − ⋯" }]} />
        {mode === "sums" ? (
          <Choice label="Series" value={key} onChange={setKey} options={(Object.keys(SERIES) as Key[]).map((k) => ({ value: k, label: SERIES[k].name }))} />
        ) : (
          <Stepper label="target A" value={ti} min={0} max={TARGETS.length - 1} onChange={setTi} format={(i) => (i === 3 ? "ln 2" : String(TARGETS[i]))} />
        )}
        <Stepper label={mode === "sums" ? "terms N" : "terms (×4)"} value={N} min={5} max={60} step={5} onChange={setN} />
      </Controls>
      <p className="mono-line">
        {mode === "sums"
          ? <>S_{N} = {fmt(last, 6)} · sum {S.sumName} = {fmt(S.sum, 6)} · <span className="hot">actual error {fmt(Math.abs(S.sum - last), 6)} ≤ b_{N + 1} = {fmt(bound as number, 6)}</span></>
          : <>after {M} terms the rearranged sum is {fmt(last, 6)} · <span className="hot">target {fmt(A, 6)}</span></>}
      </p>
      <Plot xmin={0} xmax={M + 1} ymin={lo} ymax={hi} width={520} height={260} label={mode === "sums" ? `Partial sums of ${S.name}, alternating above and below ${S.sumName}.` : `Partial sums of a rearrangement of the alternating harmonic series, steered towards ${fmt(A, 4)}.`}>
        {(s) => (
          <>
            <line x1={s.x(0)} x2={s.x(M + 1)} y1={s.y(target)} y2={s.y(target)} stroke="var(--success)" strokeWidth={1.4} strokeDasharray="5 4" />
            {bound !== null ? <rect x={s.x(0)} width={s.x(M + 1) - s.x(0)} y={s.y(target + bound)} height={s.y(target - bound) - s.y(target + bound)} fill="var(--success)" fillOpacity={0.1} /> : null}
            <path d={"M" + pts.map((p, i) => `${s.x(i + 1)},${s.y(p.v)}`).join("L")} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.5} />
            {pts.map((p, i) => <circle key={i} cx={s.x(i + 1)} cy={s.y(p.v)} r={2.4} fill={p.pos ? "var(--link)" : "var(--error)"} />)}
          </>
        )}
      </Plot>
      <Readout>
        {mode === "sums"
          ? "Blue points follow a positive term, red points a negative one. Each step is smaller than the last, so the odd partial sums fall, the even ones rise, and the sum lies between any two neighbours: the error after N terms is at most the next term, b_{N + 1} (the shaded band)."
          : "Use positive terms 1, 1/3, 1/5, … while the sum is below A, negative terms −1/2, −1/4, … while it is at or above A. Every term is used exactly once, yet the sum is A, whatever A is: the positive terms alone and the negative terms alone both diverge, so there is always enough of each, and the overshoots shrink to zero."}
      </Readout>
    </Viz>
  );
}
