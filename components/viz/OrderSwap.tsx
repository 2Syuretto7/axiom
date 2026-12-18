"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Order = "dydx" | "dxdy";

/** The triangle-like region between y = x² and y = 2 − x, sliced vertically (one piece) or horizontally (two pieces). */
export function OrderSwap() {
  const [order, setOrder] = useState<Order>("dydx");
  const [k, setK] = useState(12);
  const lowY = (x: number) => x * x;
  const highY = (x: number) => 2 - x;
  // Horizontal slices: for 0 ≤ y ≤ 1, −√y ≤ x ≤ √y; for 1 ≤ y ≤ 4, −√y ≤ x ≤ 2 − y.
  const xl = (y: number) => -Math.sqrt(y);
  const xr = (y: number) => (y <= 1 ? Math.sqrt(y) : 2 - y);
  const strips: { x0: number; y0: number; x1: number; y1: number }[] = [];
  if (order === "dydx") {
    for (let i = 0; i < k; i++) {
      const x = -2 + (3 * (i + 0.5)) / k;
      strips.push({ x0: x, y0: lowY(x), x1: x, y1: highY(x) });
    }
  } else {
    for (let i = 0; i < k; i++) {
      const y = (4 * (i + 0.5)) / k;
      strips.push({ x0: xl(y), y0: y, x1: xr(y), y1: y });
    }
  }
  return (
    <Viz label="Changing the order of integration">
      <Controls>
        <Choice<Order> label="Order" value={order} onChange={setOrder} options={[{ value: "dydx", label: "dy first, then dx" }, { value: "dxdy", label: "dx first, then dy" }]} />
        <Stepper label="number of slices" value={k} min={4} max={40} onChange={setK} />
      </Controls>
      <Plot xmin={-2.4} xmax={1.6} ymin={-0.3} ymax={4.3} width={340} height={360} label={`The region between y = x² and y = 2 − x, cut into ${k} ${order === "dydx" ? "vertical" : "horizontal"} slices.`}>
        {(s) => (
          <>
            <path d={curve(lowY, -2, 1, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <path d={curve(highY, -2, 1, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            {order === "dxdy" && <line x1={s.x(-1)} y1={s.y(1)} x2={s.x(1)} y2={s.y(1)} stroke="var(--error)" strokeDasharray="5 4" />}
            {strips.map((t, i) => (
              <line key={i} x1={s.x(t.x0).toFixed(1)} y1={s.y(t.y0).toFixed(1)} x2={s.x(t.x1).toFixed(1)} y2={s.y(t.y1).toFixed(1)} stroke="var(--success)" strokeWidth={Math.max(1, 160 / k)} opacity={0.45} />
            ))}
          </>
        )}
      </Plot>
      <p className="mono-line">
        {order === "dydx" ? "∫ from −2 to 1 of ∫ from x² to 2 − x of f dy dx" : "∫₀¹ ∫ from −√y to √y of f dx dy + ∫₁⁴ ∫ from −√y to 2 − y of f dx dy"} · area = {fmt(4.5, 3)}
      </p>
      <Readout>
        {order === "dydx"
          ? "Every vertical line meets the region in one segment, from the parabola up to the line, so one iterated integral suffices."
          : "A horizontal line below y = 1 runs from the left branch of the parabola to the right branch; above y = 1 its right end is on the line instead. The right-hand boundary changes formula at y = 1, so this order needs two integrals. Both orders give the same double integral, area 9/2 for f = 1."}
      </Readout>
    </Viz>
  );
}
