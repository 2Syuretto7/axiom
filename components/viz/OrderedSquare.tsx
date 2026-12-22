"use client";

import { useState } from "react";
import { Handle, Poly, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Neighbourhoods in the unit square with the dictionary order. */
export function OrderedSquare() {
  const [p, setP] = useState<Pt>({ x: 0.5, y: 0 });
  const [e, setE] = useState(0.2);
  const y = p.y < 0.04 ? 0 : p.y > 0.96 ? 1 : p.y;
  const x = p.x < 0.03 ? 0 : p.x > 0.97 ? 1 : p.x;
  const lo = Math.max(0, y - e);
  const hi = Math.min(1, y + e);
  const strip = y === 0 && x > 0 ? [Math.max(0, x - e), x] : y === 1 && x < 1 ? [x, Math.min(1, x + e)] : null;
  return (
    <Viz label="the square as one thread">
      <Controls><Stepper label="size" value={e} min={0.05} max={0.4} step={0.05} onChange={setE} format={(n) => fmt(n, 2)} /></Controls>
      <Stage xmin={-0.12} xmax={1.12} ymin={-0.12} ymax={1.12} width={400} label="Unit square with a basic neighbourhood in the order topology">
        {(s) => (
          <>
            {Array.from({ length: 41 }, (_, i) => <line key={i} x1={s.x(i / 40)} x2={s.x(i / 40)} y1={s.y(0)} y2={s.y(1)} stroke="currentColor" opacity={0.12} />)}
            <Poly pts={[{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]} s={s} width={1.2} />
            {strip ? <rect x={s.x(strip[0])} y={s.y(1)} width={(strip[1] - strip[0]) * s.k} height={s.k} fill="var(--link)" fillOpacity={0.25} stroke="var(--link)" strokeDasharray="4 4" /> : null}
            <Seg a={{ x, y: lo }} b={{ x, y: hi }} s={s} cls="tone-a" width={5} />
            <Handle p={{ x, y }} s={s} name="p" onMove={setP} step={0.05} snap={0.01} constrain={(q) => ({ x: Math.max(0, Math.min(1, q.x)), y: Math.max(0, Math.min(1, q.y)) })} />
          </>
        )}
      </Stage>
      <Readout>
        p = ({fmt(x, 2)}, {fmt(y, 2)}). {strip ? y === 0 ? "Just before p in the order come the tops of the lines on its left. So every neighbourhood of p contains a whole strip on the left, besides a short piece upwards." : "Just after p in the order come the bottoms of the lines on its right. So every neighbourhood of p contains a whole strip on the right, besides a short piece downwards." : (x === 0 && y === 0) || (x === 1 && y === 1) ? "This is the first or the last point of the whole square. Its small neighbourhoods stay on its own vertical line." : "Inside a vertical line the neighbourhoods are short vertical intervals. They contain no point of any other line. Move p to the top or to the bottom."}
      </Readout>
    </Viz>
  );
}
