"use client";

import { useRef, useState } from "react";
import { Arrow, by, type C, c, Curve, minus, Paint, plus, polar, sample, times } from "./complex";
import { type GeoScale, Handle, Label, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const LOOPS: Record<string, { f: (t: number) => C; label: string }> = {
  a: { f: (t) => plus(polar(1.5, 2 * t), polar(0.9, -t)), label: "trefoil" },
  b: { f: (t) => c(2.2 * Math.sin(t), 1.5 * Math.sin(2 * t)), label: "eight" },
  c: { f: (t) => times(c(0.55 + 0.5 * Math.cos(5 * t) + 1, 0), polar(1, 2 * t)), label: "tangle" },
};

/** Winding numbers of a loop, chosen or drawn by hand. */
export function WindingDraw() {
  const [k, setK] = useState("a");
  const [mine, setMine] = useState<C[]>([]);
  const [a, setA] = useState<C>(c(0.2, 0.3));
  const [ang, setAng] = useState(20);
  const pen = useRef(false);
  const pts = k === "z" ? mine : sample(LOOPS[k].f, 0, 2 * Math.PI, 260);
  const wind = (q: C) => {
    let n = 0;
    for (let j = 0; j < pts.length; j++) {
      const u = pts[j];
      const v = pts[(j + 1) % pts.length];
      const side = (v.x - u.x) * (q.y - u.y) - (q.x - u.x) * (v.y - u.y);
      if (u.y <= q.y && v.y > q.y && side > 0) n++;
      if (u.y > q.y && v.y <= q.y && side < 0) n--;
    }
    return n;
  };
  const d = polar(1, (ang * Math.PI) / 180);
  const hits: { p: C; up: number }[] = [];
  pts.forEach((u, j) => {
    const v = pts[(j + 1) % pts.length];
    const e = minus(v, u);
    const det = d.x * -e.y + d.y * e.x;
    if (Math.abs(det) < 1e-12) return;
    const w = minus(u, a);
    const t = (w.x * -e.y + w.y * e.x) / det;
    const r = (d.x * w.y - d.y * w.x) / det;
    if (t > 0 && r >= 0 && r < 1) hits.push({ p: plus(a, by(d, t)), up: Math.sign(d.x * e.y - d.y * e.x) });
  });
  const n = wind(a);
  const INK = [[60, 90, 200], [120, 160, 230], [255, 255, 255], [250, 210, 150], [240, 160, 90], [220, 110, 70]];
  const where = (e: { currentTarget: SVGRectElement; clientX: number; clientY: number }, s: GeoScale) => {
    const m = e.currentTarget.getScreenCTM();
    if (!m) return c(0);
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return s.fromPx(q.x, q.y);
  };
  return (
    <Viz label="how often does the loop go round a?">
      <Controls>
        <Choice label="loop" options={[...Object.entries(LOOPS).map(([value, o]) => ({ value, label: o.label })), { value: "z", label: "draw your own" }]} value={k} onChange={setK} />
        <Stepper label="ray" value={ang} min={0} max={350} step={10} onChange={setAng} format={(v) => `${v}°`} />
      </Controls>
      <Stage xmin={-3.2} xmax={3.2} ymin={-2.6} ymax={2.6} label="A loop with coloured regions, a point and a ray">
        {(s) => (
          <>
            <Paint s={s} n={150} at={(q) => INK[Math.max(0, Math.min(5, wind(q) + 2))]} />
            <Curve pts={pts} s={s} closed={!pen.current} width={2.4} />
            {k !== "z" ? [0.05, 0.4, 0.75].map((t) => <Arrow key={t} a={LOOPS[k].f(2 * Math.PI * t)} b={LOOPS[k].f(2 * Math.PI * t + 0.09)} s={s} width={2.4} />) : pts.length > 12 ? <Arrow a={pts[8]} b={pts[12]} s={s} width={2.4} /> : null}
            {k === "z" ? (
              <rect x={0} y={0} width={480} height={390} fill="transparent" style={{ cursor: "crosshair", touchAction: "none" }}
                onPointerDown={(e) => { pen.current = true; e.currentTarget.setPointerCapture(e.pointerId); setMine([where(e, s)]); }}
                onPointerMove={(e) => { if (pen.current) { const q = where(e, s); setMine((m) => [...m, q]); } }}
                onPointerUp={() => { pen.current = false; setMine((m) => [...m]); }} />
            ) : null}
            <Seg a={a} b={plus(a, by(d, 9))} s={s} width={1.4} dash="5 4" />
            {hits.map((h, j) => <Label key={j} p={h.p} s={s} dy={-6} dx={8}>{h.up > 0 ? "+" : "−"}</Label>)}
            {hits.map((h, j) => <circle key={`c${j}`} cx={s.x(h.p.x)} cy={s.y(h.p.y)} r={4} fill={h.up > 0 ? "var(--success)" : "var(--error)"} />)}
            <Handle p={a} s={s} name="a" onMove={setA} />
          </>
        )}
      </Stage>
      <Readout>
        {k === "z" && mine.length < 5 ? "Press and draw a loop. It is closed when you let go." : `The loop goes round a ${n} ${Math.abs(n) === 1 ? "time" : "times"}${n < 0 ? " (minus means clockwise)" : ""}. The ray meets it ${hits.length} times: ${hits.filter((h) => h.up > 0).length} from right to left (+), ${hits.filter((h) => h.up < 0).length} from left to right (−), and the difference is ${n}.`.replace(/-/g, "−")}
      </Readout>
    </Viz>
  );
}
