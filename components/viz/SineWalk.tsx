"use client";

import { useState } from "react";
import { Dot, Handle, type Pt, sampled, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** On the topologist's sine curve the end of the walk never settles near one point. */
export function SineWalk() {
  const [k, setK] = useState(4);
  const [e, setE] = useState(5);
  const [target, setTarget] = useState<Pt>({ x: 0, y: 0.4 });
  const eps = e / 10;
  const x = 1 / (Math.PI * k);
  const f = (u: number) => Math.sin(1 / u);
  const wide = 4;
  const pts = sampled(f, 0.0025, 1, 3000).map((q) => ({ x: wide * q.x, y: q.y }));
  const inside = (p: Pt) => Math.hypot(p.x - target.x, p.y - target.y) < eps;
  const rest = Array.from({ length: 2000 }, (_, i) => { const u = k * Math.PI + (i * 40 * Math.PI) / 2000; return { x: 1 / u, y: Math.sin(u) }; });
  const share = Math.round((100 * rest.filter(inside).length) / rest.length);
  return (
    <Viz label="walking along the sine curve">
      <Controls>
        <Stepper label="walk on, half waves passed" value={k} min={1} max={40} onChange={setK} />
        <Stepper label="tolerance ε" value={e} min={1} max={15} onChange={setE} format={(v) => (v / 10).toFixed(1)} />
      </Controls>
      <Stage xmin={-1.6} xmax={4.2} ymin={-1.35} ymax={1.35} width={600} label="The topologist's sine curve with a target on the vertical segment">
        {(s) => (
          <>
            <ellipse className="tone-c" cx={s.x(target.x)} cy={s.y(target.y)} rx={wide * eps * s.k} ry={eps * s.k} fill="currentColor" fillOpacity={0.14} stroke="currentColor" />
            <Seg a={{ x: 0, y: -1 }} b={{ x: 0, y: 1 }} s={s} cls="tone-c" width={4} />
            <Trace pts={pts} s={s} cls="tone-a" width={1.3} />
            <Dot p={{ x: wide * x, y: f(x) }} s={s} />
            <Handle p={target} s={s} name="target" onMove={(p) => setTarget({ x: 0, y: Math.max(-1, Math.min(1, p.y)) })} constrain={(p) => ({ x: 0, y: Math.max(-1, Math.min(1, p.y)) })} />
          </>
        )}
      </Stage>
      <Readout>{`You are at x = ${x.toFixed(4)} (the picture is stretched four times to the right, so the ε-disc looks like an ellipse). Of the next 40 half waves only about ${share} % lies within ε of the target.${share < 100 ? " A path that arrives there would need 100 % from some moment on. But every wave runs through all heights from −1 to 1." : " With this large ε everything is inside. Make ε smaller."}`}</Readout>
    </Viz>
  );
}
