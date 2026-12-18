"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { Arrow3, SpaceView, type P3 } from "./space";

const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (...vs: P3[]): P3 => vs.reduce<P3>((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]);
const len = (a: P3) => Math.sqrt(dot(a, a));

/** The cross product as the vector perpendicular to u and v whose length is the area of their parallelogram; with w, the box and the triple scalar product. */
export function CrossProduct() {
  const [u, setU] = useState<P3>([2, 0, 0]);
  const [v, setV] = useState<P3>([1, 2, 0]);
  const [w, setW] = useState<P3>([0, 1, 2]);
  const [box, setBox] = useState(0);
  const set = (f: typeof setU, i: number) => (x: number) => f((old) => { const n = [...old] as P3; n[i] = x; return n; });
  const n = cross(u, v);
  const area = len(n);
  const nu = len(u);
  const nv = len(v);
  const sin = nu > 0 && nv > 0 ? area / (nu * nv) : NaN;
  const theta = nu > 0 && nv > 0 ? (Math.acos(Math.max(-1, Math.min(1, dot(u, v) / (nu * nv)))) * 180) / Math.PI : NaN;
  const triple = dot(w, n);
  const R = Math.max(4, Math.ceil(Math.max(area, len(add(u, v, box ? w : [0, 0, 0]))) * 0.9));
  const sub = ["₁", "₂", "₃"];
  const O: P3 = [0, 0, 0];
  const uv = add(u, v);
  const faces: P3[][] = box
    ? [
        [O, u, uv, v],
        [w, add(w, u), add(w, uv), add(w, v)],
        [O, u, add(u, w), w],
        [v, uv, add(uv, w), add(v, w)],
        [O, v, add(v, w), w],
        [u, uv, add(uv, w), add(u, w)],
      ]
    : [[O, u, uv, v]];
  return (
    <Viz label="The cross product">
      <Controls>
        {[0, 1, 2].map((i) => <Stepper key={`u${i}`} label={`u${sub[i]}`} value={u[i]} min={-3} max={3} onChange={set(setU, i)} />)}
        {[0, 1, 2].map((i) => <Stepper key={`v${i}`} label={`v${sub[i]}`} value={v[i]} min={-3} max={3} onChange={set(setV, i)} />)}
        <Stepper label="box" value={box} min={0} max={1} onChange={setBox} format={(x) => (x ? "shown" : "hidden")} />
        {box ? [0, 1, 2].map((i) => <Stepper key={`w${i}`} label={`w${sub[i]}`} value={w[i]} min={-3} max={3} onChange={set(setW, i)} />) : null}
      </Controls>
      <p className="mono-line">
        u × v = ⟨({u[1]})({v[2]}) − ({u[2]})({v[1]}), ({u[2]})({v[0]}) − ({u[0]})({v[2]}), ({u[0]})({v[1]}) − ({u[1]})({v[0]})⟩ = <span className="hot">⟨{n.join(", ")}⟩</span>
      </p>
      <p className="mono-line">
        {Number.isFinite(sin)
          ? `area = ‖u × v‖ = ${fmt(area, 3)} = ‖u‖‖v‖ sin θ = ${fmt(nu, 3)} × ${fmt(nv, 3)} × sin ${fmt(theta, 1)}° · checks: u · (u × v) = ${dot(u, n)}, v · (u × v) = ${dot(v, n)}`
          : "One of the vectors is zero, so u × v = 0."}
      </p>
      {box ? (
        <p className="mono-line">
          w · (u × v) = <span className="hot">{triple}</span> · volume of the box = |{triple}| = {Math.abs(triple)}
          {triple === 0 ? " · u, v, w are coplanar" : triple > 0 ? " · w is on the same side as u × v" : " · w is on the opposite side to u × v"}
        </p>
      ) : null}
      <SpaceView R={R} label={`The vectors u = ⟨${u.join(", ")}⟩, v = ⟨${v.join(", ")}⟩ and u × v = ⟨${n.join(", ")}⟩, with the parallelogram on u and v.`}>
        {(p) => (
          <>
            {faces.map((f, i) => (
              <path key={`f${i}`} d={p.path(f, true)} fill={i === 0 ? "var(--link)" : "var(--success)"} fillOpacity={i === 0 ? 0.18 : 0.06} stroke="currentColor" strokeOpacity={0.35} />
            ))}
            {box ? <Arrow3 p={p} a={O} b={w} color="var(--success)" /> : null}
            <Arrow3 p={p} a={O} b={u} color="var(--link)" />
            <Arrow3 p={p} a={O} b={v} color="currentColor" />
            <Arrow3 p={p} a={O} b={n} color="var(--error)" width={3} />
          </>
        )}
      </SpaceView>
      <Readout>{`Blue: u. Dark: v. Red: u × v, perpendicular to both (turn the view until it stands straight up from the shaded parallelogram). Its length equals the shaded area. Curl the fingers of your right hand from u towards v and the thumb points along u × v; swap u and v and the red arrow flips. Make v a multiple of u and the parallelogram collapses, so u × v = 0.${box ? " With the box shown, green is w: the volume of the box is the base area ‖u × v‖ times the height of w above the base, which is |w · (u × v)|." : ""}`}</Readout>
    </Viz>
  );
}
