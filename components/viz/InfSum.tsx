"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "opposite" | "same" | "mixed";
const PAIRS: Record<Key, { name: string; f: (x: number) => number; g: (x: number) => number }> = {
  opposite: { name: "f = x, g = 1 − x", f: (x) => x, g: (x) => 1 - x },
  same: { name: "f = x, g = x²", f: (x) => x, g: (x) => x * x },
  mixed: { name: "f = sin 2πx, g = cos 2πx", f: (x) => Math.sin(2 * Math.PI * x), g: (x) => Math.cos(2 * Math.PI * x) },
};

function infsup(h: (x: number) => number, a: number, b: number) {
  let m = Infinity;
  let M = -Infinity;
  for (let k = 0; k <= 200; k++) {
    const v = h(a + ((b - a) * k) / 200);
    m = Math.min(m, v);
    M = Math.max(M, v);
  }
  return { m, M };
}

/** On a piece of a partition, inf(f + g) ≥ inf f + inf g and sup(f + g) ≤ sup f + sup g, usually strictly. */
export function InfSum() {
  const [key, setKey] = useState<Key>("opposite");
  const [w, setW] = useState(4);
  const [c, setC] = useState(0);
  const P = PAIRS[key];
  const width = w / 8;
  const a = Math.min(c / 8, 1 - width);
  const b = a + width;
  const F = infsup(P.f, a, b);
  const G = infsup(P.g, a, b);
  const S = infsup((x) => P.f(x) + P.g(x), a, b);
  return (
    <Viz label="infimum of a sum">
      <Controls>
        <Choice label="Pair" value={key} onChange={setKey} options={(Object.keys(PAIRS) as Key[]).map((k) => ({ value: k, label: PAIRS[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="start" value={c} min={0} max={7} onChange={setC} format={(k) => fmt(Math.min(k / 8, 1 - width), 3)} />
        <Stepper label="width" value={w} min={1} max={8} onChange={setW} format={(k) => fmt(k / 8, 3)} />
      </Controls>
      <Plot xmin={-0.05} xmax={1.05} ymin={-1.6} ymax={2.2} width={460} height={280} label={`f, g and f + g for ${P.name}, with the piece [${fmt(a, 3)}, ${fmt(b, 3)}] shaded.`}>
        {(s) => (
          <>
            <rect x={s.x(a)} y={s.y(2.2)} width={s.x(b) - s.x(a)} height={s.y(-1.6) - s.y(2.2)} fill="var(--link)" opacity={0.08} />
            <path d={curve(P.f, 0, 1, s, 200)} fill="none" stroke="var(--link)" strokeWidth={1.5} />
            <path d={curve(P.g, 0, 1, s, 200)} fill="none" stroke="var(--link)" strokeWidth={1.5} strokeDasharray="5 4" />
            <path d={curve((x) => P.f(x) + P.g(x), 0, 1, s, 200)} fill="none" stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        inf f + inf g = {fmt(F.m, 3)} + {fmt(G.m, 3)} = {fmt(F.m + G.m, 3)} · inf (f + g) = {fmt(S.m, 3)}
      </p>
      <p className="mono-line">
        sup f + sup g = {fmt(F.M + G.M, 3)} · sup (f + g) = {fmt(S.M, 3)}
      </p>
      <Readout>
        {S.m > F.m + G.m + 1e-9
          ? "Here inf(f + g) is strictly bigger than inf f + inf g: f and g reach their lowest values at different points, and f + g never gets that low. So L(f + g, P) ≥ L(f, P) + L(g, P), with no equality in general."
          : "Here f and g reach their lowest values at the same point, so inf(f + g) = inf f + inf g. Only the inequality holds in general; try the other pairs."}
      </Readout>
    </Viz>
  );
}
