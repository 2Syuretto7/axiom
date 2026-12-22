"use client";

import { useState } from "react";
import { Dot, Handle, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** In Mysior's space the value 0 is handed on along the threads towards infinity. */
export function ThreadSpace() {
  const [n, setN] = useState(1);
  const [u, setU] = useState(55);
  const cs = Array.from({ length: 7 }, (_, i) => n - 1 + 0.12 + 0.76 / (1 + 0.55 * i));
  const x = n + u / 100;
  const clamp = (p: Pt): Pt => ({ x: Math.max(n, Math.min(n + 1, p.x)), y: 0 });
  return (
    <Viz label="threads that hand on the value 0">
      <Controls>
        <Stepper label="n" value={n} min={1} max={5} onChange={setN} />
        <Stepper label="x − n" value={u} min={0} max={100} step={5} onChange={setU} format={(v) => (v / 100).toFixed(2)} />
      </Controls>
      <Stage xmin={-0.4} xmax={7.6} ymin={-0.45} ymax={2.3} width={680} label="Points of the axis with their vertical and slanted threads">
        {(s) => (
          <>
            <Seg a={{ x: -0.3, y: 0 }} b={{ x: 7.5, y: 0 }} s={s} width={1.2} />
            <Seg a={{ x: 0, y: 0 }} b={{ x: n, y: 0 }} s={s} cls="tone-a" width={6} />
            <Seg a={{ x: n, y: 0 }} b={{ x: n + 1, y: 0 }} s={s} cls="tone-c" width={6} />
            {Array.from({ length: 8 }, (_, i) => <text key={i} x={s.x(i)} y={s.y(-0.28)} textAnchor="middle" fontSize={13} fill="currentColor">{i}</text>)}
            {cs.map((c, i) => (
              <g key={i}>
                <Seg a={{ x: c, y: 0 }} b={{ x: c, y: 2 }} s={s} cls="tone-a" width={0.7} dash="2 4" />
                <Seg a={{ x: c, y: 0 }} b={{ x: c + 2, y: 2 }} s={s} cls="tone-a" width={1.8} />
                <circle className="tone-a" cx={s.x(c)} cy={s.y(0)} r={4} fill="currentColor" />
              </g>
            ))}
            <Seg a={{ x, y: 0 }} b={{ x, y: 2 }} s={s} cls="tone-c" width={2.5} />
            {cs.filter((c) => x - c <= 2).map((c, i) => <Dot key={i} p={{ x, y: x - c }} s={s} />)}
            <Handle p={{ x, y: 0 }} s={s} name="x" onMove={(p) => setU(Math.round((clamp(p).x - n) * 100))} constrain={clamp} />
          </>
        )}
      </Stage>
      <Readout>{`f = 0 at the blue points c in [${n - 1}, ${n}], so on their threads, up to countably many points. The vertical thread over x = ${x.toFixed(2)} crosses all the slanted ones (seven of infinitely many are drawn). So near (x, 0), for the topology of threads, there are infinitely many zeros of f, and f(x, 0) = 0. This holds for all but countably many x in [${n}, ${n + 1}]. Go on with n + 1.`}</Readout>
    </Viz>
  );
}
