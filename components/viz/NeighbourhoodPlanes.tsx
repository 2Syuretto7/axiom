"use client";

import { useState } from "react";
import { Handle, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const PLANES = { usual: "usual plane", moore: "Moore plane", slotted: "slotted plane", radial: "radial plane" } as const;
type Plane = keyof typeof PLANES;
/** One point, one basic neighbourhood, four different topologies. */
export function NeighbourhoodPlanes() {
  const [kind, setKind] = useState<Plane>("moore");
  const [p, setP] = useState<Pt>({ x: 0, y: 0 });
  const [r, setR] = useState(0.8);
  const [lines, setLines] = useState(3);
  const moore = kind === "moore";
  const y = moore && p.y < 0.12 ? 0 : p.y;
  const q = { x: p.x, y };
  const onAxis = moore && y === 0;
  const rr = moore && !onAxis ? Math.min(r, y) : r;
  const star = Array.from({ length: 180 }, (_, i) => {
    const a = (i * Math.PI) / 90;
    const reach = i % 90 === 0 ? 1 : 0.25 + 0.75 * Math.abs(Math.sin(a)) ** 0.6 * (0.7 + 0.3 * Math.cos(7 * a));
    return { x: q.x + r * reach * Math.cos(a), y: q.y + r * reach * Math.sin(a) };
  });
  const text = {
    usual: "A disc round p, as in every metric space.",
    moore: onAxis ? "p lies on the axis. Its neighbourhood is p together with an open disc that touches the axis at p. It contains no other point of the axis, however large it is." : "p lies above the axis. Its neighbourhoods are the usual small discs. Move p down to the axis.",
    slotted: `A disc from which ${lines} line${lines > 1 ? "s" : ""} through p ${lines > 1 ? "have" : "has"} been removed; p itself stays. A sequence that comes in along one of these lines does not converge to p.`,
    radial: "In every direction the set contains a segment from p, but the length may depend on the direction as wildly as you like. So no round disc needs to fit inside.",
  }[kind];
  return (
    <Viz label="what does near mean here?">
      <Controls>
        <Choice label="space" options={(Object.keys(PLANES) as Plane[]).map((v) => ({ value: v, label: PLANES[v] }))} value={kind} onChange={(v) => { setKind(v); if (v === "moore" && p.y < 0) setP({ x: p.x, y: 0 }); }} />
        <Stepper label="size" value={r} min={0.2} max={1.4} step={0.2} onChange={setR} format={(n) => fmt(n, 1)} />
        {kind === "slotted" ? <Stepper label="lines" value={lines} min={1} max={9} onChange={setLines} /> : null}
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={moore ? -0.5 : -2} ymax={moore ? 3 : 2} width={520} label={`Basic neighbourhood of a point in the ${PLANES[kind]}`}>
        {(s) => (
          <>
            {moore ? <Seg a={{ x: -3, y: 0 }} b={{ x: 3, y: 0 }} s={s} width={2.5} /> : null}
            {kind === "radial" ? (
              <polygon points={star.map((t) => `${s.x(t.x)},${s.y(t.y)}`).join(" ")} fill="var(--link)" fillOpacity={0.25} stroke="var(--link)" strokeDasharray="4 4" />
            ) : (
              <circle cx={s.x(q.x)} cy={s.y(onAxis ? r : q.y)} r={rr * s.k} fill="var(--link)" fillOpacity={0.25} stroke="var(--link)" strokeDasharray="4 4" />
            )}
            {kind === "slotted" ? Array.from({ length: lines }, (_, i) => {
              const a = (Math.PI * (i + 0.3)) / lines;
              const d = { x: r * Math.cos(a), y: r * Math.sin(a) };
              return <line key={i} x1={s.x(q.x - d.x)} y1={s.y(q.y - d.y)} x2={s.x(q.x + d.x)} y2={s.y(q.y + d.y)} stroke="var(--canvas)" strokeWidth={4} />;
            }) : null}
            <Handle p={q} s={s} name="p" onMove={setP} constrain={(t) => ({ x: Math.max(-2.6, Math.min(2.6, t.x)), y: moore ? Math.max(0, Math.min(2.6, t.y)) : Math.max(-1.6, Math.min(1.6, t.y)) })} />
          </>
        )}
      </Stage>
      <Readout>{text}</Readout>
    </Viz>
  );
}
