"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { Circ, Dot, FullLine, Handle, Seg, Stage, add, dist, dot, f, scale, sub, type Pt } from "./geo";

/** Any line through P meets the circle at X and Y with PX · PY the same for every line. */
export function PowerPoint() {
  const r = 3;
  const O: Pt = { x: 0, y: 0 };
  const [P, setP] = useState<Pt>({ x: 4.5, y: 1 });
  const [Q, setQ] = useState<Pt>({ x: 0.5, y: -0.5 });
  const d = sub(Q, P);
  const n = Math.hypot(d.x, d.y) || 1;
  const u = scale(d, 1 / n);
  // Solve |P + t u|² = r²: t² + 2 t (P·u) + |P|² − r² = 0.
  const b = dot(P, u);
  const c = dot(P, P) - r * r;
  const disc = b * b - c;
  const pts: Pt[] = disc >= 0 ? [add(P, scale(u, -b - Math.sqrt(disc))), add(P, scale(u, -b + Math.sqrt(disc)))] : [];
  const power = dist(O, P) ** 2 - r * r;
  const prod = pts.length === 2 ? dist(P, pts[0]) * dist(P, pts[1]) : NaN;
  const where = Math.abs(power) < 0.05 ? "on" : power < 0 ? "inside" : "outside";
  const tangentLen = power > 0 ? Math.sqrt(power) : 0;
  const T = power > 0 ? (() => {
    // A tangent point: the circle on OP as diameter meets the circle at the tangent points.
    const OP = dist(O, P);
    const a = (r * r) / OP;
    const h = Math.sqrt(Math.max(0, r * r - a * a));
    const e = scale(P, 1 / OP);
    return add(scale(e, a), scale({ x: -e.y, y: e.x }, h));
  })() : null;
  return (
    <Viz>
      <Stage xmin={-5} xmax={7} ymin={-4.5} ymax={4.5} width={480} label={`P is ${where} the circle. ${pts.length === 2 ? `The line through P meets the circle at X and Y, with PX times PY equal to ${f(prod)}` : "This line misses the circle"}; OP squared minus r squared is ${f(power)}.`}>
        {(s) => (
          <>
            <Circ c={O} r={r} s={s} width={2} />
            <FullLine a={P} b={Q} s={s} cls="tone-a" width={1.5} />
            {pts.length === 2 ? <Seg a={P} b={pts[0]} s={s} cls="tone-b" width={3} /> : null}
            {pts.length === 2 ? <Seg a={P} b={pts[1]} s={s} cls="tone-a" width={1.5} /> : null}
            {T ? <Seg a={P} b={T} s={s} cls="tone-c" width={2} dash="5 4" /> : null}
            {T ? <Dot p={T} s={s} name="T" cls="tone-c" offset={{ x: 0, y: -12 }} /> : null}
            {pts.map((p, i) => (
              <Dot key={i} p={p} s={s} name={i === 0 ? "X" : "Y"} offset={{ x: -12, y: -8 }} />
            ))}
            <Dot p={O} s={s} name="O" offset={{ x: -10, y: 16 }} />
            <Handle p={Q} s={s} name="turn" onMove={setQ} step={0.2} r={6} labelOffset={{ x: 0, y: 20 }} />
            <Handle p={P} s={s} name="P" onMove={setP} step={0.2} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        {pts.length === 2 ? (
          <>
            PX × PY = {f(dist(P, pts[0]))} × {f(dist(P, pts[1]))} = <span className="hot">{f(prod)}</span>
          </>
        ) : (
          "this line misses the circle"
        )}
      </p>
      <p className="mono-line">
        |OP² − r²| = |{f(dist(O, P) ** 2)} − 9| = <span className="hot">{f(Math.abs(power))}</span>
        {power > 0 ? <> · PT² = {f(tangentLen ** 2)}</> : null}
      </p>
      <Readout>
        Turn the line about P with the small handle: X and Y move, but PX × PY stays {f(Math.abs(power))}. Move P to change it. P is {where} the circle.
      </Readout>
    </Viz>
  );
}
