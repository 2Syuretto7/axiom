"use client";

import { useState } from "react";
import { Dot, Label, Poly, type Pt, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const mul = (z: Pt, w: Pt): Pt => ({ x: z.x * w.x - z.y * w.y, y: z.x * w.y + z.y * w.x });
/** Two loops at 1 in the plane without 0: f goes round 0, g does not. */
const F = (s: number): Pt => ({ x: Math.cos(2 * Math.PI * s), y: Math.sin(2 * Math.PI * s) });
const G = (s: number): Pt => ({ x: 1 + 0.42 * (1 - Math.cos(2 * Math.PI * s)), y: 0.42 * Math.sin(2 * Math.PI * s) });
const S = 2.6;
/** f * g is moved to g * f: by the square f(s)g(t), or with two small squares that pass each other. */
export function LoopsCommute() {
  const [mode, setMode] = useState("group");
  const [k, setK] = useState(4);
  const u = k / 10;
  const road = (v: number): Pt => {
    const c = { x: 1 - u, y: u };
    return v < 0.5 ? { x: 2 * v * c.x, y: 2 * v * c.y } : { x: c.x + (2 * v - 1) * (1 - c.x), y: c.y + (2 * v - 1) * (1 - c.y) };
  };
  const vs = Array.from({ length: 241 }, (_, i) => i / 240);
  const put = (p: Pt): Pt => ({ x: 5.5 + 0.85 * p.x, y: 1.3 + 0.85 * p.y });
  const w = Math.PI * u;
  const box = (dir: number): Pt => ({ x: 1.3 - dir * 0.65 * Math.cos(w), y: 1.3 + dir * 0.65 * Math.sin(w) });
  const square = (c: Pt, r: number): Pt[] => [{ x: c.x - r, y: c.y - r }, { x: c.x + r, y: c.y - r }, { x: c.x + r, y: c.y + r }, { x: c.x - r, y: c.y + r }];
  return (
    <Viz label="from f * g to g * f">
      <Controls>
        <Choice label="picture" options={[{ value: "group", label: "topological group" }, { value: "small", label: "two small squares" }]} value={mode} onChange={setMode} />
        <Stepper label="time" value={k} min={0} max={10} onChange={setK} format={(v) => (v / 10).toFixed(1)} />
      </Controls>
      {mode === "group" ? (
        <Stage xmin={-0.4} xmax={8.2} ymin={-0.5} ymax={3} width={640} label="A road through the square and the loop that belongs to it">
          {(s) => (
            <>
              <Poly pts={[{ x: 0, y: 0 }, { x: S, y: 0 }, { x: S, y: S }, { x: 0, y: S }]} s={s} width={1.4} />
              <Label p={{ x: S / 2, y: -0.25 }} s={s} cls="tone-a">f</Label>
              <Label p={{ x: S + 0.2, y: S / 2 }} s={s} cls="tone-c">g</Label>
              <Label p={{ x: -0.2, y: S / 2 }} s={s} cls="tone-c">g</Label>
              <Label p={{ x: S / 2, y: S + 0.22 }} s={s} cls="tone-a">f</Label>
              <Trace pts={[0, 0.5, 1].map((v) => ({ x: S * road(v).x, y: S * road(v).y }))} s={s} width={3.6} />
              <Dot p={put({ x: 0, y: 0 })} s={s} name="0" />
              <Trace pts={vs.map((v) => put(F(v)))} s={s} cls="tone-a" width={1.2} />
              <Trace pts={vs.map((v) => put(G(v)))} s={s} cls="tone-c" width={1.2} />
              <Trace pts={vs.map((v) => { const p = road(v); return put(mul(F(p.x), G(p.y))); })} s={s} width={3.2} />
              <Dot p={put({ x: 1, y: 0 })} s={s} name="1" offset={{ x: -10, y: 14 }} />
            </>
          )}
        </Stage>
      ) : (
        <Stage xmin={-0.4} xmax={3} ymin={-0.3} ymax={2.9} width={360} label="Two small squares changing places inside a big one">
          {(s) => (
            <>
              <Poly pts={[{ x: 0, y: 0 }, { x: S, y: 0 }, { x: S, y: S }, { x: 0, y: S }]} s={s} width={1.6} />
              <Poly pts={square(box(1), 0.42)} s={s} cls="tone-a" fill="currentColor" opacity={0.3} width={1.6} />
              <Poly pts={square(box(-1), 0.42)} s={s} cls="tone-c" fill="currentColor" opacity={0.3} width={1.6} />
              <Label p={box(1)} s={s}>f</Label>
              <Label p={box(-1)} s={s}>g</Label>
              <Label p={{ x: 0.35, y: 2.35 }} s={s}>x₀</Label>
            </>
          )}
        </Stage>
      )}
      <Readout>{mode === "group" ? (k === 0 ? "The road goes first along f, then along g: the loop is f * g." : k === 10 ? "First g, then f: the loop is g * f." : k === 5 ? "The road is the diagonal: the loop is the product f(s)g(s) at each time." : "A road between the two. On the right you see the loop f(s)g(t) in the group of complex numbers without 0.") : k === 0 ? "f on the left and g on the right: the product f * g. Outside the small squares the map is constant." : k === 10 ? "They have changed places: g * f. On a line, for n = 1, they could not have passed each other." : "There is room to pass, above and below."}</Readout>
    </Viz>
  );
}
