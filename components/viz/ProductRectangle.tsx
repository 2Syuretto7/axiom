"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** f(x)·g(x) as a rectangle: when x moves by h, the area grows by f·Δg + g·Δf + Δf·Δg. */
export function ProductRectangle() {
  const [x10, setX] = useState(10);
  const [hi, setHi] = useState(3);
  const x = x10 / 10;
  const h = [0.5, 0.3, 0.2, 0.1, 0.05, 0.01][hi] ?? 0.1;
  const f = (t: number) => 1 + t; // width
  const g = (t: number) => 0.5 + t * t / 2; // height
  const df = f(x + h) - f(x);
  const dg = g(x + h) - g(x);
  const S = 90;
  const W = 420;
  const Hh = 300;
  const fx = f(x) * S;
  const gx = g(x) * S;
  const dfx = df * S;
  const dgx = dg * S;
  const ox = 20;
  const oy = Hh - 20;
  return (
    <Viz label="the product rule as an area">
      <Controls>
        <Stepper label="x" value={x10} min={0} max={15} onChange={setX} format={(v) => fmt(v / 10)} />
        <Stepper label="h" value={hi} min={0} max={5} onChange={setHi} format={(i) => String([0.5, 0.3, 0.2, 0.1, 0.05, 0.01][i])} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${Hh}`} role="img" aria-label={`Rectangle of width f(x) = ${fmt(f(x))} and height g(x) = ${fmt(g(x))}, enlarged by Δf = ${fmt(df)} and Δg = ${fmt(dg)}.`} style={{ width: "100%", maxWidth: W }}>
        <rect x={ox} y={oy - gx} width={fx} height={gx} fill="currentColor" opacity={0.12} stroke="currentColor" />
        <rect x={ox + fx} y={oy - gx} width={dfx} height={gx} fill="var(--link)" opacity={0.35} />
        <rect x={ox} y={oy - gx - dgx} width={fx} height={dgx} fill="var(--success)" opacity={0.35} />
        <rect x={ox + fx} y={oy - gx - dgx} width={dfx} height={dgx} fill="var(--error)" opacity={0.5} />
        <text x={ox + fx / 2} y={oy - gx / 2} fontSize={12} textAnchor="middle" fill="currentColor">f(x)·g(x)</text>
        <text x={ox + fx + dfx / 2} y={oy - gx / 2} fontSize={11} textAnchor="middle" fill="currentColor">g·Δf</text>
        <text x={ox + fx / 2} y={oy - gx - dgx / 2 + 4} fontSize={11} textAnchor="middle" fill="currentColor">f·Δg</text>
      </svg>
      <p className="mono-line">
        f(x) = 1 + x, g(x) = 1/2 + x²/2 · g·Δf/h = {fmt((g(x) * df) / h, 4)} · f·Δg/h = {fmt((f(x) * dg) / h, 4)} · Δf·Δg/h = <span className="hot">{fmt((df * dg) / h, 5)}</span>
      </p>
      <Readout>
        {`The new area divided by h is g·Δf/h + f·Δg/h + Δf·Δg/h. As h shrinks, the first two tend to g(x)f′(x) and f(x)g′(x), while the corner piece, Δf·Δg/h, goes to 0 because Δf → 0 while Δg/h stays bounded. Here (fg)′(${fmt(x)}) = ${fmt(g(x) * 1 + f(x) * x, 4)}.`}
      </Readout>
    </Viz>
  );
}
