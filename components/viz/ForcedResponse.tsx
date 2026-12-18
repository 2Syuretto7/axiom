"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt, signed } from "./plot";

type Show = "all" | "parts";

/** RK4 for y'' + p y' + q y = cos(w x), returning samples of y on [0, X]. */
function integrate(p: number, q: number, w: number, y0: number, v0: number, X: number, n: number) {
  const f = (x: number, y: number, v: number) => Math.cos(w * x) - p * v - q * y;
  const h = X / n;
  const ys = [y0];
  let y = y0;
  let v = v0;
  for (let i = 0; i < n; i++) {
    const x = i * h;
    const k1y = v;
    const k1v = f(x, y, v);
    const k2y = v + (h / 2) * k1v;
    const k2v = f(x + h / 2, y + (h / 2) * k1y, v + (h / 2) * k1v);
    const k3y = v + (h / 2) * k2v;
    const k3v = f(x + h / 2, y + (h / 2) * k2y, v + (h / 2) * k2v);
    const k4y = v + h * k3v;
    const k4v = f(x + h, y + h * k3y, v + h * k3v);
    y += (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    ys.push(y);
  }
  return ys;
}

/** The particular solution found by undetermined coefficients, or the resonant one x sin(wx)/(2w). */
function particular(p: number, q: number, w: number) {
  const a = q - w * w;
  const b = p * w;
  const D = a * a + b * b;
  if (D < 1e-12) {
    return { yp: (x: number) => (x * Math.sin(w * x)) / (2 * w), text: `x sin(${fmt(w)}x)/${fmt(2 * w)}`, resonant: true, A: 0, B: 0 };
  }
  const A = a / D;
  const B = b / D;
  return { yp: (x: number) => A * Math.cos(w * x) + B * Math.sin(w * x), text: `${fmt(A, 4)} cos ${fmt(w)}x${signed(B)} sin ${fmt(w)}x`, resonant: false, A, B };
}

/** Every solution of y'' + py' + qy = cos(ωx) is the particular solution plus a solution of the complementary equation; with damping the complementary part dies away and only the particular solution is left. */
export function ForcedResponse() {
  const [p, setP] = useState(0.5);
  const [q, setQ] = useState(4);
  const [w, setW] = useState(1);
  const [y0, setY0] = useState(1);
  const [v0, setV0] = useState(0);
  const [show, setShow] = useState<Show>("parts");
  const X = 30;
  const N = 1500;
  const ys = useMemo(() => integrate(p, q, w, y0, v0, X, N), [p, q, w, y0, v0]);
  const P = particular(p, q, w);
  const yAt = (x: number) => ys[Math.min(N, Math.max(0, Math.round((x / X) * N)))];
  const amp = P.resonant ? Infinity : Math.sqrt(P.A * P.A + P.B * P.B);
  const family = show === "all" ? [-2, -1, 0, 1, 2].map((k) => integrate(p, q, w, y0 + k * 0.6, v0 - k * 0.5, X, N)) : [];
  const ymax = Math.max(1.5, Math.min(8, 1.3 * Math.max(...ys.map((v) => Math.abs(v)).slice(0, N + 1))));
  return (
    <Viz label="A forced equation: transient plus steady state">
      <Controls>
        <Stepper label="p (damping)" value={p} min={0} max={4} step={0.25} onChange={setP} format={(v) => fmt(v, 2)} />
        <Stepper label="q" value={q} min={0.25} max={9} step={0.25} onChange={setQ} format={(v) => fmt(v, 2)} />
        <Stepper label="ω (forcing)" value={w} min={0.25} max={4} step={0.25} onChange={setW} format={(v) => fmt(v, 2)} />
        <Stepper label="y(0)" value={y0} min={-2} max={2} step={0.5} onChange={setY0} format={(v) => fmt(v, 1)} />
        <Stepper label="y′(0)" value={v0} min={-3} max={3} step={0.5} onChange={setV0} format={(v) => fmt(v, 1)} />
        <Choice label="show" value={show} onChange={(v) => setShow(v as Show)} options={[{ value: "parts", label: "y, yₚ and y − yₚ" }, { value: "all", label: "several initial values" }]} />
      </Controls>
      <p className="mono-line">
        y″{signed(p)}y′{signed(q)}y = cos {fmt(w)}x; particular solution yₚ = <span className="hot">{P.text}</span>
        {P.resonant ? " (resonance: cos ωx solves the complementary equation)" : `; amplitude ${fmt(amp, 4)}`}
      </p>
      <Plot xmin={0} xmax={X} ymin={-ymax} ymax={ymax} width={560} height={300} label={`Solutions of y'' + ${p}y' + ${q}y = cos ${w}x over 0 ≤ x ≤ ${X}.`}>
        {(s) => (
          <>
            {family.map((F, i) => (
              <path key={i} d={curve((x) => F[Math.round((x / X) * N)], 0, X, s, N, 50)} fill="none" stroke="currentColor" strokeWidth={1.2} opacity={0.35} />
            ))}
            {show === "parts" ? <path d={curve((x) => yAt(x) - P.yp(x), 0, X, s, N, 50)} fill="none" stroke="currentColor" strokeWidth={1.3} opacity={0.45} strokeDasharray="4 4" /> : null}
            <path d={curve(P.yp, 0, X, s, N, 50)} fill="none" stroke="var(--success)" strokeWidth={2.4} />
            <path d={curve(yAt, 0, X, s, N, 50)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
          </>
        )}
      </Plot>
      <Readout>{`Blue is the solution with the chosen starting values, computed numerically; green is the particular solution yₚ found by undetermined coefficients. ${show === "parts" ? "The dashed grey curve is their difference y − yₚ, which solves the complementary equation y″ + py′ + qy = 0." : "The grey curves start from other initial values."} ${p > 0 ? "Because p > 0, every solution of the complementary equation decays, so all solutions forget how they started and settle onto the same green curve: the transient dies and the steady state remains." : "With p = 0 nothing decays, and the complementary part oscillates for ever beside the forced motion."} Set p = 0 and move ω towards √q: the amplitude of yₚ blows up, and at ω = √q exactly the green curve grows without bound. That is resonance, the subject of the next lesson.`}</Readout>
    </Viz>
  );
}
