"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";

type Sys = "cyl" | "sph";

const sph = (rho: number, phi: number, th: number): P3 => [rho * Math.sin(phi) * Math.cos(th), rho * Math.sin(phi) * Math.sin(th), rho * Math.cos(phi)];
const cyl = (r: number, th: number, z: number): P3 => [r * Math.cos(th), r * Math.sin(th), z];

/** The volume of a small coordinate box: r Δr Δθ Δz in cylindrical coordinates, ρ² sin φ Δρ Δφ Δθ in spherical. */
export function VolumeElement() {
  const [sys, setSys] = useState<Sys>("sph");
  const [a, setA] = useState(1.4);
  const [phiDeg, setPhiDeg] = useState(60);
  const [thDeg, setThDeg] = useState(30);
  const [d, setD] = useState(0.4);
  const rad = (x: number) => (x * Math.PI) / 180;
  const dAng = d * 0.5;
  const N = 12;
  // The eight corners, joined along coordinate curves: each edge is a curve on which only one coordinate varies.
  const edges: P3[][] = [];
  let exact = 0;
  let approx = 0;
  let sides = "";
  if (sys === "sph") {
    const [r0, r1] = [a, a + d];
    const [p0, p1] = [rad(phiDeg), rad(phiDeg) + dAng];
    const [t0, t1] = [rad(thDeg), rad(thDeg) + dAng];
    for (const r of [r0, r1]) {
      for (const p of [p0, p1]) edges.push(Array.from({ length: N + 1 }, (_, k) => sph(r, p, t0 + ((t1 - t0) * k) / N)));
      for (const t of [t0, t1]) edges.push(Array.from({ length: N + 1 }, (_, k) => sph(r, p0 + ((p1 - p0) * k) / N, t)));
    }
    for (const p of [p0, p1]) for (const t of [t0, t1]) edges.push([sph(r0, p, t), sph(r1, p, t)]);
    exact = ((r1 ** 3 - r0 ** 3) / 3) * (Math.cos(p0) - Math.cos(p1)) * (t1 - t0);
    const rm = (r0 + r1) / 2;
    const pm = (p0 + p1) / 2;
    approx = rm * rm * Math.sin(pm) * d * dAng * dAng;
    sides = `Δρ = ${fmt(d)}, ρ Δφ ≈ ${fmt(rm * dAng)}, ρ sin φ Δθ ≈ ${fmt(rm * Math.sin(pm) * dAng)}`;
  } else {
    const [r0, r1] = [a, a + d];
    const [t0, t1] = [rad(thDeg), rad(thDeg) + dAng];
    const [z0, z1] = [-0.3, -0.3 + d];
    for (const r of [r0, r1]) for (const z of [z0, z1]) edges.push(Array.from({ length: N + 1 }, (_, k) => cyl(r, t0 + ((t1 - t0) * k) / N, z)));
    for (const t of [t0, t1]) for (const z of [z0, z1]) edges.push([cyl(r0, t, z), cyl(r1, t, z)]);
    for (const r of [r0, r1]) for (const t of [t0, t1]) edges.push([cyl(r, t, z0), cyl(r, t, z1)]);
    exact = ((r1 ** 2 - r0 ** 2) / 2) * (t1 - t0) * (z1 - z0);
    const rm = (r0 + r1) / 2;
    approx = rm * d * dAng * d;
    sides = `Δr = ${fmt(d)}, r Δθ ≈ ${fmt(rm * dAng)}, Δz = ${fmt(d)}`;
  }
  const guide: P3[][] = [];
  if (sys === "sph") {
    for (let k = 0; k < 6; k++) guide.push(Array.from({ length: 41 }, (_, j) => sph(a, (Math.PI * j) / 40, (k * Math.PI) / 3)));
    for (let k = 1; k < 6; k++) guide.push(Array.from({ length: 61 }, (_, j) => sph(a, (k * Math.PI) / 6, (2 * Math.PI * j) / 60)));
  } else {
    for (const z of [-1.2, 0, 1.2]) guide.push(Array.from({ length: 61 }, (_, j) => cyl(a, (2 * Math.PI * j) / 60, z)));
    for (let k = 0; k < 8; k++) guide.push([cyl(a, (k * Math.PI) / 4, -1.2), cyl(a, (k * Math.PI) / 4, 1.2)]);
  }
  return (
    <Viz label="Volume elements in cylindrical and spherical coordinates">
      <Controls>
        <Choice label="coordinates" value={sys} onChange={(v) => setSys(v as Sys)} options={[{ value: "cyl", label: "cylindrical (r, θ, z)" }, { value: "sph", label: "spherical (ρ, θ, φ)" }]} />
        <Stepper label={sys === "sph" ? "ρ" : "r"} value={a} min={0.2} max={1.8} step={0.2} onChange={setA} />
        {sys === "sph" && <Stepper label="φ" value={phiDeg} min={0} max={150} step={10} onChange={setPhiDeg} format={(v) => `${v}°`} />}
        <Stepper label="θ" value={thDeg} min={0} max={330} step={30} onChange={setThDeg} format={(v) => `${v}°`} />
        <Stepper label="size Δ" value={d} min={0.1} max={0.6} step={0.1} onChange={setD} />
      </Controls>
      <p className="mono-line">
        sides: {sides}; exact volume = {fmt(exact, 5)}; {sys === "sph" ? "ρ² sin φ Δρ Δφ Δθ" : "r Δr Δθ Δz"} = <span className="hot">{fmt(approx, 5)}</span>; Δ·Δ·Δ alone = {fmt(sys === "sph" ? d * dAng * dAng : d * dAng * d, 5)}
      </p>
      <SpaceView R={2} size={380} label={`A small ${sys === "sph" ? "spherical" : "cylindrical"} coordinate box.`} initialTilt={20} initialTurn={40}>
        {(p) => (
          <>
            {guide.map((g, k) => (
              <path key={`g${k}`} d={p.path(g)} fill="none" stroke="var(--link)" strokeOpacity={0.25} strokeWidth={1} />
            ))}
            {edges.map((e, k) => (
              <path key={`e${k}`} d={p.path(e)} fill="none" stroke="var(--error)" strokeWidth={2.2} />
            ))}
          </>
        )}
      </SpaceView>
      <Readout>{`The red cell is a small box in the curved coordinates: each of its twelve edges is a curve along which only one coordinate changes. Its three edge lengths are not the three coordinate increments. In cylindrical coordinates the arc in the θ direction has length r Δθ, so the volume is about r Δr Δθ Δz. In spherical coordinates the arc in the φ direction lies on a circle of radius ρ and has length ρ Δφ, while the arc in the θ direction lies on a circle of latitude of radius ρ sin φ and has length ρ sin φ Δθ: the volume is about ρ² sin φ Δρ Δφ Δθ. Move the cell outwards (larger ρ) or towards a pole (φ near 0° or 180°) and watch the true volume, and the formula, grow or shrink together, while the naive product of increments stays fixed.`}</Readout>
    </Viz>
  );
}
