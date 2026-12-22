"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** The bijection of [0, 1) onto the circle, with a small neighbourhood of a point. */
export function WrapInterval() {
  const [t, setT] = useState(0);
  const [w, setW] = useState(0.1);
  const lo = Math.max(0, t - w);
  const hi = Math.min(1, t + w);
  const X = (u: number) => 30 + u * 480;
  const C = (u: number) => [270 + 74 * Math.cos(2 * Math.PI * u), 160 - 74 * Math.sin(2 * Math.PI * u)];
  const arc = (a: number, b: number) => Array.from({ length: 41 }, (_, i) => C(a + ((b - a) * i) / 40).join(",")).join(" ");
  return (
    <Viz label="an interval bent into a circle">
      <Controls>
        <Stepper label="t" value={t} min={0} max={0.95} step={0.05} onChange={setT} format={(n) => fmt(n, 2)} />
        <Stepper label="width" value={w} min={0.05} max={0.25} step={0.05} onChange={setW} format={(n) => fmt(n, 2)} />
      </Controls>
      <svg viewBox="0 0 540 250" role="img" aria-label="The half-open interval and its image, the circle" style={{ width: "100%", maxWidth: 560 }}>
        <line x1={X(0)} x2={X(1)} y1={30} y2={30} stroke="currentColor" strokeWidth={2} />
        <circle cx={X(1)} cy={30} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={1.5} />
        <line x1={X(lo)} x2={X(hi)} y1={30} y2={30} stroke="var(--link)" strokeWidth={7} />
        <circle cx={X(t)} cy={30} r={6} fill="var(--error)" />
        <circle cx={270} cy={160} r={74} fill="none" stroke="currentColor" strokeWidth={2} />
        <polyline points={arc(lo, hi)} fill="none" stroke="var(--link)" strokeWidth={7} />
        {t === 0 ? <polyline points={arc(1 - w, 0.999)} fill="none" stroke="var(--error)" strokeWidth={3} strokeDasharray="3 4" /> : null}
        <circle cx={C(t)[0]} cy={C(t)[1]} r={6} fill="var(--error)" />
      </svg>
      <Readout>{t === 0 ? "The blue set is open in [0, 1), but its image is not open in the circle: the points on the dotted red arc lie as close to the image of 0 as you like, and they are not in the image. In the interval they are at the far end. The inverse map tears the circle here." : "The blue set is open, and its image is an open arc. At this point the inverse map is continuous. Move t to 0."}</Readout>
    </Viz>
  );
}
