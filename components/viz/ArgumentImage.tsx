"use client";

import { useState } from "react";
import { abs, Arrow, by, type C, c, Curve, ipow, minus, over, Paint, Pair, plus, polar, sample, shade, times, zeros } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const squeeze = (w: C): C => by(w, 1.6 / (0.6 + abs(w)));

/** The image of a circle counts zeros minus poles inside; or, locally, how often nearby values are taken. */
export function ArgumentImage({ mode }: { mode?: string }) {
  const [z1, setZ1] = useState<C>(c(-0.6, 0.4));
  const [z2, setZ2] = useState<C>(c(0.5, 0.6));
  const [p, setP] = useState<C>(c(1.4, -0.5));
  const [r, setR] = useState(1.1);
  const [t, setT] = useState(300);
  const [k, setK] = useState(2);
  const [w, setW] = useState<C>(c(0.15, 0.1));
  if (mode === "local") {
    const d = 0.8;
    const f = (z: C) => times(ipow(z, k), plus(c(1), by(z, 0.35)));
    const eps = d ** k * (1 - 0.35 * d);
    const sol = zeros([by(w, -1), ...Array.from({ length: k - 1 }, () => c(0)), c(1), c(0.35)]).filter((q) => abs(q) < d);
    const H = 1.7 * d ** k;
    return (
      <Viz label="how often is a value near w₀ taken?">
        <Controls>
          <Stepper label="order k" value={k} min={1} max={5} onChange={(v) => { setK(v); setW(by(polar(1, 0.6), 0.45 * d ** v)); }} />
        </Controls>
        <Pair
          left={
            <Stage xmin={-1} xmax={1} ymin={-1} ymax={1} width={360} label="Solutions near the point 0">
              {(s) => (
                <>
                  <Paint s={s} at={(z) => shade(f(z))} opacity={0.35} />
                  <Circ c={c(0)} r={d} s={s} width={2} cls="tone-a" />
                  {sol.map((q, j) => <Dot key={j} p={q} s={s} name={`z${"₁₂₃₄₅"[j]}`} cls="tone-c" />)}
                  <Dot p={c(0)} s={s} />
                </>
              )}
            </Stage>
          }
          right={
            <Stage xmin={-H} xmax={H} ymin={-H} ymax={H} width={360} label="The value w and the image of the circle">
              {(s) => (
                <>
                  <circle cx={s.x(0)} cy={s.y(0)} r={eps * s.k} fill="var(--success)" opacity={0.18} />
                  <Curve pts={sample((u) => f(polar(d, u)), 0, 2 * Math.PI, 500)} s={s} cls="tone-a" />
                  <Dot p={c(0)} s={s} name="w₀" offset={{ x: -12, y: 16 }} />
                  <Handle p={w} s={s} name="w" onMove={setW} snap={H / 200} step={H / 20} />
                </>
              )}
            </Stage>
          }
        />
        <Readout>
          The equation f(z) = w has {sol.length} {sol.length === 1 ? "solution" : "solutions"} inside the circle. For every w ≠ w₀ in the green disc there are exactly {k}{k > 1 ? ", at the corners of an almost regular figure" : ""}. In the image nothing is folded: the blue curve goes round w₀ {k} {k === 1 ? "time" : "times"}.
        </Readout>
      </Viz>
    );
  }
  const f = (z: C) => over(times(minus(z, z1), minus(z, z2)), minus(z, p));
  const Z = [z1, z2].filter((q) => abs(q) < r).length;
  const P = abs(p) < r ? 1 : 0;
  const u = (t / 360) * 2 * Math.PI;
  const near = [z1, z2, p].some((q) => Math.abs(abs(q) - r) < 0.03);
  return (
    <Viz label="the image counts zeros and poles">
      <Controls>
        <Stepper label="radius" value={r} min={0.1} max={2} step={0.1} onChange={setR} format={(v) => v.toFixed(1)} />
        <Stepper label="angle of z" value={t} min={0} max={360} step={10} onChange={setT} format={(v) => `${v}°`} />
      </Controls>
      <Pair names={["z", "f(z), drawn in towards 0"]}
        left={
          <Stage xmin={-2.2} xmax={2.2} ymin={-2.2} ymax={2.2} width={380} label="A circle, two zeros and a pole">
            {(s) => (
              <>
                <Curve pts={sample((v) => polar(r, v), 0, u, 200)} s={s} cls="tone-a" width={3} />
                <Circ c={c(0)} r={r} s={s} width={0.7} />
                {[z1, z2, p].map((q, j) => <Arrow key={j} a={q} b={polar(r, u)} s={s} width={1.2} opacity={0.6} cls={j === 2 ? "tone-c" : "tone-b"} />)}
                <Handle p={z1} s={s} name="zero" onMove={setZ1} />
                <Handle p={z2} s={s} name="zero" onMove={setZ2} />
                <Handle p={p} s={s} name="pole" onMove={setP} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-1.8} xmax={1.8} ymin={-1.8} ymax={1.8} width={380} label="The image curve">
            {(s) => (
              <>
                <Circ c={c(0)} r={1.6} s={s} width={0.7} dash="3 4" />
                <Curve pts={sample((v) => squeeze(f(polar(r, v))), 0, u, 1200)} s={s} cls="tone-a" width={2.4} />
                <Arrow a={c(0)} b={squeeze(f(polar(r, u)))} s={s} cls="tone-c" />
                <Dot p={c(0)} s={s} name="0" offset={{ x: -10, y: 14 }} />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        {near ? "A zero or a pole lies on the circle, or nearly so: here the count jumps." : `Inside: ${Z} ${Z === 1 ? "zero" : "zeros"}, ${P} ${P === 1 ? "pole" : "poles"}. The image goes round 0 exactly ${Z} − ${P} = ${String(Z - P).replace("-", "−")} ${Math.abs(Z - P) === 1 ? "time" : "times"}.`} The dashed circle stands for ∞. Let the radius grow over the pole and watch.
      </Readout>
    </Viz>
  );
}
