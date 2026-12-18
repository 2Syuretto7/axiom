"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "lin" | "cos" | "quad" | "recip2";
const FN: Record<
  Key,
  { f: string; F: string; df: (x: number) => number; prim: (x: number) => number; x0: number; win: [number, number, number, number]; split?: number }
> = {
  lin: { f: "2x", F: "x²", df: (x) => 2 * x, prim: (x) => x * x, x0: 1, win: [-3, 3, -4, 6] },
  cos: { f: "cos x", F: "sin x", df: Math.cos, prim: Math.sin, x0: 0, win: [-4, 4, -4, 4] },
  quad: { f: "x² − 1", F: "x³/3 − x", df: (x) => x * x - 1, prim: (x) => x ** 3 / 3 - x, x0: 0, win: [-3, 3, -4, 4] },
  recip2: { f: "1/x²", F: "−1/x", df: (x) => 1 / (x * x), prim: (x) => -1 / x, x0: 1, win: [-4, 4, -4, 4], split: 0 },
};

/** The slope field of dy/dx = f(x), the family F + C, and the one member through a chosen initial point. */
export function AntiderivativeFamily() {
  const [key, setKey] = useState<Key>("lin");
  const [y0i, setY0i] = useState(4);
  const F = FN[key];
  const y0 = (y0i - 4) * 0.5 + F.prim(F.x0);
  const C = y0 - F.prim(F.x0);
  const [a, b, c, d] = F.win;
  const seg: { x: number; y: number; m: number }[] = [];
  for (let x = Math.ceil(a); x <= b; x += 0.5) {
    if (F.split !== undefined && Math.abs(x - F.split) < 1e-9) continue;
    for (let y = Math.ceil(c); y <= d; y += 0.5) seg.push({ x, y, m: F.df(x) });
  }
  const family = [-3, -2, -1, 0, 1, 2, 3];
  const draw = (g: (x: number) => number, s: Parameters<typeof curve>[3]) =>
    F.split === undefined ? curve(g, a, b, s, 300) : curve(g, a, F.split - 0.02, s, 200) + " " + curve(g, F.split + 0.02, b, s, 200);
  return (
    <Viz label="antiderivatives as a family of curves">
      <Controls>
        <Choice
          label="Derivative"
          value={key}
          onChange={(k) => {
            setKey(k);
            setY0i(4);
          }}
          options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `dy/dx = ${FN[k].f}` }))}
        />
      </Controls>
      <Controls>
        <Stepper label={`y(${F.x0})`} value={y0i} min={0} max={8} onChange={setY0i} format={() => fmt(y0, 3)} />
      </Controls>
      <p className="mono-line">
        y = {F.F} + C · <span className="hot">C = {fmt(C, 3)}</span>
      </p>
      <Plot xmin={a} xmax={b} ymin={c} ymax={d} width={460} height={320} label={`Slope field of dy/dx = ${F.f}, several antiderivatives ${F.F} + C, and the one through (${F.x0}, ${fmt(y0, 3)}).`}>
        {(s) => (
          <>
            {seg.map(({ x, y, m }, i) => {
              const L = 0.18 / Math.sqrt(1 + m * m);
              return <line key={i} x1={s.x(x - L)} y1={s.y(y - m * L)} x2={s.x(x + L)} y2={s.y(y + m * L)} stroke="currentColor" opacity={0.35} />;
            })}
            {family.map((k) => (
              <path key={k} d={draw((x) => F.prim(x) + k, s)} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.35} />
            ))}
            <path d={F.split === undefined ? draw((x) => F.prim(x) + C, s) : curve((x) => F.prim(x) + C, F.split + 0.02, b, s, 200)} fill="none" stroke="var(--link)" strokeWidth={2.6} />
            <circle cx={s.x(F.x0)} cy={s.y(y0)} r={5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {F.split === undefined
          ? `Every curve in the family has the slope dictated by the field at every point; they are vertical shifts of one another. Fixing the value at x = ${F.x0} picks out exactly one: C = ${fmt(C, 3)}.`
          : `The domain of 1/x² has two pieces. The initial point fixes the curve only for x > 0; on x < 0 the constant is free, because the theorem on F + C needs an interval.`}
      </Readout>
    </Viz>
  );
}
