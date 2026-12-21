"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type S = [number, number, number, number];

/** Hirsch, Smale and Devaney section 13.6: two masses m₁ and m₂ attract by Newton's law. The separation X = X₂ − X₁ satisfies X″ = −g(m₁ + m₂)X/|X|³, a Newtonian central force problem, here with g(m₁ + m₂) = 1, X(0) = (1, 0) and X′(0) = (0, v). In the centre of mass frame Y₁ = −(m₂/M)X and Y₂ = (m₁/M)X, so both bodies trace similar ellipses with a common focus at the centre of mass, in the ratio m₂ : m₁, always on opposite sides of it. */
export function TwoBody({ view = "centre" }: Record<string, string>) {
  const [frame, setFrame] = useState(view === "relative" ? "relative" : "centre");
  const [q, setQ] = useState(3);
  const [w, setW] = useState(8);
  const v = w / 10;
  const m1 = q;
  const m2 = 1;
  const M = m1 + m2;
  const field = ([x, y, p, r]: S): S => {
    const d = Math.pow(Math.hypot(x, y), 3);
    return [p, r, -x / d, -y / d];
  };
  const a = 1 / (2 - v * v);
  const T = 2 * Math.PI * Math.pow(a, 1.5);
  const N = 2400;
  const dt = T / N;
  let st: S = [1, 0, 0, v];
  const rel: [number, number][] = [[1, 0]];
  for (let i = 0; i < N; i++) {
    const k1 = field(st);
    const k2 = field(st.map((s, j) => s + (dt / 2) * k1[j]) as S);
    const k3 = field(st.map((s, j) => s + (dt / 2) * k2[j]) as S);
    const k4 = field(st.map((s, j) => s + dt * k3[j]) as S);
    st = st.map((s, j) => s + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) as S;
    rel.push([st[0], st[1]]);
  }
  const ecc = Math.abs(v * v - 1);
  const one = rel.map(([x, y]) => [(-m2 / M) * x, (-m2 / M) * y] as [number, number]);
  const two = rel.map(([x, y]) => [(m1 / M) * x, (m1 / M) * y] as [number, number]);
  const marks = Array.from({ length: 8 }, (_, i) => (i * N) / 8);
  const line = (list: [number, number][], s: { x: (v: number) => number; y: (v: number) => number }) =>
    list.map(([x, y]) => `${s.x(x).toFixed(1)},${s.y(y).toFixed(1)}`).join(" ");
  return (
    <Viz label="The two-body problem">
      <Controls>
        <Choice
          label="view"
          options={[
            { value: "centre", label: "centre of mass frame" },
            { value: "relative", label: "seen from body 1" },
          ]}
          value={frame}
          onChange={setFrame}
        />
        <Stepper label="mass ratio m₁ : m₂" value={q} min={1} max={9} onChange={setQ} format={(x) => `${x} : 1`} />
        <Stepper label="relative launch speed v" value={w} min={6} max={12} onChange={setW} format={(x) => fmt(x / 10, 1)} />
      </Controls>
      <Plot xmin={-3.4} xmax={1.6} ymin={-2.5} ymax={2.5} width={440} height={440} label={`Two bodies of mass ratio ${q} to 1 attracting each other, ${frame === "centre" ? "in the frame of their centre of mass" : "as seen from the first body"}.`}>
        {(s) =>
          frame === "centre" ? (
            <>
              <polyline points={line(one, s)} fill="none" stroke="var(--error)" strokeWidth={1.3} />
              <polyline points={line(two, s)} fill="none" stroke="var(--link)" strokeWidth={1.3} />
              {marks.map((i) => (
                <g key={i}>
                  <line x1={s.x(one[i][0])} y1={s.y(one[i][1])} x2={s.x(two[i][0])} y2={s.y(two[i][1])} stroke="currentColor" strokeOpacity={0.25} />
                  <circle cx={s.x(one[i][0])} cy={s.y(one[i][1])} r={2 + Math.sqrt(m1)} fill="var(--error)" />
                  <circle cx={s.x(two[i][0])} cy={s.y(two[i][1])} r={3} fill="var(--link)" />
                </g>
              ))}
              <circle cx={s.x(0)} cy={s.y(0)} r={2.5} fill="currentColor" />
            </>
          ) : (
            <>
              <polyline points={line(rel, s)} fill="none" stroke="var(--link)" strokeWidth={1.3} />
              {marks.map((i) => (
                <circle key={i} cx={s.x(rel[i][0])} cy={s.y(rel[i][1])} r={3} fill="var(--link)" />
              ))}
              <circle cx={s.x(0)} cy={s.y(0)} r={2 + Math.sqrt(m1)} fill="var(--error)" />
            </>
          )
        }
      </Plot>
      <Readout>
        {frame === "centre"
          ? `Body 1 (red, mass ${q}) and body 2 (blue, mass 1) at eight equally spaced times. The centre of mass stays fixed at the origin and always lies on the segment joining them, dividing it in the ratio 1 : ${q}. Each body traces an ellipse of eccentricity ${fmt(ecc, 2)} with a focus at the centre of mass; body 1’s ellipse is ${q} times smaller.`
          : `From body 1 the separation X = X₂ − X₁ obeys X″ = −g(m₁ + m₂)X/|X|³, so body 2 traces a Kepler ellipse of eccentricity ${fmt(ecc, 2)} and semi-major axis ${fmt(a, 3)} with body 1 at a focus. The dots are equally spaced in time and crowd together near aphelion, as Kepler’s second law says.`}{" "}
        The period is 2πa^(3/2)/√(g(m₁ + m₂)) = {fmt(T, 3)}.
      </Readout>
    </Viz>
  );
}
