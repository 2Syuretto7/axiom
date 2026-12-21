"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { Arrow3, SpaceView, type P3 } from "./space";

type Key = "mobius" | "cylinder";
const deg = Math.PI / 180;
const SURF: Record<Key, { name: string; g: (u: number, v: number) => P3; gu: (u: number) => P3; gv: (u: number) => P3 }> = {
  mobius: {
    name: "Möbius band",
    g: (u, v) => [(1 + v * Math.cos(u / 2)) * Math.cos(u), (1 + v * Math.cos(u / 2)) * Math.sin(u), v * Math.sin(u / 2)],
    gu: (u) => [-Math.sin(u), Math.cos(u), 0],
    gv: (u) => [Math.cos(u / 2) * Math.cos(u), Math.cos(u / 2) * Math.sin(u), Math.sin(u / 2)],
  },
  cylinder: {
    name: "cylinder",
    g: (u, v) => [Math.cos(u), Math.sin(u), v],
    gu: (u) => [-Math.sin(u), Math.cos(u), 0],
    gv: () => [0, 0, 1],
  },
};
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: P3): P3 => { const n = Math.hypot(...a); return [a[0] / n, a[1] / n, a[2] / n]; };

/** Munkres section 34 (Example 2): a 2-manifold in R³ is orientable exactly when it has a continuous unit normal field. Carrying the normal α_u × α_v once round the centre circle of the cylinder brings it back unchanged; on the Möbius band it comes back reversed, so no continuous unit normal, and no orientation, exists. */
export function MobiusNormal() {
  const [key, setKey] = useState<Key>("mobius");
  const [t, setT] = useState(90);
  const S = SURF[key];
  const u = t * deg;
  const n0 = unit(cross(S.gu(0), S.gv(0)));
  const n = unit(cross(S.gu(u), S.gv(u)));
  const p = S.g(u, 0);
  const mesh: P3[][] = [];
  for (let i = 0; i <= 4; i++) mesh.push(Array.from({ length: 97 }, (_, j) => S.g((j * 2 * Math.PI) / 96, -0.4 + 0.2 * i)));
  for (let j = 0; j < 36; j++) mesh.push([S.g((j * 2 * Math.PI) / 36, -0.4), S.g((j * 2 * Math.PI) / 36, 0.4)]);
  const trail: P3[] = Array.from({ length: Math.max(2, Math.round(t / 5) + 1) }, (_, j) => S.g((j * u) / Math.max(1, Math.round(t / 5)), 0));
  const back = t === 360;
  return (
    <Viz label="Carrying a normal vector round a band">
      <Controls>
        <Choice<Key> label="Surface" value={key} onChange={setKey} options={(Object.keys(SURF) as Key[]).map((k) => ({ value: k, label: SURF[k].name }))} />
        <Stepper label="distance round, u" value={t} min={0} max={360} step={15} onChange={setT} format={(x) => `${x}°`} />
      </Controls>
      <SpaceView R={1.6} initialTilt={35} label={`The ${S.name} with the normal vector at the point u = ${t} degrees on its centre circle, and the path travelled so far.`}>
        {(pr) => (
          <>
            {mesh.map((l, i) => (
              <path key={i} d={pr.path(l)} fill="none" stroke="currentColor" opacity={0.25} />
            ))}
            <path d={pr.path(trail)} fill="none" stroke="var(--link)" strokeWidth={3} />
            <Arrow3 p={pr} a={S.g(0, 0)} b={[S.g(0, 0)[0] + 0.6 * n0[0], S.g(0, 0)[1] + 0.6 * n0[1], S.g(0, 0)[2] + 0.6 * n0[2]]} color="var(--success)" dash="4 3" />
            <Arrow3 p={pr} a={p} b={[p[0] + 0.6 * n[0], p[1] + 0.6 * n[1], p[2] + 0.6 * n[2]]} color="var(--error)" />
          </>
        )}
      </SpaceView>
      <Readout>
        {`Normal at the start (dashed): (${n0.map((x) => fmt(x, 2)).join(", ")}). Normal after travelling ${t}° round: (${n.map((x) => fmt(x, 2)).join(", ")}). ${back ? (key === "mobius" ? "Back at the starting point, the normal has turned into its negative. A continuous unit normal field would have to equal both, so the Möbius band has none: it is not orientable." : "Back at the starting point, the normal is unchanged: the cylinder has a continuous unit normal field, and is orientable.") : "Keep going to 360° to return to the starting point."}`}
      </Readout>
    </Viz>
  );
}
