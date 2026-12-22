"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Dummit and Foote 13.3, exercise 2: Archimedes' trisection. A ruler through B carries two marks one radius apart; slide it until one mark is on the circle and the other on the line. */
export function MarkedRuler() {
  const [theta, setTheta] = useState(60);
  const [slide, setSlide] = useState(10);
  const R = 90;
  const O = [330, 200];
  const t = (theta * Math.PI) / 180;
  const B = [R * Math.cos(t), R * Math.sin(t)];
  // The ruler passes through B at angle s to the line. Its second crossing C with the circle, then the mark D one radius beyond.
  const s = (slide * Math.PI) / 180;
  const u = [Math.cos(s), Math.sin(s)];
  const back = 2 * (B[0] * u[0] + B[1] * u[1]);
  const C = [B[0] - back * u[0], B[1] - back * u[1]];
  const D = [C[0] - R * u[0], C[1] - R * u[1]];
  const ok = Math.abs(slide - theta / 3) < 0.01;
  const P = (p: number[]) => [O[0] + p[0], O[1] - p[1]];
  const far = [D[0] - 14 * u[0], D[1] - 14 * u[1]];
  const line = (p: number[], q: number[], c: string, w = 2, o = 1) => <line x1={P(p)[0]} y1={P(p)[1]} x2={P(q)[0]} y2={P(q)[1]} stroke={c} strokeWidth={w} opacity={o} />;
  const dot = (p: number[], name: string, c = "currentColor", dy = -10) => (
    <g>
      <circle cx={P(p)[0]} cy={P(p)[1]} r={5} fill={c} />
      <text x={P(p)[0]} y={P(p)[1] + dy} fontSize={13} textAnchor="middle" fill={c}>
        {name}
      </text>
    </g>
  );
  return (
    <Viz label="Archimedes trisects an angle">
      <Controls>
        <Stepper label="angle" value={theta} min={30} max={90} step={15} onChange={setTheta} format={(n) => `${n}°`} />
        <Stepper label="ruler" value={slide} min={5} max={45} step={5} onChange={setSlide} format={(n) => `${n}°`} />
      </Controls>
      <svg viewBox="0 0 520 300" role="img" aria-label="a circle, an angle at its centre and a marked ruler" style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto" }}>
        <line x1={10} x2={510} y1={O[1]} y2={O[1]} stroke="currentColor" opacity={0.6} />
        <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke="currentColor" opacity={0.5} />
        {line([0, 0], B, "currentColor", 2)}
        {line([0, 0], C, "currentColor", 1.5, 0.5)}
        {line(far, B, "currentColor", 1.5, 0.7)}
        {line(D, C, "var(--link)", 4)}
        {dot([0, 0], "O", "currentColor", 20)}
        {dot(B, "B")}
        {dot(C, "C", "var(--link)")}
        {dot(D, "D", ok ? "var(--success)" : "var(--error)", D[1] < -2 ? 20 : -10)}
      </svg>
      <Readout>
        {ok
          ? `D is on the line. The triangles DCO and COB have two sides equal to the radius, so the angle at D is a third of the angle at O: ${fmt(theta)}° ÷ 3 = ${fmt(theta / 3)}°.`
          : `The blue piece CD is always one radius long, C is always on the circle and the ruler always passes through B. The mark D is ${D[1] > 0 ? "above" : "below"} the line. Turn the ruler until D lands on it.`}
      </Readout>
    </Viz>
  );
}
