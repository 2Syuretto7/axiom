"use client";

import { useState } from "react";
import { Handle, Poly, type Pt, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Tiles, made a little larger: how many meet at a point? */
export function BrickCover() {
  const [kind, setKind] = useState("squares");
  const [p, setP] = useState<Pt>({ x: 2.02, y: 2.03 });
  const [e, setE] = useState(3);
  const w = e * 0.03;
  const tiles = [-1, 0, 1, 2, 3, 4].flatMap((j) => [-1, 0, 1, 2, 3, 4].map((i) => ({ x: i + (kind === "bricks" && Math.abs(j) % 2 === 1 ? 0.5 : 0), y: j })));
  const over = (t: Pt) => p.x > t.x - w && p.x < t.x + 1 + w && p.y > t.y - w && p.y < t.y + 1 + w;
  const sq = (t: Pt, k: number) => [{ x: t.x - k, y: t.y - k }, { x: t.x + 1 + k, y: t.y - k }, { x: t.x + 1 + k, y: t.y + 1 + k }, { x: t.x - k, y: t.y + 1 + k }];
  const hit = tiles.filter(over);
  const clamp = (q: Pt): Pt => ({ x: Math.min(3.9, Math.max(0.1, q.x)), y: Math.min(3.9, Math.max(0.1, q.y)) });
  return (
    <Viz label="tiles that overlap a little">
      <Controls>
        <Choice label="tiling" options={[{ value: "squares", label: "squares side by side" }, { value: "bricks", label: "bricks, every second row shifted" }]} value={kind} onChange={(v) => { setKind(v); setP(v === "bricks" ? { x: 2.02, y: 2.03 } : { x: 2.02, y: 2.03 }); }} />
        <Stepper label="overlap" value={e} min={1} max={6} onChange={setE} format={(v) => (v * 0.03).toFixed(2)} />
      </Controls>
      <Stage xmin={0} xmax={4} ymin={0} ymax={4} width={420} label="A tiling of a square and a point">
        {(s) => (
          <>
            {tiles.map((t, i) => <Poly key={i} pts={sq(t, w)} s={s} cls={over(t) ? "tone-c" : "tone-a"} fill="currentColor" opacity={over(t) ? 0.3 : 0.12} width={1} />)}
            <Handle p={p} s={s} name="p" onMove={(q) => setP(clamp(q))} constrain={clamp} />
          </>
        )}
      </Stage>
      <Readout>{`p lies in ${hit.length} tile${hit.length > 1 ? "s" : ""}. ${kind === "squares" ? "At the corners four tiles meet." : "Nowhere do more than three tiles meet."}`}</Readout>
    </Viz>
  );
}
