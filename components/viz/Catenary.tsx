"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Mode = "chain" | "angle";
const L = 2;

/** The catenary y = a cosh(x/a) against a parabola with the same ends and sag; and the hyperbolic angle as twice a sector's area. */
export function Catenary() {
  const [mode, setMode] = useState<Mode>("chain");
  const [ai, setAi] = useState(4);
  const [ti, setTi] = useState(6);
  const a = ai / 4;
  const t = ti / 5;
  const cat = (x: number) => a * Math.cosh(x / a);
  const low = a;
  const high = cat(L);
  const sag = high - low;
  const par = (x: number) => low + (sag * x * x) / (L * L);
  const len = 2 * a * Math.sinh(L / a);
  const area = 2 * a * a * Math.sinh(L / a);
  const ch = Math.cosh(t);
  const sh = Math.sinh(t);
  return (
    <Viz label="hyperbolic functions: the catenary and the hyperbolic angle">
      <Controls>
        <Choice label="Show" value={mode} onChange={setMode} options={[{ value: "chain", label: "hanging chain, y = a cosh(x/a)" }, { value: "angle", label: "hyperbolic angle on x² − y² = 1" }]} />
        {mode === "chain" ? (
          <Stepper label="a" value={ai} min={2} max={12} onChange={setAi} format={(i) => fmt(i / 4, 2)} />
        ) : (
          <Stepper label="t" value={ti} min={-10} max={10} onChange={setTi} format={(i) => fmt(i / 5, 1)} />
        )}
      </Controls>
      {mode === "chain" ? (
        <>
          <p className="mono-line">
            sag {fmt(sag, 4)} · arc length 2a sinh(2/a) = {fmt(len, 4)} · <span className="hot">area under ÷ arc length = {fmt(area / len, 4)} = a</span>
          </p>
          <Plot xmin={-2.6} xmax={2.6} ymin={0} ymax={Math.max(high * 1.08, 1.5)} width={460} height={300} label={`The catenary y = ${fmt(a, 2)} cosh(x/${fmt(a, 2)}) between posts at x = −2 and x = 2, with a parabola through the same three points.`}>
            {(s) => (
              <>
                <path d={`${curve(cat, -L, L, s, 300)} L ${s.x(L)} ${s.y(0)} L ${s.x(-L)} ${s.y(0)} Z`} fill="var(--link)" opacity={0.12} />
                <line x1={s.x(-L)} x2={s.x(-L)} y1={s.y(0)} y2={s.y(high)} stroke="currentColor" strokeWidth={4} />
                <line x1={s.x(L)} x2={s.x(L)} y1={s.y(0)} y2={s.y(high)} stroke="currentColor" strokeWidth={4} />
                <path d={curve(par, -L, L, s, 300)} fill="none" stroke="var(--error)" strokeWidth={1.5} strokeDasharray="5 4" />
                <path d={curve(cat, -L, L, s, 300)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
              </>
            )}
          </Plot>
          <Readout>
            {`The blue chain is a catenary; the dashed red curve is the parabola with the same ends and the same lowest point. They are close for a taut chain (large a) and differ visibly for a slack one (small a): near the posts the catenary is steeper. Galileo thought a hanging chain was a parabola; it is not. The ratio of the shaded area to the chain's length is always exactly a.`}
          </Readout>
        </>
      ) : (
        <>
          <p className="mono-line">
            (cosh t, sinh t) = ({fmt(ch, 4)}, {fmt(sh, 4)}) · cosh² t − sinh² t = {fmt(ch * ch - sh * sh, 4)} · <span className="hot">shaded area = t/2 = {fmt(t / 2, 3)}</span>
          </p>
          <Plot xmin={-0.5} xmax={4} ymin={-3.8} ymax={3.8} width={380} height={340} label={`The point (cosh t, sinh t) on the hyperbola x² − y² = 1 for t = ${fmt(t, 1)}, with the hyperbolic sector shaded.`}>
            {(s) => {
              const pts: string[] = [`${s.x(0)},${s.y(0)}`];
              const N = 60;
              for (let i = 0; i <= N; i++) { const u = (t * i) / N; pts.push(`${s.x(Math.cosh(u))},${s.y(Math.sinh(u))}`); }
              return (
                <>
                  <polygon points={pts.join(" ")} fill="var(--link)" opacity={0.3} />
                  <line x1={s.x(-0.5)} x2={s.x(4)} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" strokeWidth={0.5} />
                  <polyline points={Array.from({ length: 121 }, (_, i) => { const u = -2.1 + (4.2 * i) / 120; return `${s.x(Math.cosh(u))},${s.y(Math.sinh(u))}`; }).join(" ")} fill="none" stroke="currentColor" strokeWidth={2} />
                  <line x1={s.x(0)} y1={s.y(0)} x2={s.x(ch)} y2={s.y(sh)} stroke="var(--error)" strokeWidth={2} />
                  <line x1={s.x(ch)} y1={s.y(0)} x2={s.x(ch)} y2={s.y(sh)} stroke="var(--success)" strokeDasharray="4 3" />
                  <circle cx={s.x(ch)} cy={s.y(sh)} r={4} fill="var(--error)" />
                </>
              );
            }}
          </Plot>
          <Readout>
            {`Just as (cos t, sin t) on the unit circle cuts off a sector of area t/2, the point (cosh t, sinh t) on the hyperbola x² − y² = 1 cuts off a hyperbolic sector (shaded) of area exactly t/2. The green dashed segment has length sinh t and the foot of it sits at x = cosh t. Negative t goes below the axis and counts the area as negative.`}
          </Readout>
        </>
      )}
    </Viz>
  );
}
