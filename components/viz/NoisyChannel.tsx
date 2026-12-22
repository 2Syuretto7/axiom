"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { rng } from "./prob";

type Code = "none" | "three" | "five" | "seven" | "hamming";
const REP: Record<Exclude<Code, "hamming">, number> = { none: 1, three: 3, five: 5, seven: 7 };
const W = 40;
const H = 24;
const h2 = (p: number) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));

/** A disc and a bar, the message to be sent. */
const MESSAGE = Array.from({ length: W * H }, (_, i) => {
  const x = i % W;
  const y = Math.floor(i / W);
  const d = Math.hypot(x - 12, y - 12);
  return (d < 9 && d > 5) || (x > 25 && x < 36 && (y - 3) % 6 < 3 && y > 2 && y < 21) ? 1 : 0;
});

function hamming(d: number[], flip: () => number): number[] {
  const [a, b, c, e] = d;
  const r = [a ^ b ^ e, a ^ c ^ e, a, b ^ c ^ e, b, c, e].map((v) => v ^ flip());
  const s = (r[0] ^ r[2] ^ r[4] ^ r[6]) + 2 * (r[1] ^ r[2] ^ r[5] ^ r[6]) + 4 * (r[3] ^ r[4] ^ r[5] ^ r[6]);
  if (s) r[s - 1] ^= 1;
  return [r[2], r[4], r[5], r[6]];
}

/** Ross, section 9.4: bits through a noisy channel, with repetition and the Hamming code, and Shannon's limit. */
export function NoisyChannel() {
  const [code, setCode] = useState<Code>("none");
  const [k, setK] = useState(10);
  const [seed, setSeed] = useState(1);
  const p = k / 100;
  const u = rng(seed * 19 + k);
  const flip = () => (u() < p ? 1 : 0);
  let out: number[];
  if (code === "hamming") {
    out = [];
    for (let i = 0; i < MESSAGE.length; i += 4) out.push(...hamming(MESSAGE.slice(i, i + 4), flip));
  } else {
    const n = REP[code];
    out = MESSAGE.map((b) => (Array.from({ length: n }, () => b ^ flip()).reduce((s, v) => s + v, 0) > n / 2 ? 1 : 0));
  }
  const wrong = out.filter((b, i) => b !== MESSAGE[i]).length;
  const rate = code === "hamming" ? 4 / 7 : 1 / REP[code];
  const cap = 1 - h2(p);
  return (
    <Viz label="talking through noise">
      <Controls>
        <Choice
          label="code"
          value={code}
          onChange={setCode}
          options={[
            { value: "none", label: "no code" },
            { value: "three", label: "3 times" },
            { value: "five", label: "5 times" },
            { value: "seven", label: "7 times" },
            { value: "hamming", label: "Hamming (7, 4)" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="probability of a wrong bit" value={k} min={0} max={50} step={1} onChange={setK} format={(v) => (v / 100).toFixed(2)} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          send again
        </button>
      </Controls>
      <svg viewBox={`0 0 ${W * 10} ${H * 10}`} role="img" aria-label="The received message, with wrong bits marked" style={{ width: "100%", maxWidth: 400, display: "block", margin: "0 auto" }}>
        <rect width={W * 10} height={H * 10} fill="none" stroke="currentColor" opacity={0.4} />
        {out.map((b, i) => (b || b !== MESSAGE[i] ? <rect key={i} x={(i % W) * 10} y={Math.floor(i / W) * 10} width={9.4} height={9.4} fill={b === MESSAGE[i] ? "var(--link)" : "var(--error)"} opacity={b ? 0.9 : 0.35} /> : null))}
      </svg>
      <Chart x={[0, 0.5]} y={[0, 1]} label="Capacity against the probability of a wrong bit, with the rate of the code" height={170}>
        {(s) => (
          <>
            <path d={curve((x) => 1 - h2(x), 0, 0.5, s)} fill="none" stroke="var(--success)" strokeWidth={2} />
            <circle cx={s.x(p)} cy={s.y(rate)} r={5} fill={rate < cap ? "var(--link)" : "var(--error)"} />
          </>
        )}
      </Chart>
      <Readout>
        {wrong} of {MESSAGE.length} bits arrive wrong ({((100 * wrong) / MESSAGE.length).toFixed(1)}%), marked red. The rate is {rate.toFixed(3)} message bits for each bit sent (dot). The capacity of this channel is {cap.toFixed(3)} (curve). {rate < cap ? "Below the curve, some code of this rate makes almost no errors." : "Above the curve, no code can be reliable."}
      </Readout>
    </Viz>
  );
}
