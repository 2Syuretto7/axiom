"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { rk2, type Pt } from "./ode";

type Mode = "homog" | "quasi" | "soft";

/** Short line segments of the direction field dy/dx = F(x, y) on a grid. */
function slopes(F: (x: number, y: number) => number, x0: number, x1: number, y0: number, y1: number, s: { x: (v: number) => number; y: (v: number) => number }) {
  const out: string[] = [];
  const nx = 16;
  const ny = 12;
  for (let i = 0; i <= nx; i++) {
    for (let j = 0; j <= ny; j++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / (nx + 1);
      const y = y0 + ((y1 - y0) * (j + 0.5)) / (ny + 1);
      const m = F(x, y);
      if (!Number.isFinite(m)) continue;
      // A segment of fixed length on the screen, so steep slopes do not dominate.
      const dx = 1 / Math.sqrt(1 + m * m);
      const px = s.x(x + dx) - s.x(x);
      const py = s.y(y + m * dx) - s.y(y);
      const k = 7 / Math.hypot(px, py);
      out.push(`M${(s.x(x) - k * px).toFixed(1)} ${(s.y(y) - k * py).toFixed(1)}L${(s.x(x) + k * px).toFixed(1)} ${(s.y(y) + k * py).toFixed(1)}`);
    }
  }
  return out.join(" ");
}

function poly(list: Pt[], s: { x: (v: number) => number; y: (v: number) => number }) {
  return list.map((p, i) => `${i ? "L" : "M"}${s.x(p[0]).toFixed(2)} ${s.y(p[1]).toFixed(2)}`).join(" ");
}

/** Arnold section 6: a one-parameter group of (quasi-homogeneous) dilations carries integral curves to integral curves, and similarity predicts how a period scales with amplitude. */
export function DilationSymmetry({ eq = "homog" }: Record<string, string>) {
  const mode = (["homog", "quasi", "soft"].includes(eq) ? eq : "homog") as Mode;
  const [c4, setC] = useState(mode === "soft" ? 4 : 2);
  const [s4, setS] = useState(2);
  const c = c4 / 4;
  const sv = s4 / 4;
  const k = Math.exp(sv);

  if (mode === "soft") {
    const A = c;
    const h = 0.01;
    const path = rk2(([x, y]) => [y, -x * x * x], [A, 0], h, 2400);
    let quarter = NaN;
    for (let i = 1; i < path.length; i++) {
      if (path[i - 1][0] > 0 && path[i][0] <= 0) {
        const f = path[i - 1][0] / (path[i - 1][0] - path[i][0]);
        quarter = (i - 1 + f) * h;
        break;
      }
    }
    const T = 4 * quarter;
    const series = path.map((p, i) => [i * h, p[0]] as Pt);
    return (
      <Viz label="The soft pendulum: period against amplitude">
        <Controls>
          <Stepper label="amplitude" value={c4} min={2} max={10} onChange={setC} format={(v) => fmt(v / 4, 2)} />
        </Controls>
        <Plot xmin={0} xmax={24} ymin={-2.6} ymax={2.6} width={480} height={260} label={`x(t) for ẍ = −x³ started at rest at x = ${fmt(A, 2)}.`}>
          {(s) => (
            <>
              <path d={poly(series, s)} fill="none" stroke="var(--success)" strokeWidth={2} />
              {Number.isFinite(T) ? <line x1={s.x(T)} x2={s.x(T)} y1={s.y(-2.6)} y2={s.y(2.6)} stroke="var(--link)" strokeDasharray="4 4" /> : null}
            </>
          )}
        </Plot>
        <Readout>
          Amplitude {fmt(A, 2)}: one full swing takes T = {fmt(T, 3)} (dashed line), so amplitude × period = {fmt(A * T, 3)}. Change the amplitude and the product stays at about 7.416: the period is inversely proportional to the amplitude, as the dilation (x, t) ↦ (λx, t/λ) predicts.
        </Readout>
      </Viz>
    );
  }

  if (mode === "quasi") {
    // dy/dx = −x/y³ with weights deg x = 2, deg y = 1; integral curves x²/2 + y⁴/4 = E.
    const F = (x: number, y: number) => -x / (y * y * y);
    const E = (c * c * c * c) / 4;
    const oval: Pt[] = [];
    const n = 120;
    for (let i = 0; i <= n; i++) {
      const y = -c + (2 * c * i) / n;
      oval.push([Math.sqrt(Math.max(0, 2 * (E - (y * y * y * y) / 4))), y]);
    }
    for (let i = n; i >= 0; i--) oval.push([-oval[i][0], oval[i][1]]);
    const image = oval.map(([x, y]) => [k * k * x, k * y] as Pt);
    return (
      <Viz label="A quasi-homogeneous symmetry">
        <Controls>
          <Stepper label="c" value={c4} min={1} max={6} onChange={setC} format={(v) => fmt(v / 4, 2)} />
          <Stepper label="s" value={s4} min={-4} max={4} onChange={setS} format={(v) => fmt(v / 4, 2)} />
        </Controls>
        <Plot xmin={-4} xmax={4} ymin={-2.5} ymax={2.5} width={480} height={300} label="Direction field of dy/dx = −x/y³, an integral curve and its image under the dilation (e^(2s)x, e^s y).">
          {(s) => (
            <>
              <path d={slopes(F, -4, 4, -2.5, 2.5, s)} stroke="currentColor" opacity={0.35} strokeWidth={1} />
              <path d={poly(oval, s)} fill="none" stroke="var(--success)" strokeWidth={2.2} />
              <path d={poly(image, s)} fill="none" stroke="var(--link)" strokeWidth={2.2} strokeDasharray="6 4" />
            </>
          )}
        </Plot>
        <Readout>
          The solid curve is x²/2 + y⁴/4 = {fmt(E, 4)}, through (0, {fmt(c, 2)}). The dilation x ↦ e^(2s)x, y ↦ e^s y with s = {fmt(sv, 2)} carries it to the dashed curve, x²/2 + y⁴/4 = {fmt(E * k ** 4, 4)}, which is again an integral curve: everywhere along it the segments of the field are tangent to it.
        </Readout>
      </Viz>
    );
  }

  // dy/dx = y/x + y²/x² on x > 0; the integral curve through (1, c) is y = −x/(ln x + C) with C = −1/c.
  const F = (x: number, y: number) => y / x + (y * y) / (x * x);
  const branch = (C: number, start: number) => (x: number) => {
    if (x <= 0) return NaN;
    if (!Number.isFinite(C)) return 0;
    const wall = Math.exp(-C);
    if (start < wall ? x >= wall : x <= wall) return NaN;
    return -x / (Math.log(x) + C);
  };
  const C = c === 0 ? Infinity : -1 / c;
  const K = branch(C, 1);
  const Cs = C - sv;
  const image = branch(Cs, k);
  return (
    <Viz label="A homogeneous equation and its dilations">
      <Controls>
        <Stepper label="c" value={c4} min={-6} max={6} onChange={setC} format={(v) => fmt(v / 4, 2)} />
        <Stepper label="s" value={s4} min={-4} max={4} onChange={setS} format={(v) => fmt(v / 4, 2)} />
      </Controls>
      <Plot xmin={0} xmax={6} ymin={-3} ymax={3} width={480} height={300} label="Direction field of dy/dx = y/x + y²/x², the integral curve through (1, c) and its image under the dilation by e^s.">
        {(s) => (
          <>
            <path d={slopes(F, 0, 6, -3, 3, s)} stroke="currentColor" opacity={0.35} strokeWidth={1} />
            <path d={curve(K, 0.001, 6, s, 900, 20)} fill="none" stroke="var(--success)" strokeWidth={2.2} />
            <path d={curve(image, 0.001, 6, s, 900, 20)} fill="none" stroke="var(--link)" strokeWidth={2.2} strokeDasharray="6 4" />
            <circle cx={s.x(1)} cy={s.y(c)} r={4} fill="var(--success)" />
            <circle cx={s.x(k)} cy={s.y(k * c)} r={4} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {c === 0
          ? `Through (1, 0) the integral curve is the axis y = 0, and every dilation carries it to itself.`
          : `The solid curve is y = −x/(ln x ${C < 0 ? "−" : "+"} ${fmt(Math.abs(C), 3)}), through (1, ${fmt(c, 2)}). Multiplying both coordinates by e^s = ${fmt(k, 3)} gives the dashed curve y = −x/(ln x ${Cs < 0 ? "−" : "+"} ${fmt(Math.abs(Cs), 3)}), through (${fmt(k, 3)}, ${fmt(k * c, 3)}): the constant has dropped by s, and the image is again an integral curve.`}
      </Readout>
    </Viz>
  );
}
