"use client";

import { useState } from "react";
import { abs, Arrow, by, type C, c, exp, integral, over, Paint, plus, sample, times } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The line integral of y^z / (z(z + 1)) as the line is moved over the two poles. */
export function ContourShift() {
  const [p, setP] = useState<C>(c(0.6, 0));
  const [y, setY] = useState(2);
  const f = (z: C) => over(exp(by(z, Math.log(y))), times(z, plus(z, c(1))));
  const at = Math.abs(p.x) < 0.04 ? 0.04 : Math.abs(p.x + 1) < 0.04 ? -0.96 : p.x;
  // t = sinh u reaches far along the line with few points
  const v = integral((q) => times(f(c(at, Math.sinh(q.x))), c(Math.cosh(q.x))), sample((u) => c(u), -6.2, 6.2, 6000));
  const val = v.x / (2 * Math.PI);
  const over0 = at < 0;
  const over1 = at < -1;
  return (
    <Viz label="move the line, collect residues">
      <Controls>
        <Stepper label="y" value={y} min={0.5} max={4} step={0.5} onChange={setY} />
      </Controls>
      <Stage xmin={-3} xmax={2} ymin={-1.9} ymax={1.9} label="A vertical line of integration and two poles">
        {(s) => (
          <>
            <Paint s={s} at={(z) => {
              const m = Math.max(0, Math.min(1, 0.5 + Math.log10(abs(f(z))) / 2.4));
              return [120 + 135 * m, 165 + 60 * m, 215 - 60 * m];
            }} />
            <Dot p={c(0)} s={s} name="0" cls="tone-c" />
            <Dot p={c(-1)} s={s} name="−1" cls="tone-c" />
            <Arrow a={c(p.x, -1.9)} b={c(p.x, 1.88)} s={s} cls="tone-a" width={3} />
            <Handle p={p} s={s} name="c" onMove={setP} constrain={(q) => c(q.x, 0)} labelOffset={{ x: 16, y: 5 }} />
          </>
        )}
      </Stage>
      <Readout>
        Integral along Re z = {at.toFixed(2).replace("-", "−")}, divided by 2πi: {val.toFixed(3).replace("-", "−")}. {over1 ? "The line has passed both poles: the residues 1 and −1/y have been taken away." : over0 ? "Passing the pole 0 has cost the residue 1." : `To the right of both poles: ${y >= 1 ? "1 − 1/y" : "0, for with y < 1 one can close on the right, where there is no pole"}.`} The colour shows |f|: yellow is large, blue small. {y > 1 ? "It sinks to the left: that is the way to go." : y < 1 ? "It sinks to the right." : "For y = 1 both sides sink equally."}
      </Readout>
    </Viz>
  );
}
