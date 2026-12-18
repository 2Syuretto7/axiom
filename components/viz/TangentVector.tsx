"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { Arrow3, SpaceView, type P3 } from "./space";

type Key = "helix" | "cubic" | "ellipse" | "coaster";

const CURVES: Record<Key, { label: string; formula: string; r: (t: number) => P3; dr: (t: number) => P3; t0: number; t1: number; R: number }> = {
  helix: { label: "helix ⟨2 cos t, 2 sin t, t/2⟩", formula: "⟨2 cos t, 2 sin t, t/2⟩", r: (t) => [2 * Math.cos(t), 2 * Math.sin(t), t / 2 - 1.5], dr: (t) => [-2 * Math.sin(t), 2 * Math.cos(t), 0.5], t0: 0, t1: 2 * Math.PI, R: 3.5 },
  cubic: { label: "twisted cubic ⟨t, t², t³⟩", formula: "⟨t, t², t³⟩", r: (t) => [t, t * t, t * t * t], dr: (t) => [1, 2 * t, 3 * t * t], t0: -1.4, t1: 1.4, R: 3 },
  ellipse: { label: "ellipse ⟨3 cos t, 2 sin t, 0⟩", formula: "⟨3 cos t, 2 sin t, 0⟩", r: (t) => [3 * Math.cos(t), 2 * Math.sin(t), 0], dr: (t) => [-3 * Math.sin(t), 2 * Math.cos(t), 0], t0: 0, t1: 2 * Math.PI, R: 3.5 },
  coaster: { label: "roller coaster ⟨3 cos t, 3 sin t, sin 2t⟩", formula: "⟨3 cos t, 3 sin t, sin 2t⟩", r: (t) => [3 * Math.cos(t), 3 * Math.sin(t), Math.sin(2 * t)], dr: (t) => [-3 * Math.sin(t), 3 * Math.cos(t), 2 * Math.cos(2 * t)], t0: 0, t1: 2 * Math.PI, R: 3.5 },
};

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (c: number, a: P3): P3 => [c * a[0], c * a[1], c * a[2]];
const len = (a: P3) => Math.hypot(a[0], a[1], a[2]);

/** The derivative of a vector-valued function as the limit of difference quotients: secant vectors turning into the tangent vector. */
export function TangentVector() {
  const [key, setKey] = useState<Key>("helix");
  const [frac, setFrac] = useState(30);
  const [hExp, setHExp] = useState(0);
  const c = CURVES[key];
  const t = c.t0 + ((c.t1 - c.t0) * frac) / 100;
  const h = Math.pow(2, -hExp);
  const P = c.r(t);
  const Q = c.r(t + h);
  const dq = mul(1 / h, sub(Q, P));
  const d = c.dr(t);
  const speed = len(d);
  const T = speed > 0 ? mul(1 / speed, d) : ([0, 0, 0] as P3);
  const err = len(sub(dq, d));
  const curve: P3[] = [];
  for (let i = 0; i <= 300; i++) curve.push(c.r(c.t0 + ((c.t1 - c.t0) * i) / 300));
  return (
    <Viz label="The tangent vector">
      <Controls>
        <Choice label="curve" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(CURVES) as Key[]).map((k) => ({ value: k, label: CURVES[k].label }))} />
        <Stepper label="t" value={frac} min={0} max={90} step={2} onChange={setFrac} format={() => fmt(t, 3)} />
        <Stepper label="Δt" value={hExp} min={0} max={8} onChange={setHExp} format={() => fmt(h, 4)} />
      </Controls>
      <p className="mono-line">
        [r(t + Δt) − r(t)]/Δt = ⟨{dq.map((x) => fmt(x, 3)).join(", ")}⟩ · <span className="hot">r′(t) = ⟨{d.map((x) => fmt(x, 3)).join(", ")}⟩</span> · gap {fmt(err, 4)}
      </p>
      <p className="mono-line">
        speed ‖r′(t)‖ = {fmt(speed, 4)} · unit tangent T(t) = r′/‖r′‖ = ⟨{T.map((x) => fmt(x, 3)).join(", ")}⟩
      </p>
      <SpaceView R={c.R} label={`The curve r(t) = ${c.formula} at t = ${fmt(t, 3)}, with a secant vector and the tangent vector.`}>
        {(p) => {
          const a = p.at(P);
          const b = p.at(Q);
          return (
            <>
              <path d={p.path(curve)} fill="none" stroke="var(--link)" strokeWidth={1.6} opacity={0.6} />
              <path d={p.path([P, Q])} stroke="currentColor" strokeWidth={1.2} strokeDasharray="3 3" opacity={0.6} />
              <Arrow3 p={p} a={P} b={add(P, d)} color="var(--error)" width={2.8} />
              <Arrow3 p={p} a={P} b={add(P, dq)} color="var(--success)" width={2} />
              <circle cx={a.x} cy={a.y} r={4.5} fill="currentColor" />
              <circle cx={b.x} cy={b.y} r={3.5} fill="var(--success)" />
            </>
          );
        }}
      </SpaceView>
      <Readout>{`Dark dot: r(t). Green dot: r(t + Δt), joined to it by the dashed chord. Green arrow: the chord divided by Δt, the average velocity over the time Δt. Red arrow: r′(t). Halve Δt again and again: the green arrow swings round onto the red one, and the gap shrinks roughly in proportion to Δt. The limit is tangent to the curve because the chord's direction approaches the curve's direction at r(t).`}</Readout>
    </Viz>
  );
}
