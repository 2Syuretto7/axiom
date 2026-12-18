"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "exp" | "cos" | "log";
const F: Record<Key, { name: string; f: (x: number) => number; c: (k: number) => number }> = {
  exp: { name: "eˣ", f: Math.exp, c: (k) => 1 / fact(k) },
  cos: { name: "cos x", f: Math.cos, c: (k) => (k % 2 ? 0 : (k % 4 === 0 ? 1 : -1) / fact(k)) },
  log: { name: "log(1 + x)", f: (x) => Math.log(1 + x), c: (k) => (k === 0 ? 0 : (k % 2 ? 1 : -1) / k) },
};
function fact(k: number): number {
  let r = 1;
  for (let i = 2; i <= k; i++) r *= i;
  return r;
}

/** Theorem 1: (f(x) − P_n(x))/xⁿ → 0 as x → 0. The remainder is smaller than xⁿ, not merely small. */
export function RemainderRatio() {
  const [key, setKey] = useState<Key>("exp");
  const [n, setN] = useState(2);
  const { name, f, c } = F[key];
  const P = (x: number) => {
    let s = 0;
    for (let k = n; k >= 0; k--) s = s * x + c(k);
    return s;
  };
  const ratio = (x: number) => (Math.abs(x) < 1e-9 ? 0 : (f(x) - P(x)) / Math.pow(x, n));
  const xs = [0.5, 0.1, 0.01, 0.001];
  return (
    <Viz label="The remainder is small compared with xⁿ">
      <Controls>
        <Choice label="f" value={key} onChange={setKey} options={(Object.keys(F) as Key[]).map((k) => ({ value: k, label: F[k].name }))} />
        <Stepper label="n" value={n} min={1} max={6} onChange={setN} />
      </Controls>
      <Plot xmin={-0.9} xmax={0.9} ymin={-0.4} ymax={0.4} width={460} height={240} label={`The graph of (f(x) − P_${n}(x))/x^${n} for f = ${name} on [−0.9, 0.9]; it passes through 0 at x = 0.`}>
        {(s) => <path d={curve(ratio, -0.9, 0.9, s, 400)} fill="none" stroke="var(--link)" strokeWidth={2} />}
      </Plot>
      <p className="mono-line">
        {xs.map((x) => `x = ${x}: ${fmt(ratio(x), 6)}`).join(" · ")}
      </p>
      <Readout>
        {`Dividing the error f − P_${n} by x^${n} still leaves something that tends to 0. In fact it behaves like the next nonzero term, (coefficient) × x^k/x^${n}, so it shrinks linearly or faster. A polynomial of degree ${n} with any other coefficients would leave a ratio that does not tend to 0: that is why P_${n} is the unique best fit of degree ${n} at 0.`}
      </Readout>
    </Viz>
  );
}
