"use client";

import { useState } from "react";
import { abs, arg, Arrow, by, type C, c, conj, Curve, I, minus, over, Pair, plus, polar, sample, sqrt, times } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Pre = { p: C; v: number };
const FM: Record<string, { h: (z: C) => C; pre: (p: C) => Pre[]; label: string }> = {
  a: { h: (z) => c(z.x, Math.abs(z.y)), pre: (p) => (p.y > 0.03 ? [{ p, v: 1 }, { p: conj(p), v: -1 }] : p.y > -0.03 ? [{ p: c(p.x), v: 0 }] : []), label: "fold" },
  b: { h: (z) => times(z, z), pre: (p) => (abs(p) < 0.03 ? [{ p: c(0), v: 2 }] : [{ p: sqrt(p), v: 1 }, { p: by(sqrt(p), -1), v: 1 }]), label: "z²" },
  c: { h: (z) => conj(times(z, z)), pre: (p) => (abs(p) < 0.03 ? [{ p: c(0), v: -2 }] : [{ p: sqrt(conj(p)), v: -1 }, { p: by(sqrt(conj(p)), -1), v: -1 }]), label: "z̄²" },
  d: {
    h: (z) => times(z, minus(conj(z), I)),
    pre: (p) => {
      const d = 0.25 - p.y * p.y + p.x;
      if (d < -0.02) return [];
      if (d < 0.02) return [{ p: c(-p.y, -0.5), v: 0 }];
      return [{ p: c(-p.y, -0.5 + Math.sqrt(d)), v: 1 }, { p: c(-p.y, -0.5 - Math.sqrt(d)), v: -1 }];
    },
    label: "z(z̄ − i)",
  },
};

/** Preimages counted with sign, against the winding number of the image of a circle. */
export function FoldMap() {
  const [k, setK] = useState("a");
  const [p, setP] = useState<C>(c(0.4, 0.6));
  const [m, setM] = useState<C>(c(0, 0));
  const [r, setR] = useState(1.3);
  const { h, pre } = FM[k];
  const ps = pre(p);
  const inside = ps.filter((q) => abs(minus(q.p, m)) < r);
  const ring = sample((t) => plus(m, polar(r, t)), 0, 2 * Math.PI, 720);
  const im = ring.map(h);
  let turn = 0;
  for (let j = 1; j < im.length; j++) turn += arg(over(minus(im[j], p), minus(im[j - 1], p)));
  const n = Math.round(turn / (2 * Math.PI));
  const near = im.some((q) => abs(minus(q, p)) < 0.03);
  const sg = (v: number) => (v > 0 ? `+${v}` : String(v).replace("-", "−"));
  return (
    <Viz label="counting preimages with sign">
      <Controls>
        <Choice label="map" options={Object.entries(FM).map(([value, o]) => ({ value, label: o.label }))} value={k} onChange={setK} />
        <Stepper label="radius of Γ" value={r} min={0.2} max={2} step={0.1} onChange={setR} format={(v) => v.toFixed(1)} />
      </Controls>
      <Pair names={["z, with Γ", "h(z), with h(Γ)"]}
        left={
          <Stage xmin={-2.4} xmax={2.4} ymin={-2.4} ymax={2.4} width={380} label="The loop and the preimages of p" axes>
            {(s) => (
              <>
                <Curve pts={ring} s={s} cls="tone-a" width={2.4} />
                <Arrow a={ring[90]} b={ring[96]} s={s} cls="tone-a" width={2.4} />
                {ps.map((q, j) => <Dot key={j} p={q.p} s={s} name={sg(q.v)} cls={q.v > 0 ? "tone-b" : "tone-c"} />)}
                <Handle p={m} s={s} name="Γ" onMove={setM} labelOffset={{ x: -12, y: 18 }} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-3} xmax={3} ymin={-3} ymax={3} width={380} label="The image of the loop and the point p" axes>
            {(s) => (
              <>
                <Curve pts={im} s={s} cls="tone-a" width={2.4} />
                {[60, 240, 420, 600].map((j) => <Arrow key={j} a={im[j]} b={im[j + 7]} s={s} cls="tone-a" width={2.4} />)}
                <Handle p={p} s={s} name="p" onMove={setP} />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        {near ? "p lies on the image curve: move it a little." : `The image goes round p ${sg(n).replace("+", "")} ${Math.abs(n) === 1 ? "time" : "times"}. Preimages inside Γ: ${inside.length ? inside.map((q) => sg(q.v)).join(" and ") : "none"}.`} {k === "b" ? "For a holomorphic map every sign is plus." : k === "a" ? "The two layers of the fold count +1 and −1. Let p sink to the crease: they meet and cancel." : k === "c" ? "A reflection makes every sign minus." : "Both signs occur. Where they meet, the map has a fold."}
      </Readout>
    </Viz>
  );
}
