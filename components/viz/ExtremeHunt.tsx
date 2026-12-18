"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cubic" | "cusp" | "trig";
const cbrt = (x: number) => Math.sign(x) * Math.abs(x) ** (1 / 3);
const FN: Record<Key, { name: string; f: (x: number) => number; crit: number[]; lo: number; hi: number; ymin: number; ymax: number; step: number }> = {
  cubic: { name: "x³ − 3x² − 9x + 5", f: (x) => x ** 3 - 3 * x * x - 9 * x + 5, crit: [-1, 3], lo: -3, hi: 6, ymin: -30, ymax: 60, step: 0.5 },
  cusp: { name: "x^(2/3)(x − 5)", f: (x) => cbrt(x) ** 2 * (x - 5), crit: [0, 2], lo: -2, hi: 6, ymin: -9, ymax: 4, step: 0.5 },
  trig: { name: "sin x + cos x", f: (x) => Math.sin(x) + Math.cos(x), crit: [Math.PI / 4, (5 * Math.PI) / 4], lo: 0, hi: 2 * Math.PI, ymin: -1.8, ymax: 1.8, step: Math.PI / 8 },
};

/** The closed interval method: compare f at the critical points inside [a, b] and at the two ends. */
export function ExtremeHunt() {
  const [key, setKey] = useState<Key>("cubic");
  const [ai, setAi] = useState(2);
  const [bi, setBi] = useState(18);
  const F = FN[key];
  const steps = Math.round((F.hi - F.lo) / F.step);
  const a = F.lo + Math.min(ai, bi - 1) * F.step;
  const b = F.lo + Math.max(bi, ai + 1) * F.step;
  const cands = [{ x: a, kind: "end" }, ...F.crit.filter((c) => c > a + 1e-9 && c < b - 1e-9).map((x) => ({ x, kind: "critical" })), { x: b, kind: "end" }].map((c) => ({ ...c, y: F.f(c.x) }));
  const ymax = Math.max(...cands.map((c) => c.y));
  const ymin = Math.min(...cands.map((c) => c.y));
  return (
    <Viz label="the closed interval method">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setAi(2); setBi(Math.round((FN[k].hi - FN[k].lo) / FN[k].step) - 2); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `f(x) = ${FN[k].name}` }))} />
      </Controls>
      <Controls>
        <Stepper label="a" value={ai} min={0} max={bi - 1} onChange={setAi} format={(n) => fmt(F.lo + n * F.step, 3)} />
        <Stepper label="b" value={bi} min={ai + 1} max={steps} onChange={setBi} format={(n) => fmt(F.lo + n * F.step, 3)} />
      </Controls>
      <table className="viz-table">
        <thead>
          <tr><th>candidate</th><th>x</th><th>f(x)</th><th></th></tr>
        </thead>
        <tbody>
          {cands.map((c, k) => (
            <tr key={k}>
              <td>{c.kind}</td>
              <td className="num">{fmt(c.x, 3)}</td>
              <td className="num">{fmt(c.y, 4)}</td>
              <td className="hot">{c.y === ymax ? "absolute maximum" : c.y === ymin ? "absolute minimum" : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Plot xmin={F.lo} xmax={F.hi} ymin={F.ymin} ymax={F.ymax} width={460} height={280} label={`Graph of ${F.name} with the interval [${fmt(a, 3)}, ${fmt(b, 3)}] highlighted.`}>
        {(s) => (
          <>
            <path d={curve(F.f, F.lo, F.hi, s, 400)} fill="none" stroke="currentColor" strokeWidth={1.4} opacity={0.3} />
            <path d={curve(F.f, a, b, s, 400)} fill="none" stroke="currentColor" strokeWidth={2.4} />
            {cands.map((c, k) => (
              <circle key={k} cx={s.x(c.x)} cy={s.y(c.y)} r={5} fill={c.y === ymax ? "var(--success)" : c.y === ymin ? "var(--error)" : "var(--link)"} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {`Only ${cands.length} numbers need comparing: f at the ${cands.length - 2} critical point${cands.length - 2 === 1 ? "" : "s"} inside the interval and at the two ends. The largest is ${fmt(ymax, 4)} and the smallest ${fmt(ymin, 4)}. Move a and b to see the extremes jump between critical points and ends.`}
      </Readout>
    </Viz>
  );
}
