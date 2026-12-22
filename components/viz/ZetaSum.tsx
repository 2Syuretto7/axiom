"use client";

import { useState } from "react";
import { by, type C, c, Curve, inv, Pair, plus, polar, show, times } from "./complex";
import { Dot, Handle, Label, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The partial sums of ζ(s) as a path of small steps. */
export function ZetaSum() {
  const [p, setP] = useState<C>(c(1.5, 3));
  const [n, setN] = useState(60);
  const term = (m: number) => polar(m ** -p.x, -p.y * Math.log(m));
  const pts = [c(0)];
  for (let m = 1; m <= n; m++) pts.push(plus(pts[m - 1], term(m)));
  let z = c(0);
  const N = 60;
  for (let m = 1; m < N; m++) z = plus(z, term(m));
  const tail = times(polar(N ** (1 - p.x), -p.y * Math.log(N)), inv(c(p.x - 1, p.y)));
  z = plus(plus(z, tail), plus(by(term(N), 0.5), times(by(c(p.x, p.y), 1 / (12 * N)), term(N))));
  const good = p.x > 1;
  return (
    <Viz label="the series of the zeta function">
      <Controls>
        <Stepper label="terms" value={n} min={5} max={300} step={5} onChange={setN} />
      </Controls>
      <Pair names={["the exponent s", "partial sums"]}
        left={
          <Stage xmin={0} xmax={4} ymin={-0.4} ymax={4} width={300} label="The exponent s, with the vertical axis compressed four times">
            {(s) => (
              <>
                <rect x={s.x(1)} y={0} width={3 * s.k} height={5 * s.k} fill="var(--link)" opacity={0.12} />
                <Seg a={c(1, -1)} b={c(1, 4)} s={s} cls="tone-c" dash="5 4" />
                <Seg a={c(0)} b={c(4)} s={s} width={0.8} />
                {[4, 8, 12].map((t) => <Label key={t} p={c(0.2, t / 4)} s={s} dy={4}>{`${t}i`}</Label>)}
                {[1, 2, 3].map((t) => <Label key={t} p={c(t)} s={s} dy={18}>{t}</Label>)}
                <Handle p={c(p.x, p.y / 4)} s={s} name="s" onMove={(q) => setP(c(q.x, 4 * q.y))} constrain={(q) => c(Math.max(0.6, q.x), Math.max(0.1, q.y))} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-0.6} xmax={2.6} ymin={-1.7} ymax={1.5} width={380} label="The partial sums joined by a path" axes>
            {(s) => (
              <>
                <Curve pts={pts} s={s} cls="tone-a" width={1.6} reach={4} />
                {pts.slice(1, 12).map((q, j) => <circle key={j} cx={s.x(q.x)} cy={s.y(q.y)} r={3} fill="var(--link)" />)}
                {good ? <Dot p={z} s={s} name="ζ(s)" cls="tone-c" offset={{ x: 22, y: -10 }} /> : null}
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        s = {show(p)}. The step for n has the length n to the power −{p.x.toFixed(2)} and the angle −{p.y.toFixed(2)} · ln n. {good ? `The lengths have a finite sum, so the path settles down, at ζ(s) ≈ ${show(z, 3)}.` : "Left of the line Re s = 1 the path winds outwards for ever: the series does not converge there."}
      </Readout>
    </Viz>
  );
}
