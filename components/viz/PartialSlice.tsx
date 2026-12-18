"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";
import { grad, graphMesh, type F2 } from "./surface";

type Key = "dome" | "bowl" | "saddle" | "waves" | "ripple";
type Dir = "x" | "y";

const FNS: Record<Key, { name: string; f: F2 }> = {
  dome: { name: "z = √(9 − x² − y²)", f: (x, y) => Math.sqrt(9 - x * x - y * y) },
  bowl: { name: "z = (x² + y²)/3", f: (x, y) => (x * x + y * y) / 3 },
  saddle: { name: "z = (x² − y²)/3", f: (x, y) => (x * x - y * y) / 3 },
  waves: { name: "z = 2 sin x cos y", f: (x, y) => 2 * Math.sin(x) * Math.cos(y) },
  ripple: { name: "z = 2x e^(−(x² + y²)/4)", f: (x, y) => 2 * x * Math.exp(-(x * x + y * y) / 4) },
};

/** A partial derivative is the slope of a vertical trace: freeze one variable, slice, differentiate. */
export function PartialSlice() {
  const [key, setKey] = useState<Key>("dome");
  const [dir, setDir] = useState<Dir>("x");
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [j, setJ] = useState(0);
  const R = 3;
  const { f, name } = FNS[key];
  const z0 = f(a, b);
  const [fx, fy] = grad(f, a, b);
  const slope = dir === "x" ? fx : fy;
  const h = j === 0 ? 0 : 2 ** (1 - j);
  const pt = (t: number): P3 => (dir === "x" ? [t, b, f(t, b)] : [a, t, f(a, t)]);
  const trace: P3[] = [];
  for (let i = 0; i <= 120; i++) {
    const p = pt(-R + (2 * R * i) / 120);
    trace.push(Number.isFinite(p[2]) && Math.abs(p[2]) <= 3.2 ? p : [NaN, NaN, NaN]);
  }
  const off = (t: number): P3 => (dir === "x" ? [a + t, b, z0 + slope * t] : [a, b + t, z0 + slope * t]);
  const sec = (t: number): P3 => (dir === "x" ? [a + t, b, z0 + secant * t] : [a, b + t, z0 + secant * t]);
  const ok = Number.isFinite(z0) && Number.isFinite(slope);
  const zh = f(dir === "x" ? a + h : a, dir === "x" ? b : b + h);
  const secant = h > 0 && Number.isFinite(zh) ? (zh - z0) / h : NaN;
  const plane: P3[] = dir === "x" ? [[-R, b, -R], [R, b, -R], [R, b, R], [-R, b, R]] : [[a, -R, -R], [a, R, -R], [a, R, R], [a, -R, R]];
  const mesh = graphMesh(f, -R, R, -R, R, 3.2, 12, 40);
  return (
    <Viz label="Partial derivatives as slopes of slices">
      <Controls>
        <Choice label="function" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(FNS) as Key[]).map((q) => ({ value: q, label: FNS[q].name }))} />
        <Choice label="vary" value={dir} onChange={(v) => setDir(v as Dir)} options={[{ value: "x", label: "x (hold y = b)" }, { value: "y", label: "y (hold x = a)" }]} />
        <Stepper label="a" value={a} min={-2.5} max={2.5} step={0.25} onChange={setA} />
        <Stepper label="b" value={b} min={-2.5} max={2.5} step={0.25} onChange={setB} />
        <Stepper label="secant step h" value={j} min={0} max={8} onChange={setJ} format={(n) => (n === 0 ? "off" : fmt(2 ** (1 - n), 4))} />
      </Controls>
      <p className="mono-line">
        {ok ? (
          <>
            at ({fmt(a)}, {fmt(b)}): f = {fmt(z0)}, f<sub>x</sub> = {fmt(fx)}, f<sub>y</sub> = {fmt(fy)}; slope of this slice <span className="hot">{fmt(slope)}</span>
            {h > 0 && Number.isFinite(secant) ? `; secant slope with h = ${fmt(h, 4)}: ${fmt(secant, 4)}` : ""}
          </>
        ) : (
          "this point is outside the domain (or on its edge, where the slope is infinite)"
        )}
      </p>
      <SpaceView R={R} label={`The graph of ${name}, sliced by the plane ${dir === "x" ? `y = ${b}` : `x = ${a}`}, with the tangent line of the slice.`} initialTilt={22}>
        {(p) => (
          <>
            <path d={p.path(plane, true)} fill="var(--success)" fillOpacity={0.08} stroke="var(--success)" strokeOpacity={0.4} />
            {mesh.map((ps, i) => (
              <path key={i} d={p.path(ps)} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.35} />
            ))}
            <path d={p.path(trace)} fill="none" stroke="var(--error)" strokeWidth={2.6} />
            {ok ? (
              <>
                <path d={p.path([off(-1.5), off(1.5)])} stroke="currentColor" strokeWidth={2.2} />
                {h > 0 && Number.isFinite(secant) ? <path d={p.path([sec(-0.6), sec(h + 0.6)])} stroke="var(--warning, orange)" strokeWidth={1.8} strokeDasharray="5 4" fill="none" /> : null}
                <circle cx={p.at([a, b, z0]).x} cy={p.at([a, b, z0]).y} r={5} fill="var(--error)" />
              </>
            ) : null}
          </>
        )}
      </SpaceView>
      <Readout>{`The green plane holds one variable fixed. It cuts the surface (blue) in a curve, the red trace, which is the graph of a function of one variable. Its slope at the red point, the black tangent line, is the partial derivative: f_x when y is held fixed, f_y when x is held fixed. Turn on the secant and shrink h to watch the difference quotient approach it. Each partial derivative sees only one direction through the point.`}</Readout>
    </Viz>
  );
}
