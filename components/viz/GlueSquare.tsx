"use client";

import { useState } from "react";
import { Dot, type GeoScale, Poly, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const SURFACES = {
  cylinder: { label: "cylinder", side: 1, top: 0 },
  mobius: { label: "Möbius strip", side: -1, top: 0 },
  torus: { label: "torus", side: 1, top: 1 },
  klein: { label: "Klein bottle", side: -1, top: 1 },
  plane: { label: "projective plane", side: -1, top: -1 },
} as const;
type Surface = keyof typeof SURFACES;
type Walker = { x: number; y: number; h: number; v: number; seen: string[] };
const HOME: Walker = { x: 0.3, y: 0.35, h: 1, v: 1, seen: [] };
/** A flag carried about on a square with glued sides: it may come home as its own mirror image. */
export function GlueSquare() {
  const [kind, setKind] = useState<Surface>("mobius");
  const [w, setW] = useState<Walker>(HOME);
  const { side, top } = SURFACES[kind];
  const go = (dx: number, dy: number) => {
    let { x, y, h, v } = w;
    const seen = [...w.seen];
    x = Math.round((x + dx) * 100) / 100;
    y = Math.round((y + dy) * 100) / 100;
    if (x < 0 || x > 1) {
      x = Math.round((x - Math.sign(dx)) * 100) / 100;
      if (side === -1) {
        y = Math.round((1 - y) * 100) / 100;
        v = -v;
      }
      seen.push(dx > 0 ? "right" : "left");
    }
    if (y < 0 || y > 1) {
      if (top === 0) return;
      y = Math.round((y - Math.sign(dy)) * 100) / 100;
      if (top === -1) {
        x = Math.round((1 - x) * 100) / 100;
        h = -h;
      }
      seen.push(dy > 0 ? "top" : "bottom");
    }
    setW({ x, y, h, v, seen: seen.slice(-6) });
  };
  const mirrored = w.h * w.v < 0;
  const P = (p: Pt, s: GeoScale) => `${s.x(p.x)},${s.y(p.y)}`;
  const flag: Pt[] = [[0, -0.09], [0, 0.09], [0.12, 0.09], [0.12, 0.03], [0, 0.03]].map(([a, b]) => ({ x: w.x + a * w.h, y: w.y + b * w.v }));
  const arrow = (a: Pt, b: Pt, s: GeoScale, cls: string) => {
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const u = { x: Math.sign(b.x - a.x) * 0.045, y: Math.sign(b.y - a.y) * 0.045 };
    return (
      <g className={cls}>
        <Seg a={a} b={b} s={s} width={3.5} />
        <polygon fill="currentColor" points={[{ x: m.x + u.x, y: m.y + u.y }, { x: m.x - u.x + u.y, y: m.y - u.y - u.x }, { x: m.x - u.x - u.y, y: m.y - u.y + u.x }].map((p) => P(p, s)).join(" ")} />
      </g>
    );
  };
  const c = (x: number, y: number): Pt => ({ x, y });
  return (
    <Viz label="walking off the edge">
      <Controls><Choice label="surface" options={(Object.keys(SURFACES) as Surface[]).map((v) => ({ value: v, label: SURFACES[v].label }))} value={kind} onChange={(v) => { setKind(v); setW(HOME); }} /></Controls>
      <Stage xmin={-0.15} xmax={1.15} ymin={-0.12} ymax={1.12} width={360} label="Square with glued sides and a flag">
        {(s) => (
          <>
            <Poly pts={[c(0, 0), c(1, 0), c(1, 1), c(0, 1)]} s={s} fill="currentColor" opacity={0.04} width={1} />
            {arrow(c(0, 0), c(0, 1), s, "tone-a")}
            {side === 1 ? arrow(c(1, 0), c(1, 1), s, "tone-a") : arrow(c(1, 1), c(1, 0), s, "tone-a")}
            {top !== 0 ? arrow(c(0, 0), c(1, 0), s, "tone-c") : null}
            {top !== 0 ? (top === 1 ? arrow(c(0, 1), c(1, 1), s, "tone-c") : arrow(c(1, 1), c(0, 1), s, "tone-c")) : null}
            <polygon points={flag.map((p) => P(p, s)).join(" ")} fill="currentColor" fillOpacity={mirrored ? 0.7 : 0.25} stroke="currentColor" strokeWidth={2} />
            <Dot p={{ x: w.x, y: w.y }} s={s} />
          </>
        )}
      </Stage>
      <Controls>
        {([["left", -0.2, 0], ["right", 0.2, 0], ["down", 0, -0.2], ["up", 0, 0.2]] as const).map(([n, dx, dy]) => (
          <button key={n} type="button" className="choice-option" onClick={() => go(dx, dy)}>{n}</button>
        ))}
        <button type="button" className="choice-option" onClick={() => setW(HOME)}>start again</button>
      </Controls>
      <Readout>
        {w.seen.length ? `Sides crossed: ${w.seen.join(", ")}. ` : "Walk off a side and see where you come in. "}
        {mirrored ? "The flag is now the mirror image of the flag you started with: this surface has a path that reverses orientation, so it has no consistent left and right." : side === 1 && top >= 0 ? "Whatever you do here, the flag never turns into its mirror image: the surface is orientable." : "The flag is not mirrored at the moment. Cross a side whose arrows run in opposite directions."}
        {top === 0 ? " The top and the bottom are not glued: they are the boundary." : ""}
      </Readout>
    </Viz>
  );
}
