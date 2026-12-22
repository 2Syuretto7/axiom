"use client";

import { useState } from "react";
import { abs, by, type C, c, conj, Curve, minus, over, Pair, polar, sample, show, times } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** The disc with its polar net, mapped onto the upper half-plane; the reader picks the image of the centre and the direction there. */
export function HalfPlaneMaps() {
  const [a, setA] = useState<C>(c(0.6, 1.2));
  const [t, setT] = useState(0);
  const [w, setW] = useState<C>(polar(0.6, 0.9));
  // w -> z with (z - a)/(z - conj a) = e^{it} i w, so that the derivative at 0 has the angle t
  const f = (u: C) => { const q = times(polar(1, t), times(c(0, -1), u)); return over(minus(a, times(q, conj(a))), minus(c(1), q)); };
  const z = f(w);
  const net = (g: (u: C) => C, s: Parameters<typeof Curve>[0]["s"]) => (
    <>
      {[0.2, 0.4, 0.6, 0.8].map((r) => <Curve key={r} pts={sample((x) => g(polar(r, x)), 0, 2 * Math.PI, 200)} s={s} cls="tone-a" width={1.3} />)}
      {Array.from({ length: 12 }, (_, j) => <Curve key={`r${j}`} pts={sample((x) => g(polar(x, (j * Math.PI) / 6)), 0, 0.997, 160)} s={s} cls={j ? "tone-b" : "tone-c"} width={j ? 1.1 : 3} />)}
    </>
  );
  return (
    <Viz label="all maps from the disc to the half-plane">
      <Controls>
        <Stepper label="direction at a" value={Math.round((t * 180) / Math.PI)} min={-180} max={180} step={15} onChange={(v) => setT((v * Math.PI) / 180)} format={(v) => `${v}°`} />
      </Controls>
      <Pair names={["the disc", "the upper half-plane"]}
        left={<Stage xmin={-1.2} xmax={1.2} ymin={-1.2} ymax={1.2} label="The unit disc with circles and rays" grid={false}>
          {(s) => (<><Circ c={c(0)} r={1} s={s} width={2.5} />{net((u) => u, s)}<Dot p={c(0)} s={s} /><Handle p={w} s={s} name="w" onMove={(u) => setW(abs(u) > 0.95 ? by(u, 0.95 / abs(u)) : u)} /></>)}
        </Stage>}
        right={<Stage xmin={-3} xmax={3} ymin={-0.6} ymax={5.4} label="The image of the net in the half-plane" grid={false} axes>
          {(s) => (<><Curve pts={[c(-3, 0), c(3, 0)]} s={s} width={2.5} />{net(f, s)}<Dot p={z} s={s} /><Handle p={a} s={s} name="a" onMove={(u) => setA(c(u.x, Math.max(0.15, u.y)))} /></>)}
        </Stage>} />
      <Readout>
        The centre goes to a = {show(a)}, and the red radius leaves a in the direction {fmt((t * 180) / Math.PI, 0)}°. These three numbers fix the map. w = {show(w)} goes to {show(z)}. The rim of the disc becomes the real axis, with one of its points at ∞.
      </Readout>
    </Viz>
  );
}
