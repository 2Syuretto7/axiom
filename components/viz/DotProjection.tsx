"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

/** The dot product as length times length times cosine, and the projection of v onto u. */
export function DotProjection() {
  const [ux, setUx] = useState(5);
  const [uy, setUy] = useState(1);
  const [vx, setVx] = useState(2);
  const [vy, setVy] = useState(4);
  const dot = ux * vx + uy * vy;
  const nu = Math.hypot(ux, uy);
  const nv = Math.hypot(vx, vy);
  const ok = nu > 0 && nv > 0;
  const cos = ok ? dot / (nu * nv) : NaN;
  const theta = ok ? (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI : NaN;
  const k = nu > 0 ? dot / (nu * nu) : 0;
  const px = k * ux;
  const py = k * uy;
  const kind = !ok ? "" : dot > 0 ? "acute (u · v > 0)" : dot < 0 ? "obtuse (u · v < 0)" : "a right angle (u · v = 0)";
  return (
    <Viz label="Dot product and projection">
      <Controls>
        <Stepper label="u₁" value={ux} min={-6} max={6} onChange={setUx} />
        <Stepper label="u₂" value={uy} min={-6} max={6} onChange={setUy} />
        <Stepper label="v₁" value={vx} min={-6} max={6} onChange={setVx} />
        <Stepper label="v₂" value={vy} min={-6} max={6} onChange={setVy} />
      </Controls>
      <p className="mono-line">
        u · v = ({ux})({vx}) + ({uy})({vy}) = <span className="hot">{dot}</span>
        {ok ? ` · ‖u‖‖v‖cos θ = ${fmt(nu, 3)} × ${fmt(nv, 3)} × ${fmt(cos, 3)} = ${fmt(nu * nv * cos, 3)}` : ""}
      </p>
      <p className="mono-line">
        {ok ? `θ = ${fmt(theta, 2)}°, ${kind} · comp_u v = ${fmt(dot / nu, 3)} · proj_u v = ⟨${fmt(px, 3)}, ${fmt(py, 3)}⟩` : "One of the vectors is zero: no angle."}
      </p>
      <Plot xmin={-8} xmax={8} ymin={-7} ymax={7} width={460} height={400} label={`The vectors u = ⟨${ux}, ${uy}⟩ and v = ⟨${vx}, ${vy}⟩, with the projection of v onto u.`}>
        {(s) => (
          <>
            {nu > 0 ? <line x1={s.x(-20 * ux / nu)} y1={s.y(-20 * uy / nu)} x2={s.x(20 * ux / nu)} y2={s.y(20 * uy / nu)} stroke="var(--link)" opacity={0.2} /> : null}
            {ok ? <line x1={s.x(vx)} y1={s.y(vy)} x2={s.x(px)} y2={s.y(py)} stroke="currentColor" strokeDasharray="4 4" opacity={0.6} /> : null}
            <Arrow s={s} x0={0} y0={0} x1={ux} y1={uy} color="var(--link)" />
            <Arrow s={s} x0={0} y0={0} x1={vx} y1={vy} color="var(--success)" />
            {ok ? <Arrow s={s} x0={0} y0={0} x1={px} y1={py} color="var(--error)" width={3.2} /> : null}
            {ok ? <Arrow s={s} x0={px} y0={py} x1={vx} y1={vy} color="var(--error)" width={1.4} dash="3 3" /> : null}
          </>
        )}
      </Plot>
      <Readout>{`Blue: u, with the line through it. Green: v. Red: the projection of v onto u, the shadow v casts on that line when light falls perpendicular to it; the thin red arrow is the rest of v, perpendicular to u. The dot product is ‖u‖ times the signed length of the shadow, so it is positive, zero or negative as the angle is acute, right or obtuse.`}</Readout>
    </Viz>
  );
}
