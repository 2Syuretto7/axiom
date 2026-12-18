"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const AS = [0.5, 1.5, 2, 2.5, 3, 4];
const BS = [1, 1.5, 2, 2.5, 3];

/** Area under y = 1/t: the region over [1, a] and the region over [b, ab] have the same area, so ln(ab) = ln a + ln b. */
export function LogArea() {
  const [ai, setAi] = useState(2);
  const [bi, setBi] = useState(2);
  const a = AS[ai];
  const b = BS[bi];
  const f = (t: number) => 1 / t;
  const region = (p: number, q: number, s: { x: (v: number) => number; y: (v: number) => number }) => {
    const lo = Math.min(p, q);
    const hi = Math.max(p, q);
    const K = 120;
    let d = `M${s.x(lo)},${s.y(0)}`;
    for (let k = 0; k <= K; k++) {
      const t = lo + ((hi - lo) * k) / K;
      d += ` L${s.x(t)},${s.y(f(t))}`;
    }
    return d + ` L${s.x(hi)},${s.y(0)} Z`;
  };
  return (
    <Viz label="logarithms as areas under 1/t">
      <Controls>
        <Stepper label="a" value={ai} min={0} max={AS.length - 1} onChange={setAi} format={(i) => String(AS[i])} />
        <Stepper label="b" value={bi} min={0} max={BS.length - 1} onChange={setBi} format={(i) => String(BS[i])} />
      </Controls>
      <p className="mono-line">
        ∫₁ᵃ dt/t = {fmt(Math.log(a), 5)} · ∫ᵇ^(ab) dt/t = {fmt(Math.log(a * b) - Math.log(b), 5)} · <span className="hot">ln a + ln b = {fmt(Math.log(a) + Math.log(b), 5)} = ln(ab) = ln {fmt(a * b, 3)}</span>
      </p>
      <Plot xmin={0} xmax={13} ymin={-0.2} ymax={2.2} width={500} height={260} label={`The curve y = 1/t, with the region from 1 to ${a} and the region from ${b} to ${fmt(a * b, 3)} shaded.`}>
        {(s) => (
          <>
            <path d={region(1, b, s)} fill="currentColor" opacity={0.12} />
            <path d={region(1, a, s)} fill="var(--link)" opacity={0.35} />
            <path d={region(b, a * b, s)} fill="var(--error)" opacity={0.35} />
            <path d={curve(f, 0.4, 13, s, 400)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            <line x1={s.x(1)} x2={s.x(1)} y1={s.y(0)} y2={s.y(1)} stroke="currentColor" strokeDasharray="3 3" />
          </>
        )}
      </Plot>
      <Readout>
        {`Blue: the area from 1 to a. Red: the area from b to ab. Stretch the blue region sideways by a factor of b and squash it vertically by the same factor (the curve y = 1/t is carried to itself), and it becomes the red one, so the areas are equal. The grey region, from 1 to b, is ln b; grey and red together reach ab. `}
        {a < 1 ? "With a < 1 the interval [1, a] runs backwards, so its integral is negative: ln a < 0." : ""}
      </Readout>
    </Viz>
  );
}
