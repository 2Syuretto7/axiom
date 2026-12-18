"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sinc" | "hole" | "jump" | "inf" | "osc" | "recip";
const FN: Record<Key, { name: string; f: (x: number) => number; a: number; win: [number, number, number, number]; verdict: string; jump?: number; fa?: number }> = {
  sinc: { name: "sin x / x", f: (x) => Math.sin(x) / x, a: 0, win: [-8, 8, -0.5, 1.4], verdict: "Both sides close in on 1: the limit is 1, although the function is not defined at 0." },
  hole: { name: "(x² − 4)/(x − 2), f(2) = 1", f: (x) => (x * x - 4) / (x - 2), a: 2, win: [-1, 5, -1, 7], verdict: "Both sides close in on 4: the limit is 4. The value f(2) = 1 (the lone dot) plays no part.", fa: 1 },
  jump: { name: "|x − 1|/(x − 1)", f: (x) => Math.abs(x - 1) / (x - 1), a: 1, win: [-2, 4, -2, 2], verdict: "From the left the values are −1, from the right 1. The one-sided limits differ, so there is no limit.", jump: 1 },
  inf: { name: "1/x²", f: (x) => 1 / (x * x), a: 0, win: [-3, 3, -1, 12], verdict: "The values grow without bound on both sides: the limit is +∞, so no real limit exists. x = 0 is a vertical asymptote." },
  recip: { name: "1/x", f: (x) => 1 / x, a: 0, win: [-3, 3, -8, 8], verdict: "Left: towards −∞. Right: towards +∞. No limit, not even an infinite one. x = 0 is a vertical asymptote.", jump: 1 },
  osc: { name: "sin(π/x)", f: (x) => Math.sin(Math.PI / x), a: 0, win: [-1, 1, -1.5, 1.5], verdict: "The values swing between −1 and 1 however close you come to 0. No single number is approached: no limit." },
};
const DIST = [1, 0.5, 0.1, 0.05, 0.01, 0.001, 0.0001];

/** Approach a point from the left or the right, step by step, and watch the values of the function. */
export function LimitExplorer() {
  const [key, setKey] = useState<Key>("sinc");
  const [di, setDi] = useState(0);
  const [side, setSide] = useState<"left" | "right">("right");
  const F = FN[key];
  const d = DIST[di];
  const x = side === "left" ? F.a - d : F.a + d;
  const y = F.f(x);
  const [x0, x1, y0, y1] = F.win;
  const rows = DIST.slice(0, di + 1);
  return (
    <Viz label="approaching a point">
      <Controls>
        <Choice
          label="Function"
          value={key}
          onChange={(k) => {
            setKey(k);
            setDi(0);
          }}
          options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))}
        />
      </Controls>
      <Controls>
        <Choice
          label="Side"
          value={side}
          onChange={setSide}
          options={[
            { value: "left", label: "From the left" },
            { value: "right", label: "From the right" },
          ]}
        />
        <Stepper label="distance from a" value={di} min={0} max={DIST.length - 1} onChange={setDi} format={(i) => String(DIST[i])} />
      </Controls>
      <p className="mono-line">
        a = {fmt(F.a)} · x = {fmt(x, 5)} · <span className="hot">f(x) = {Number.isFinite(y) ? fmt(y, 6) : "undefined"}</span>
      </p>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={460} height={340} label={`Graph of ${F.name} near x = ${F.a}, with the point x = ${fmt(x, 5)} marked.`}>
        {(s) => (
          <>
            <line x1={s.x(F.a)} x2={s.x(F.a)} y1={s.y(y0)} y2={s.y(y1)} stroke="currentColor" opacity={0.3} strokeDasharray="3 3" />
            <path d={curve(F.f, x0, F.a - 1e-6, s, key === "osc" ? 4000 : 600, 1e3, F.jump ?? Infinity)} fill="none" stroke="currentColor" strokeWidth={2} />
            <path d={curve(F.f, F.a + 1e-6, x1, s, key === "osc" ? 4000 : 600, 1e3, F.jump ?? Infinity)} fill="none" stroke="currentColor" strokeWidth={2} />
            {F.fa !== undefined ? <circle cx={s.x(F.a)} cy={s.y(F.fa)} r={4} fill="currentColor" /> : null}
            {Number.isFinite(y) && y > y0 && y < y1 ? <circle cx={s.x(x)} cy={s.y(y)} r={5} fill="var(--link)" /> : null}
          </>
        )}
      </Plot>
      <table className="viz-table">
        <thead>
          <tr>
            <th>x</th>
            <th>f(x)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const xx = side === "left" ? F.a - r : F.a + r;
            const v = F.f(xx);
            return (
              <tr key={r}>
                <td>{fmt(xx, 5)}</td>
                <td>{Number.isFinite(v) ? fmt(v, 6) : "undefined"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Readout>{di >= 4 ? F.verdict : "Step closer to a, then try the other side."}</Readout>
    </Viz>
  );
}
