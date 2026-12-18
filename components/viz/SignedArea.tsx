"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "para" | "line" | "sin" | "cubic";
const FN: Record<Key, { name: string; f: (x: number) => number; lo: number; hi: number; ymin: number; ymax: number; a: number; b: number; unit: string }> = {
  para: { name: "2 − 2x²", f: (x) => 2 - 2 * x * x, lo: -2, hi: 2, ymin: -6.5, ymax: 2.5, a: 8, b: 16, unit: "" },
  line: { name: "x − 2", f: (x) => x - 2, lo: 0, hi: 6, ymin: -2.5, ymax: 4.5, a: 0, b: 16, unit: "" },
  sin: { name: "sin x", f: Math.sin, lo: 0, hi: 2 * Math.PI, ymin: -1.4, ymax: 1.4, a: 0, b: 16, unit: "π" },
  cubic: { name: "x³ − 3x", f: (x) => x ** 3 - 3 * x, lo: -2, hi: 2, ymin: -2.6, ymax: 2.6, a: 0, b: 16, unit: "" },
};
const N = 16;

/** Net signed area and total area between a graph and the x-axis, with the average value drawn as a level line. */
export function SignedArea() {
  const [key, setKey] = useState<Key>("para");
  const [ai, setAi] = useState(FN.para.a);
  const [bi, setBi] = useState(FN.para.b);
  const F = FN[key];
  const at = (i: number) => F.lo + ((F.hi - F.lo) * i) / N;
  const a = at(ai);
  const b = at(bi);
  const M = 4000;
  const dx = (b - a) / M;
  let up = 0;
  let down = 0;
  for (let k = 0; k < M; k++) {
    const v = F.f(a + (k + 0.5) * dx) * dx;
    if (v >= 0) up += v;
    else down -= v;
  }
  const net = up - down;
  const avg = b > a ? net / (b - a) : 0;
  const label = (x: number) => (F.unit === "π" ? `${fmt(x / Math.PI, 3)}π` : fmt(x, 3));
  const fill = (sign: 1 | -1) => (s: { x: (v: number) => number; y: (v: number) => number }) => {
    const K = 200;
    let d = `M${s.x(a)},${s.y(0)}`;
    for (let k = 0; k <= K; k++) {
      const x = a + ((b - a) * k) / K;
      const v = F.f(x);
      d += ` L${s.x(x)},${s.y(sign === 1 ? Math.max(v, 0) : Math.min(v, 0))}`;
    }
    return d + ` L${s.x(b)},${s.y(0)} Z`;
  };
  return (
    <Viz label="net signed area and total area">
      <Controls>
        <Choice
          label="Function"
          value={key}
          onChange={(k) => {
            setKey(k);
            setAi(FN[k].a);
            setBi(FN[k].b);
          }}
          options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `f(x) = ${FN[k].name}` }))}
        />
      </Controls>
      <Controls>
        <Stepper label="a" value={ai} min={0} max={bi - 1} onChange={setAi} format={(i) => label(at(i))} />
        <Stepper label="b" value={bi} min={ai + 1} max={N} onChange={setBi} format={(i) => label(at(i))} />
      </Controls>
      <p className="mono-line">
        A₁ (above) = {fmt(up, 4)} · A₂ (below) = {fmt(down, 4)} · <span className="hot">integral = A₁ − A₂ = {fmt(net, 4)}</span> · total = {fmt(up + down, 4)}
      </p>
      <Plot xmin={F.lo} xmax={F.hi} ymin={F.ymin} ymax={F.ymax} width={480} height={300} label={`Graph of ${F.name} from ${label(a)} to ${label(b)}: area above ${fmt(up, 3)}, area below ${fmt(down, 3)}, average value ${fmt(avg, 3)}.`}>
        {(s) => (
          <>
            <path d={fill(1)(s)} fill="var(--link)" opacity={0.3} />
            <path d={fill(-1)(s)} fill="var(--error)" opacity={0.3} />
            <line x1={s.x(a)} x2={s.x(b)} y1={s.y(avg)} y2={s.y(avg)} stroke="var(--success)" strokeWidth={2} strokeDasharray="6 4" />
            <path d={curve(F.f, F.lo, F.hi, s, 400)} fill="none" stroke="currentColor" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <Readout>
        {`The green dashed line is the average value, ${fmt(avg, 4)}: a rectangle of that height on [${label(a)}, ${label(b)}] has the same signed area as the region. `}
        {Math.abs(net) < 1e-6 ? "Here the areas above and below the axis cancel exactly, so the integral is 0 although the total area is not." : down > 0 && up > 0 ? "Area below the axis counts as negative in the integral, but positive in the total area." : ""}
      </Readout>
    </Viz>
  );
}
