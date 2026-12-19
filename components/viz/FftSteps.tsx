"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type C = [number, number];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
const mul = (a: C, b: C): C => [
  a[0] * b[0] - a[1] * b[1],
  a[0] * b[1] + a[1] * b[0],
];
const root = (n: number, k: number): C => [
  Math.cos((2 * Math.PI * k) / n),
  Math.sin((2 * Math.PI * k) / n),
];

function cstr([re, im]: C): string {
  const r = Math.abs(re) < 1e-9 ? 0 : re;
  const i = Math.abs(im) < 1e-9 ? 0 : im;
  if (i === 0) return fmt(r, 2);
  const ip = Math.abs(i) === 1 ? "i" : `${fmt(Math.abs(i), 2)}i`;
  if (r === 0) return i < 0 ? `−${ip}` : ip;
  return `${fmt(r, 2)} ${i < 0 ? "−" : "+"} ${ip}`;
}

const bitrev = (k: number, bits: number) => {
  let r = 0;
  for (let b = 0; b < bits; b++) if (k & (1 << b)) r |= 1 << (bits - 1 - b);
  return r;
};

/** Strang 3.5 (equation 13 and figure 3.12): the FFT computes y = Fc in log₂ n stages of butterflies, after a bit-reversing permutation. */
export function FftSteps() {
  const [n, setN] = useState<"4" | "8">("8");
  const [c, setC] = useState([1, 2, 0, 0, 1, 0, 0, 0]);
  const N = Number(n);
  const bits = Math.log2(N);
  const cc = c.slice(0, N);

  // Stage 0: bit-reversed input; stage s merges blocks of size 2ˢ⁻¹ into 2ˢ.
  const stages: C[][] = [];
  let cur: C[] = Array.from({ length: N }, (_, k) => [cc[bitrev(k, bits)], 0]);
  stages.push(cur);
  let mults = 0;
  for (let size = 2; size <= N; size *= 2) {
    const half = size / 2;
    const next: C[] = cur.map((v) => [v[0], v[1]]);
    for (let start = 0; start < N; start += size) {
      for (let j = 0; j < half; j++) {
        const t = mul(root(size, j), cur[start + half + j]);
        mults++;
        next[start + j] = add(cur[start + j], t);
        next[start + half + j] = sub(cur[start + j], t);
      }
    }
    cur = next;
    stages.push(cur);
  }
  const direct: C[] = Array.from({ length: N }, (_, j) =>
    cc.reduce<C>((s, ck, k) => add(s, mul(root(N, j * k), [ck, 0])), [0, 0]),
  );
  const ok = direct.every(
    (d, j) => Math.abs(d[0] - cur[j][0]) + Math.abs(d[1] - cur[j][1]) < 1e-9,
  );
  const set = (i: number, v: number) =>
    setC(c.map((t, k) => (k === i ? v : t)));
  const sgn = (v: number) => (v < 0 ? `−${-v}` : String(v));

  return (
    <Viz label="The fast Fourier transform, stage by stage">
      <Controls>
        <Choice
          label="n"
          value={n}
          onChange={setN}
          options={[
            { value: "4", label: "n = 4" },
            { value: "8", label: "n = 8" },
          ]}
        />
      </Controls>
      <Controls>
        {cc.map((v, i) => (
          <Stepper
            key={i}
            label={`c${"₀₁₂₃₄₅₆₇"[i]}`}
            value={v}
            min={-3}
            max={3}
            onChange={(x) => set(i, x)}
            format={sgn}
          />
        ))}
      </Controls>
      <div style={{ overflowX: "auto" }}>
        <table
          className="viz-table"
          aria-label="values after each stage of the FFT"
        >
          <thead>
            <tr>
              <th>row</th>
              <th>input, bit-reversed</th>
              {stages.slice(1).map((_, s) => (
                <th key={s}>
                  stage {s + 1}: blocks of {2 ** (s + 1)}
                </th>
              ))}
              <th>direct Fc</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: N }, (_, j) => (
              <tr key={j}>
                <td>{j}</td>
                <td>
                  c{"₀₁₂₃₄₅₆₇"[bitrev(j, bits)]} = {sgn(cc[bitrev(j, bits)])}
                </td>
                {stages.slice(1).map((st, s) => (
                  <td
                    key={s}
                    className={s === stages.length - 2 ? "hot" : undefined}
                    style={{ whiteSpace: "nowrap" }}
                  >
                    {cstr(st[j])}
                  </td>
                ))}
                <td style={{ whiteSpace: "nowrap" }}>{cstr(direct[j])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mono-line" style={{ textAlign: "center" }}>
        multiplications: FFT {mults} = ½ · {N} · {bits} · direct {N * N} = {N}²
        · results agree: {ok ? "yes" : "no"}
      </p>
      <Readout>
        {`Each stage combines pairs: the top output is y′ + wʲy″ and the bottom is y′ − wʲy″, one multiplication for two outputs. The input enters with its indices in bit-reversed order (for n = 8: 0, 4, 2, 6, 1, 5, 3, 7), so that every block at every stage holds the even-numbered and odd-numbered parts of a smaller transform. After log₂ n = ${bits} stages the column equals Fc.`}
      </Readout>
    </Viz>
  );
}
