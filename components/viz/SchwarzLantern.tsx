"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";

/** Munkres section 22 (exercise 4 and the remark before it) and Hubbard section 5.3: inscribed polyhedra need not approximate area. The Schwarz lantern inscribes 2nm triangles in a cylinder of radius 1 and height 1; when m grows much faster than n², their total area grows without bound, although the cylinder's area is 2π. Tangent parallelograms, which define V(Dα), give 2π for every grid. */
export function SchwarzLantern() {
  const [n, setN] = useState(6);
  const [m, setM] = useState(4);
  const c = 1 - Math.cos(Math.PI / n);
  const lantern = 2 * n * Math.sin(Math.PI / n) * Math.sqrt(1 + m * m * c * c);
  const shown = Math.min(m, Math.max(1, Math.floor(1200 / n)));
  const pt = (layer: number, k: number): P3 => {
    const ang = ((2 * k + (layer % 2)) * Math.PI) / n;
    return [Math.cos(ang), Math.sin(ang), -0.5 + layer / shown];
  };
  const lines: P3[][] = [];
  for (let L = 0; L <= shown; L++) lines.push(Array.from({ length: n + 1 }, (_, k) => pt(L, k)));
  for (let L = 0; L < shown; L++) {
    const zig: P3[] = [];
    for (let k = 0; k <= n; k++) {
      zig.push(pt(L, k), pt(L + 1, k + (L % 2)));
    }
    lines.push(zig);
  }
  return (
    <Viz label="Inscribed triangles in a cylinder">
      <Controls>
        <Stepper label="n, vertices round each circle" value={n} min={3} max={40} step={1} onChange={setN} />
        <Stepper label="m, layers" value={m} min={1} max={400} step={1} onChange={setM} />
      </Controls>
      <SpaceView R={1.3} initialTilt={25} label={`A polyhedron with ${2 * n * m} triangles inscribed in a cylinder of radius 1 and height 1${shown < m ? `, drawn with ${shown} of its ${m} layers` : ""}.`}>
        {(pr) => (
          <>
            {lines.map((l, i) => (
              <path key={i} d={pr.path(l)} fill="none" stroke="var(--link)" strokeOpacity={0.6} strokeWidth={1} />
            ))}
          </>
        )}
      </SpaceView>
      <Readout>
        {`Total area of the ${2 * n * m} triangles: 2n·sin(π/n)·√(1 + m²(1 − cos(π/n))²) = ${fmt(lantern, 4)}. The cylinder's area, ∫V(Dα) over [0, 2π] × [0, 1] with α(θ, z) = (cos θ, sin θ, z), is 2π = 6.2832. ${m * c > 1 ? "Here m(1 − cos(π/n)) exceeds 1: the triangles are nearly perpendicular to the surface, folded like an accordion, and their area is far too large even though every vertex lies on the cylinder." : "Here m(1 − cos(π/n)) is small, so the triangles nearly lie along the surface and their area is close to 2π."}${shown < m ? ` (Only ${shown} layers are drawn.)` : ""}`}
      </Readout>
    </Viz>
  );
}
