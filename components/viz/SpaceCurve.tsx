"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { Arrow3, SpaceView, type P3 } from "./space";

type Key = "helix" | "ellhelix" | "conical" | "coaster" | "slinky" | "cubic" | "viviani";

const CURVES: Record<Key, { label: string; formula: string; r: (t: number) => P3; t0: number; t1: number; R: number; note: string }> = {
  helix: { label: "helix", formula: "⟨2 cos t, 2 sin t, t/2⟩", r: (t) => [2 * Math.cos(t), 2 * Math.sin(t), t / 2], t0: 0, t1: 4 * Math.PI, R: 4, note: "Its shadow on the floor is the circle of radius 2; the height rises steadily, by π per turn." },
  ellhelix: { label: "elliptical helix", formula: "⟨3 cos t, 1.5 sin t, t/3⟩", r: (t) => [3 * Math.cos(t), 1.5 * Math.sin(t), t / 3 - 2], t0: 0, t1: 4 * Math.PI, R: 4, note: "(Shifted down by 2 to fit.) The shadow is an ellipse instead of a circle." },
  conical: { label: "conical spiral", formula: "⟨3e^(−t/4) cos t, 3e^(−t/4) sin t, 3 − 3e^(−t/4)⟩", r: (t) => { const e = Math.exp(-t / 4); return [3 * e * Math.cos(t), 3 * e * Math.sin(t), 3 - 3 * e]; }, t0: 0, t1: 6 * Math.PI, R: 4, note: "It winds inward and upward on the cone z = 3 − r, approaching (0, 0, 3) as t → ∞ but never reaching it." },
  coaster: { label: "roller coaster", formula: "⟨3 cos t, 3 sin t, sin 2t⟩", r: (t) => [3 * Math.cos(t), 3 * Math.sin(t), Math.sin(2 * t)], t0: 0, t1: 2 * Math.PI, R: 4, note: "The shadow is a circle; the height goes up and down twice per lap, with peaks at t = π/4 and 5π/4." },
  slinky: { label: "slinky (toroidal spiral)", formula: "⟨(3 + 0.6 cos 12t) cos t, (3 + 0.6 cos 12t) sin t, 0.6 sin 12t⟩", r: (t) => { const w = 3 + 0.6 * Math.cos(12 * t); return [w * Math.cos(t), w * Math.sin(t), 0.6 * Math.sin(12 * t)]; }, t0: 0, t1: 2 * Math.PI, R: 4, note: "Twelve small circles per lap, carried round a big circle: a spring bent into a ring, lying on a torus." },
  cubic: { label: "twisted cubic", formula: "⟨t, t², t³⟩", r: (t) => [t, t * t, t * t * t], t0: -1.5, t1: 1.5, R: 3.5, note: "Its shadows are a parabola (on the xy-plane), a cubic (on xz) and a semicubical curve (on yz)." },
  viviani: { label: "Viviani's curve", formula: "⟨1 + cos t, sin t, 2 sin(t/2)⟩", r: (t) => [1 + Math.cos(t), Math.sin(t), 2 * Math.sin(t / 2)], t0: 0, t1: 4 * Math.PI, R: 3, note: "Where the cylinder (x − 1)² + y² = 1 meets the sphere x² + y² + z² = 4: a figure of eight crossing itself at (2, 0, 0)." },
};

/** A space curve as the path traced by the tip of a position vector r(t), with its shadow on the xy-plane. */
export function SpaceCurve() {
  const [key, setKey] = useState<Key>("helix");
  const [frac, setFrac] = useState(40);
  const [shadow, setShadow] = useState(1);
  const c = CURVES[key];
  const t = c.t0 + ((c.t1 - c.t0) * frac) / 100;
  const P = c.r(t);
  const N = 400;
  const full: P3[] = [];
  const done: P3[] = [];
  for (let i = 0; i <= N; i++) {
    const s = c.t0 + ((c.t1 - c.t0) * i) / N;
    const q = c.r(s);
    full.push(q);
    if (s <= t + 1e-9) done.push(q);
  }
  const flat = (ps: P3[]): P3[] => ps.map((q) => [q[0], q[1], 0]);
  return (
    <Viz label="Space curves">
      <Controls>
        <Choice label="curve" value={key} onChange={(v) => { setKey(v as Key); setFrac(40); }} options={(Object.keys(CURVES) as Key[]).map((k) => ({ value: k, label: CURVES[k].label }))} />
        <Stepper label="t" value={frac} min={0} max={100} step={2} onChange={setFrac} format={() => fmt(t, 3)} />
        <Stepper label="shadow" value={shadow} min={0} max={1} onChange={setShadow} format={(v) => (v ? "shown" : "hidden")} />
      </Controls>
      <p className="mono-line">
        r(t) = {c.formula} · <span className="hot">r({fmt(t, 3)}) = ⟨{P.map((x) => fmt(x, 3)).join(", ")}⟩</span>
      </p>
      <SpaceView R={c.R} label={`The ${c.label} r(t) = ${c.formula}, with the position vector at t = ${fmt(t, 3)}.`}>
        {(p) => {
          const a = p.at(P);
          return (
            <>
              {shadow ? <path d={p.path(flat(full))} fill="none" stroke="currentColor" opacity={0.22} strokeDasharray="3 3" /> : null}
              {shadow ? <path d={p.path([P, [P[0], P[1], 0]])} stroke="currentColor" opacity={0.4} strokeDasharray="2 3" /> : null}
              <path d={p.path(full)} fill="none" stroke="var(--link)" strokeWidth={1.4} opacity={0.35} />
              <path d={p.path(done)} fill="none" stroke="var(--link)" strokeWidth={2.6} />
              <Arrow3 p={p} a={[0, 0, 0]} b={P} color="var(--error)" width={2} />
              <circle cx={a.x} cy={a.y} r={4.5} fill="var(--error)" />
            </>
          );
        }}
      </SpaceView>
      <Readout>{`Red: the position vector r(t), drawn from the origin. As t increases its tip traces the curve; the dark part is what has been traced so far, which also shows the orientation. ${shadow ? "Dashed: the shadow of the curve on the xy-plane, the plane curve ⟨x(t), y(t)⟩. " : ""}${c.note}`}</Readout>
    </Viz>
  );
}
