"use client";

import { useState } from "react";
import { Circ, Handle, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Which pieces of a decomposition fit into an open set round one of them? */
export function DecompositionUsc() {
  const [kind, setKind] = useState("lines");
  const [q, setQ] = useState(0.6);
  const [w, setW] = useState(0.6);
  const lines = kind === "lines";
  const pieces = Array.from({ length: 41 }, (_, i) => (lines ? -2 + i / 10 : i / 16));
  const r0 = 1.2;
  const fits = (c: number) => (lines ? Math.abs(c) < 1e-9 : Math.abs(c - r0) < w / 2);
  const xs = Array.from({ length: 121 }, (_, i) => -2.6 + (5.2 * i) / 120);
  return (
    <Viz label="complete pieces inside an open set">
      <Controls>
        <Choice label="decomposition" options={[{ value: "lines", label: "vertical lines" }, { value: "circles", label: "circles round 0" }]} value={kind} onChange={(v) => { setKind(v); setQ(v === "lines" ? 0.6 : 1.4); }} />
        <Stepper label="width of U" value={w} min={0.2} max={1.4} step={0.2} onChange={setW} format={(n) => fmt(n, 1)} />
      </Controls>
      <Stage xmin={-2.6} xmax={2.6} ymin={-2.2} ymax={2.2} width={480} label="The open set U shaded, pieces inside it green, other pieces grey">
        {(s) => (
          <>
            {lines ? (
              <polygon points={[...xs.map((y) => ({ x: Math.min(3, w / Math.max(0.1, Math.abs(y))), y })), ...[...xs].reverse().map((y) => ({ x: -Math.min(3, w / Math.max(0.1, Math.abs(y))), y }))].map((p) => `${s.x(p.x)},${s.y(p.y)}`).join(" ")} fill="var(--link)" fillOpacity={0.16} />
            ) : (
              <circle cx={s.x(0)} cy={s.y(0)} r={r0 * s.k} fill="none" stroke="var(--link)" strokeOpacity={0.16} strokeWidth={w * s.k} />
            )}
            {pieces.map((c) => (lines ? <line key={c} x1={s.x(c)} x2={s.x(c)} y1={s.y(-2.2)} y2={s.y(2.2)} stroke={fits(c) ? "var(--success)" : "currentColor"} strokeWidth={fits(c) ? 4 : 0.5} /> : <circle key={c} cx={s.x(0)} cy={s.y(0)} r={c * s.k} fill="none" stroke={fits(c) ? "var(--success)" : "currentColor"} strokeWidth={fits(c) ? 1.8 : 0.5} />))}
            {lines ? <Seg a={{ x: q, y: -2.2 }} b={{ x: q, y: 2.2 }} s={s} cls="tone-c" width={3} /> : <Circ c={{ x: 0, y: 0 }} r={q} s={s} cls="tone-c" width={3} />}
            <Handle p={{ x: q, y: 0 }} s={s} name="D" onMove={(p) => setQ(p.x)} constrain={(p) => ({ x: lines ? p.x : Math.max(0, p.x), y: 0 })} step={0.1} />
          </>
        )}
      </Stage>
      <Readout>{lines ? `U is the region |xy| < ${fmt(w, 1)}, open, and it contains the line x = 0 completely. ${Math.abs(q) < 1e-9 ? "Your line is this line." : `Your line x = ${fmt(q, 2)} leaves U at height ${fmt(w / Math.abs(q), 1)}.`} No other line fits, however near it is to x = 0. So the decomposition is not upper semicontinuous.` : `U is a ring round the circle of radius 1.2. Your circle ${fits(q) ? "lies in U, and so do all circles near it" : "does not lie in U"}. All circles of nearly the same radius fit in. So the decomposition is upper semicontinuous.`}</Readout>
    </Viz>
  );
}
