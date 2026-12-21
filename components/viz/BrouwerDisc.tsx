"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { FieldArrows, type V2 } from "./field";

type Key = "turn" | "wave";
const deg = Math.PI / 180;

function makeMap(key: Key, th: number, sh: number): V2 {
  if (key === "turn") {
    const c = Math.cos(th), s = Math.sin(th);
    return (x, y) => [sh + 0.6 * (c * x - s * y), 0.2 + 0.6 * (s * x + c * y)];
  }
  return (x, y) => [0.7 * Math.cos(th + 1.5 * x + sh), 0.7 * Math.sin(th + 1.5 * y)];
}

/** Winding number of the closed curve t ↦ g(cos t, sin t) round the origin, by adding up small changes of angle. */
function winding(g: V2): number {
  const n = 720;
  let total = 0;
  let [px, py] = g(1, 0);
  for (let i = 1; i <= n; i++) {
    const t = (2 * Math.PI * i) / n;
    const [qx, qy] = g(Math.cos(t), Math.sin(t));
    let d = Math.atan2(qy, qx) - Math.atan2(py, px);
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    total += d;
    px = qx;
    py = qy;
  }
  return Math.round(total / (2 * Math.PI));
}

/** A fixed point of f in the closed unit disc, by a grid search followed by Newton's method on g(x) = x − f(x). */
function fixedPoint(f: V2): [number, number] {
  const g = (x: number, y: number): [number, number] => {
    const [u, v] = f(x, y);
    return [x - u, y - v];
  };
  let best: [number, number] = [0, 0];
  let bestM = Infinity;
  for (let i = -20; i <= 20; i++)
    for (let j = -20; j <= 20; j++) {
      const x = i / 20, y = j / 20;
      if (x * x + y * y > 1) continue;
      const [a, b] = g(x, y);
      const m = Math.hypot(a, b);
      if (m < bestM) {
        bestM = m;
        best = [x, y];
      }
    }
  let [x, y] = best;
  const h = 1e-6;
  for (let k = 0; k < 30; k++) {
    const [a, b] = g(x, y);
    const [ax, bx] = g(x + h, y);
    const [ay, by] = g(x, y + h);
    const j11 = (ax - a) / h, j21 = (bx - b) / h, j12 = (ay - a) / h, j22 = (by - b) / h;
    const det = j11 * j22 - j12 * j21;
    if (Math.abs(det) < 1e-12) break;
    x -= (j22 * a - j12 * b) / det;
    y -= (-j21 * a + j11 * b) / det;
  }
  return [x, y];
}

/** Brouwer's fixed point theorem in the disc: for a map f of the closed unit disc into itself, the field x − f(x) points outwards (or is zero) on the boundary circle, so it winds once round the origin there. A field that winds a nonzero number of times round a circle must vanish inside it, and a zero of x − f(x) is a fixed point. */
export function BrouwerDisc() {
  const [key, setKey] = useState<Key>("turn");
  const [ang, setAng] = useState(60);
  const [sh10, setSh10] = useState(2);
  const f = makeMap(key, ang * deg, sh10 / 10);
  const g: V2 = (x, y) => {
    const [u, v] = f(x, y);
    return [x - u, y - v];
  };
  const w = winding(g);
  const p = fixedPoint(f);
  const fp = f(p[0], p[1]);
  const err = Math.hypot(p[0] - fp[0], p[1] - fp[1]);
  return (
    <Viz label="A map of the disc into itself has a fixed point">
      <Controls>
        <Choice<Key> label="Map f" value={key} onChange={setKey} options={[{ value: "turn", label: "turn and shrink" }, { value: "wave", label: "wave" }]} />
        <Stepper label="angle parameter" value={ang} min={0} max={345} step={15} onChange={setAng} format={(t) => `${t}°`} />
        <Stepper label="shift parameter" value={sh10} min={-3} max={3} step={1} onChange={setSh10} format={(t) => fmt(t / 10, 1)} />
      </Controls>
      <Plot xmin={-1.2} xmax={1.2} ymin={-1.2} ymax={1.2} width={420} height={420} label={`The displacement field x − f(x) on the closed unit disc, with the boundary circle drawn and the fixed point of f marked at (${fmt(p[0], 3)}, ${fmt(p[1], 3)}).`}>
        {(s) => (
          <>
            <FieldArrows s={s} F={g} box={[-1, 1, -1, 1]} n={14} opacity={0.5} />
            <circle cx={s.x(0)} cy={s.y(0)} r={Math.abs(s.x(1) - s.x(0))} fill="none" stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(p[0])} cy={s.y(p[1])} r={6} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`Round the boundary circle, the field x − f(x) winds ${w} time${w === 1 ? "" : "s"} round the origin. It is homotopic there to x itself, through x − s f(x) for 0 ≤ s ≤ 1, which never vanishes on the circle because |s f(x)| < 1 = |x|. A field with nonzero winding number round a circle must vanish inside it, and here it vanishes at (${fmt(p[0], 4)}, ${fmt(p[1], 4)}), where |x − f(x)| = ${err < 1e-9 ? "0 to nine decimal places" : fmt(err, 6)}: a fixed point of f.`}
      </Readout>
    </Viz>
  );
}
