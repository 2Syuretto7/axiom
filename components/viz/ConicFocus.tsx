"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** The conic r = ep/(1 + e cos θ): every point's distance to the focus is e times its distance to the directrix. */
export function ConicFocus() {
  const [ei, setEi] = useState(12);
  const [p, setP] = useState(3);
  const [k, setK] = useState(5);
  const e = ei / 20;
  const N = 24;
  const r = (t: number) => (e * p) / (1 + e * Math.cos(t));
  const R = 10;
  const t = (2 * Math.PI * k) / N;
  const rt = r(t);
  const ok = Number.isFinite(rt) && Math.abs(rt) < 1e3 && Math.abs(1 + e * Math.cos(t)) > 1e-9;
  const px = ok ? rt * Math.cos(t) : NaN;
  const py = ok ? rt * Math.sin(t) : NaN;
  const pf = Math.hypot(px, py);
  const pd = Math.abs(p - px);
  const kind = e === 0 ? "circle" : e < 1 ? "ellipse" : e === 1 ? "parabola" : "hyperbola";
  let extra = "";
  if (e > 0 && e < 1) {
    const a = (e * p) / (1 - e * e);
    const c = e * a;
    extra = `Here a = ${fmt(a, 3)}, c = ea = ${fmt(c, 3)}, b = ${fmt(Math.sqrt(a * a - c * c), 3)}: the centre is at (${fmt(-c, 3)}, 0) and the other focus at (${fmt(-2 * c, 3)}, 0).`;
  } else if (e > 1) {
    const a = (e * p) / (e * e - 1);
    extra = `Here a = ${fmt(a, 3)} and c = ea = ${fmt(e * a, 3)}. Directions with 1 + e cos θ < 0 give r < 0 and draw the far branch, around the other focus at (${fmt(2 * e * a, 3)}, 0). The asymptotes are parallel to the directions where 1 + e cos θ = 0.`;
  } else if (e === 1) {
    extra = "The curve never closes: as θ → π, r → ∞.";
  } else {
    extra = "With e = 0 the formula gives r = 0; a circle is the limit of ellipses as e → 0 with ep held fixed, not a member of this family.";
  }
  return (
    <Viz label="Conics from focus and directrix">
      <Controls>
        <Stepper label="eccentricity e" value={ei} min={0} max={40} onChange={setEi} format={(v) => fmt(v / 20, 2)} />
        <Stepper label="directrix x = p" value={p} min={1} max={6} onChange={setP} />
        <Stepper label="θ" value={k} min={0} max={N - 1} onChange={setK} format={(v) => `${(v * 360) / N}°`} />
      </Controls>
      <p className="mono-line">
        {kind} · r = {fmt(e * p, 3)}/(1 + {fmt(e, 2)} cos θ)
        {ok && e > 0 ? <span className="hot"> · |PF| = {fmt(pf, 3)}, |PD| = {fmt(pd, 3)}, ratio = {fmt(pf / pd, 3)}</span> : " · no point in this direction"}
      </p>
      <Plot xmin={-R - 4} xmax={R} ymin={-R + 1} ymax={R - 1} width={520} height={400} label={`The ${kind} with eccentricity ${fmt(e, 2)}, focus at the origin and directrix x = ${p}.`}>
        {(s) => {
          let d = "";
          let pen = false;
          let lastY = 0;
          for (let i = 0; i <= 1440; i++) {
            const q = (2 * Math.PI * i) / 1440;
            const v = r(q);
            if (!Number.isFinite(v) || Math.abs(v) > 60) { pen = false; continue; }
            const X = s.x(v * Math.cos(q));
            const Y = s.y(v * Math.sin(q));
            if (pen && Math.abs(Y - lastY) > 200) pen = false;
            d += `${pen ? "L" : "M"}${X.toFixed(1)},${Y.toFixed(1)}`;
            lastY = Y;
            pen = true;
          }
          return (
            <>
              <line x1={s.x(p)} x2={s.x(p)} y1={s.y(-R)} y2={s.y(R)} stroke="var(--success)" strokeWidth={1.6} />
              {e > 0 ? <path d={d} fill="none" stroke="var(--link)" strokeWidth={2.2} /> : null}
              <circle cx={s.x(0)} cy={s.y(0)} r={4} fill="var(--success)" />
              {ok && e > 0 ? (
                <>
                  <line x1={s.x(0)} y1={s.y(0)} x2={s.x(px)} y2={s.y(py)} stroke="var(--error)" strokeWidth={1.6} />
                  <line x1={s.x(px)} y1={s.y(py)} x2={s.x(p)} y2={s.y(py)} stroke="var(--error)" strokeWidth={1.6} strokeDasharray="5 4" />
                  <circle cx={s.x(px)} cy={s.y(py)} r={4.5} fill="var(--error)" />
                </>
              ) : null}
            </>
          );
        }}
      </Plot>
      <Readout>{`Green: the focus F at the origin and the directrix x = p. For the point P in direction θ, the solid red segment is |PF| and the dashed one is |PD|, the distance to the directrix; their ratio is always e. ${extra}`}</Readout>
    </Viz>
  );
}
