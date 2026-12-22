"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { normalDraw, phi, rng } from "./prob";

const D = [0.05, 0.3, 1, 2, 5, 20, 100];
const S: Record<string, (x: number) => number> = {
  "one hill": (x) => phi((x - 2.4) / Math.sqrt(0.8)) / Math.sqrt(0.8),
  "two hills": (x) => (0.5 * phi((x + 2) / 0.6)) / 0.6 + (0.5 * phi((x - 3) / 0.6)) / 0.6,
};

/** Blitzstein and Hwang, example 12.1.8: a random walk that accepts or rejects its own steps. Trace on the left, histogram on the right. */
export function MetropolisTrace() {
  const [kind, setKind] = useState("one hill");
  const [k, setK] = useState(2);
  const [n, setN] = useState(500);
  const d = D[k];
  const f = S[kind];
  const u = rng(17 + k);
  const path = [-4];
  let yes = 0;
  for (let i = 0; i < n; i++) {
    const x = path[i];
    const y = x + d * normalDraw(u);
    const ok = u() < f(y) / f(x);
    if (ok) yes++;
    path.push(ok ? y : x);
  }
  const a = -5;
  const b = 6;
  const cells = 33;
  const w = (b - a) / cells;
  const hist = Array.from({ length: cells }, (_, i) => path.filter((x) => x >= a + i * w && x < a + (i + 1) * w).length / path.length / w);
  const tail = path.slice(-500);
  const top = 0.75;
  return (
    <Viz label="a walk that chooses">
      <Choice label="target" options={Object.keys(S).map((k) => ({ value: k, label: k }))} value={kind} onChange={(v) => { setKind(v); setN(500); }} />
      <Controls>
        <Stepper label="size of the proposed steps" value={k} min={0} max={D.length - 1} format={(v) => String(D[v])} onChange={(v) => { setK(v); setN(500); }} />
        <button type="button" className="viz-button" onClick={() => setN(Math.min(20000, n * 2))}>
          run on
        </button>
        <button type="button" className="viz-button" onClick={() => setN(500)}>
          first 500 steps
        </button>
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <div style={{ flex: "1 1 260px" }}>
          <Chart x={[n + 1 - tail.length, n]} y={[a, b]} width={320} height={230} label="The last 500 positions of the chain">
            {(s) => <polyline points={tail.map((x, i) => `${s.x(n + 1 - tail.length + i)},${s.y(x)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.2} />}
          </Chart>
        </div>
        <div style={{ flex: "1 1 260px" }}>
          <Chart x={[a, b]} y={[0, top]} width={320} height={230} label="Histogram of all positions so far, with the target density">
            {(s) => (
              <>
                {hist.map((h, i) => (
                  <rect key={i} x={s.x(a + i * w)} width={s.x(w) - s.x(0) - 1} y={s.y(Math.min(top, h))} height={s.y(0) - s.y(Math.min(top, h))} fill="var(--success)" opacity={0.45} />
                ))}
                <path d={curve(f, a, b, s, 200)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
              </>
            )}
          </Chart>
        </div>
      </div>
      <Readout>
        {n} steps from the start at −4, of which {((100 * yes) / n).toFixed(0)} per cent were accepted. Left: the last {tail.length - (n < 500 ? 1 : 0)} positions. Right: all positions, and the target as a curve. The chain only ever uses ratios of the target.
      </Readout>
    </Viz>
  );
}
