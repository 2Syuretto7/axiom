"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sin" | "wave" | "cubic";
const FN: Record<Key, { name: string; f: (x: number) => number; fp: (x: number) => number }> = {
  sin: { name: "sin x", f: Math.sin, fp: Math.cos },
  wave: { name: "x/2 + sin(2x)/4", f: (x) => x / 2 + Math.sin(2 * x) / 4, fp: (x) => 0.5 + Math.cos(2 * x) / 2 },
  cubic: { name: "x³/6 − x", f: (x) => x ** 3 / 6 - x, fp: (x) => (x * x) / 2 - 1 },
};
const LO = -3;
const HI = 3;

/** If |f′| ≤ M then the graph never leaves the cone of slopes ±M drawn from any of its points. */
export function SlopeCone() {
  const [key, setKey] = useState<Key>("sin");
  const [ai, setAi] = useState(0);
  const [m10, setM10] = useState(10);
  const F = FN[key];
  const a = ai / 2;
  const M = m10 / 10;
  const xs = Array.from({ length: 601 }, (_, k) => LO + ((HI - LO) * k) / 600);
  const sup = Math.max(...xs.map((x) => Math.abs(F.fp(x))));
  const escape = xs.find((x) => Math.abs(F.f(x) - F.f(a)) > M * Math.abs(x - a) + 1e-9);
  const fa = F.f(a);
  return (
    <Viz label="a bound on f′ is a bound on f">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="a" value={ai} min={-4} max={4} onChange={setAi} format={(k) => fmt(k / 2, 1)} />
        <Stepper label="M" value={m10} min={2} max={20} onChange={setM10} format={(k) => fmt(k / 10, 1)} />
      </Controls>
      <Plot xmin={LO} xmax={HI} ymin={-4} ymax={4} width={460} height={300} label={`Graph of ${F.name} with the cone of slopes plus and minus ${M} from x = ${a}.`}>
        {(s) => (
          <>
            <path d={`M ${s.x(a)} ${s.y(fa)} L ${s.x(HI)} ${s.y(fa + M * (HI - a))} L ${s.x(HI)} ${s.y(fa - M * (HI - a))} Z M ${s.x(a)} ${s.y(fa)} L ${s.x(LO)} ${s.y(fa + M * (a - LO))} L ${s.x(LO)} ${s.y(fa - M * (a - LO))} Z`} fill="var(--success)" opacity={0.12} />
            <path d={curve(F.f, LO, HI, s, 400)} fill="none" stroke="currentColor" strokeWidth={2} />
            <circle cx={s.x(a)} cy={s.y(fa)} r={4} fill="currentColor" />
            {escape !== undefined ? <circle cx={s.x(escape)} cy={s.y(F.f(escape))} r={5} fill="none" stroke="var(--error)" strokeWidth={2} /> : null}
          </>
        )}
      </Plot>
      <p className="mono-line">largest |f′| on [−3, 3] ≈ {fmt(sup, 3)} · M = {fmt(M, 1)}</p>
      <Readout>
        {escape === undefined
          ? M >= sup - 1e-9
            ? `Since |f′| ≤ ${fmt(M, 1)} everywhere, the mean value theorem gives |f(x) − f(a)| = |f′(c)||x − a| ≤ ${fmt(M, 1)}|x − a|: the graph stays inside the cone.`
            : `M is smaller than the largest |f′|, but the graph happens to stay in the cone from this a. Move a, or lower M, and it will escape somewhere.`
          : `The graph leaves the cone near x = ${fmt(escape, 2)} (circled). That can only happen because |f′| exceeds ${fmt(M, 1)} somewhere between a and that point: the mean value theorem finds a c with |f′(c)| = |f(x) − f(a)|/|x − a| > M.`}
      </Readout>
    </Viz>
  );
}
