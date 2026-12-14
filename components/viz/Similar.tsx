"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { AngleMark, Handle, Poly, Stage, add, angleAt, apart, dist, f, scale, triangleArea, type Pt } from "./geo";

/** A triangle and a copy scaled by k: angles stay, lengths multiply by k, areas by k². */
export function Similar() {
  const [A, setA] = useState<Pt>({ x: -5.5, y: -2.5 });
  const [B, setB] = useState<Pt>({ x: -2.5, y: -2.8 });
  const [C, setC] = useState<Pt>({ x: -4.5, y: 0.5 });
  const [k, setK] = useState(2);
  // The copy is placed so that its lowest and leftmost extent sits at a fixed spot to the right.
  const raw = [A, B, C].map((p) => scale(p, k));
  const shift = { x: 0 - Math.min(...raw.map((p) => p.x)), y: -3.2 - Math.min(...raw.map((p) => p.y)) };
  const img = (p: Pt) => add(scale(p, k), shift);
  const A2 = img(A);
  const B2 = img(B);
  const C2 = img(C);
  const keep = (o: Pt[]) => (p: Pt) => apart(p, o, 0.6);
  const box = (p: Pt) => ({ x: Math.min(-2.5, Math.max(-6, p.x)), y: Math.min(0.5, Math.max(-3, p.y)) });
  const ar = triangleArea(A, B, C);
  return (
    <Viz>
      <Controls>
        <Stepper label="k" value={k} min={0.5} max={2.5} step={0.25} onChange={setK} format={(v) => f(v)} />
      </Controls>
      <Stage xmin={-6.5} xmax={9.5} ymin={-3.6} ymax={6} width={500} label={`Triangle ABC and a copy scaled by ${f(k)}. Sides multiply by ${f(k)} and the area by ${f(k * k)}.`}>
        {(s) => (
          <>
            <Poly pts={[A2, B2, C2]} s={s} cls="tone-a" fill="currentColor" opacity={0.12} />
            <AngleMark v={A2} a={B2} b={C2} s={s} r={22} cls="tone-a" />
            <AngleMark v={B2} a={C2} b={A2} s={s} r={22} cls="tone-b" />
            <AngleMark v={C2} a={A2} b={B2} s={s} r={22} cls="tone-c" />
            <Poly pts={[A, B, C]} s={s} fill="currentColor" opacity={0.1} />
            <AngleMark v={A} a={B} b={C} s={s} r={18} cls="tone-a" />
            <AngleMark v={B} a={C} b={A} s={s} r={18} cls="tone-b" />
            <AngleMark v={C} a={A} b={B} s={s} r={18} cls="tone-c" />
            <Handle p={A} s={s} name="A" onMove={setA} constrain={(p) => keep([B, C])(box(p))} />
            <Handle p={B} s={s} name="B" onMove={setB} constrain={(p) => keep([A, C])(box(p))} />
            <Handle p={C} s={s} name="C" onMove={setC} constrain={(p) => keep([A, B])(box(p))} />
          </>
        )}
      </Stage>
      <table className="viz-table">
        <thead>
          <tr>
            <th></th>
            <th>ABC</th>
            <th>copy</th>
            <th>ratio</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>AB</td>
            <td className="num">{f(dist(A, B))}</td>
            <td className="num">{f(dist(A2, B2))}</td>
            <td className="num hot">{f(k)}</td>
          </tr>
          <tr>
            <td>BC</td>
            <td className="num">{f(dist(B, C))}</td>
            <td className="num">{f(dist(B2, C2))}</td>
            <td className="num hot">{f(k)}</td>
          </tr>
          <tr>
            <td>∠A, ∠B, ∠C</td>
            <td className="num">
              {f(angleAt(A, B, C), 0)}°, {f(angleAt(B, C, A), 0)}°, {f(angleAt(C, A, B), 0)}°
            </td>
            <td className="num">
              {f(angleAt(A2, B2, C2), 0)}°, {f(angleAt(B2, C2, A2), 0)}°, {f(angleAt(C2, A2, B2), 0)}°
            </td>
            <td className="num">same</td>
          </tr>
          <tr>
            <td>area</td>
            <td className="num">{f(ar)}</td>
            <td className="num">{f(ar * k * k)}</td>
            <td className="num hot">{f(k * k)}</td>
          </tr>
        </tbody>
      </table>
      <Readout>
        Scaling by {f(k)} multiplies every length by {f(k)} but the area by {f(k)}² = {f(k * k)}. The angles do not change at all.
      </Readout>
    </Viz>
  );
}
