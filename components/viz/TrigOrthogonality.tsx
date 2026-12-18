"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Kind = "ss" | "sc" | "cc";
const NAMES: Record<Kind, string> = { ss: "sin mx · sin nx", sc: "sin mx · cos nx", cc: "cos mx · cos nx" };

/** Products of sines and cosines over [−π, π]: the positive and negative areas cancel unless the frequencies match. */
export function TrigOrthogonality() {
  const [kind, setKind] = useState<Kind>("ss");
  const [m, setM] = useState(2);
  const [n, setN] = useState(3);
  const f = (x: number) => (kind === "ss" ? Math.sin(m * x) * Math.sin(n * x) : kind === "sc" ? Math.sin(m * x) * Math.cos(n * x) : Math.cos(m * x) * Math.cos(n * x));
  const N = 4000;
  const h = (2 * Math.PI) / N;
  let total = 0;
  let pos = 0;
  for (let i = 0; i < N; i++) { const v = f(-Math.PI + (i + 0.5) * h) * h; total += v; if (v > 0) pos += v; }
  const exact = kind === "sc" ? 0 : m === n ? (kind === "cc" && m === 0 ? 2 * Math.PI : m === 0 ? 0 : Math.PI) : 0;
  return (
    <Viz label="orthogonality of sines and cosines">
      <Controls>
        <Choice label="Product" value={kind} onChange={setKind} options={(Object.keys(NAMES) as Kind[]).map((k) => ({ value: k, label: NAMES[k] }))} />
        <Stepper label="m" value={m} min={0} max={8} onChange={setM} />
        <Stepper label="n" value={n} min={0} max={8} onChange={setN} />
      </Controls>
      <p className="mono-line">
        area above the axis {fmt(pos, 4)} · area below {fmt(pos - total, 4)} · <span className="hot">∫ from −π to π = {fmt(Math.abs(total) < 1e-9 ? 0 : total, 4)} (exact {exact === Math.PI ? "π" : exact === 2 * Math.PI ? "2π" : "0"})</span>
      </p>
      <Plot xmin={-Math.PI} xmax={Math.PI} ymin={-1.15} ymax={1.15} width={500} height={240} label={`The graph of ${NAMES[kind].replace("m", String(m)).replace("n", String(n))} over one period, with positive and negative areas shaded.`}>
        {(s) => {
          const up: string[] = [`${s.x(-Math.PI)},${s.y(0)}`];
          const dn: string[] = [`${s.x(-Math.PI)},${s.y(0)}`];
          for (let i = 0; i <= 600; i++) { const x = -Math.PI + (2 * Math.PI * i) / 600; const y = f(x); up.push(`${s.x(x)},${s.y(Math.max(0, y))}`); dn.push(`${s.x(x)},${s.y(Math.min(0, y))}`); }
          up.push(`${s.x(Math.PI)},${s.y(0)}`);
          dn.push(`${s.x(Math.PI)},${s.y(0)}`);
          return (
            <>
              <polygon points={up.join(" ")} fill="var(--link)" opacity={0.35} />
              <polygon points={dn.join(" ")} fill="var(--error)" opacity={0.3} />
              <path d={curve(f, -Math.PI, Math.PI, s, 800)} fill="none" stroke="currentColor" strokeWidth={1.8} />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`Blue area counts as positive, red as negative. By the product-to-sum formulas, the product is a sum of cosines (or sines) of the frequencies m + n and m − n, and each of those integrates to zero over a whole period, unless its frequency is zero. So the integral vanishes whenever m ≠ n, and sin mx · cos nx always integrates to zero. When m = n ≠ 0, sin² or cos² averages ½ and the integral is π. These facts are the foundation of Fourier series.`}
      </Readout>
    </Viz>
  );
}
