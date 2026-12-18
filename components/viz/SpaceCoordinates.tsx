"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";

type System = "cylindrical" | "spherical";
type Surf = "none" | "first" | "theta" | "third";

const rad = (d: number) => (d * Math.PI) / 180;

/** Cylindrical and spherical coordinates of a point, with the surface on which one coordinate is held fixed. */
export function SpaceCoordinates() {
  const [sys, setSys] = useState<System>("spherical");
  const [r, setR] = useState(2.5);
  const [z, setZ] = useState(2);
  const [rho, setRho] = useState(3);
  const [thetaD, setThetaD] = useState(60);
  const [phiD, setPhiD] = useState(45);
  const [surf, setSurf] = useState<Surf>("none");
  const th = rad(thetaD);
  const ph = rad(phiD);
  const P: P3 = sys === "cylindrical" ? [r * Math.cos(th), r * Math.sin(th), z] : [rho * Math.sin(ph) * Math.cos(th), rho * Math.sin(ph) * Math.sin(th), rho * Math.cos(ph)];
  const rr = Math.hypot(P[0], P[1]);
  const RHO = Math.hypot(P[0], P[1], P[2]);
  const PHI = RHO > 0 ? (Math.acos(P[2] / RHO) * 180) / Math.PI : 0;
  const R = 4;
  const N = 60;
  const ring = (f: (t: number) => P3, t0: number, t1: number): P3[] => Array.from({ length: N + 1 }, (_, i) => f(t0 + ((t1 - t0) * i) / N));
  const surfaces: P3[][] = [];
  if (surf === "first") {
    if (sys === "cylindrical") {
      for (let k = -3; k <= 3; k++) surfaces.push(ring((t) => [r * Math.cos(t), r * Math.sin(t), k], 0, 2 * Math.PI));
      for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; surfaces.push([[r * Math.cos(a), r * Math.sin(a), -3], [r * Math.cos(a), r * Math.sin(a), 3]]); }
    } else {
      for (let k = 1; k < 6; k++) { const p = (k * Math.PI) / 6; surfaces.push(ring((t) => [rho * Math.sin(p) * Math.cos(t), rho * Math.sin(p) * Math.sin(t), rho * Math.cos(p)], 0, 2 * Math.PI)); }
      for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 6; surfaces.push(ring((p) => [rho * Math.sin(p) * Math.cos(a), rho * Math.sin(p) * Math.sin(a), rho * Math.cos(p)], 0, 2 * Math.PI)); }
    }
  } else if (surf === "theta") {
    for (let k = -3; k <= 3; k++) surfaces.push([[0, 0, k], [3.5 * Math.cos(th), 3.5 * Math.sin(th), k]]);
    for (let k = 0; k <= 7; k++) { const s = k * 0.5; surfaces.push([[s * Math.cos(th), s * Math.sin(th), -3], [s * Math.cos(th), s * Math.sin(th), 3]]); }
  } else if (surf === "third") {
    if (sys === "cylindrical") {
      for (let k = 1; k <= 7; k++) surfaces.push(ring((t) => [k * 0.5 * Math.cos(t), k * 0.5 * Math.sin(t), z], 0, 2 * Math.PI));
      for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; surfaces.push([[0, 0, z], [3.5 * Math.cos(a), 3.5 * Math.sin(a), z]]); }
    } else {
      for (let k = 1; k <= 7; k++) { const s = k * 0.5; surfaces.push(ring((t) => [s * Math.sin(ph) * Math.cos(t), s * Math.sin(ph) * Math.sin(t), s * Math.cos(ph)], 0, 2 * Math.PI)); }
      for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; surfaces.push([[0, 0, 0], [3.5 * Math.sin(ph) * Math.cos(a), 3.5 * Math.sin(ph) * Math.sin(a), 3.5 * Math.cos(ph)]]); }
    }
  }
  const surfName =
    surf === "none" ? "" : surf === "theta" ? `θ = ${thetaD}°: a half-plane hinged on the z-axis` : sys === "cylindrical" ? (surf === "first" ? `r = ${r}: a cylinder about the z-axis` : `z = ${z}: a horizontal plane`) : surf === "first" ? `ρ = ${rho}: a sphere about the origin` : `φ = ${phiD}°: ${phiD === 90 ? "the xy-plane" : phiD < 90 ? "a cone opening upward" : "a cone opening downward"}`;
  const foot: P3 = [P[0], P[1], 0];
  return (
    <Viz label="Cylindrical and spherical coordinates">
      <Controls>
        <Choice label="system" value={sys} onChange={(v) => { setSys(v as System); setSurf("none"); }} options={[{ value: "cylindrical", label: "cylindrical (r, θ, z)" }, { value: "spherical", label: "spherical (ρ, θ, φ)" }]} />
        {sys === "cylindrical" ? <Stepper label="r" value={r} min={0} max={3.5} step={0.5} onChange={setR} /> : <Stepper label="ρ" value={rho} min={0} max={3.5} step={0.5} onChange={setRho} />}
        <Stepper label="θ" value={thetaD} min={-180} max={360} step={15} onChange={setThetaD} format={(v) => `${v}°`} />
        {sys === "cylindrical" ? <Stepper label="z" value={z} min={-3} max={3} step={0.5} onChange={setZ} /> : <Stepper label="φ" value={phiD} min={0} max={180} step={15} onChange={setPhiD} format={(v) => `${v}°`} />}
        <Choice
          label="hold fixed"
          value={surf}
          onChange={(v) => setSurf(v as Surf)}
          options={[
            { value: "none", label: "nothing" },
            { value: "first", label: sys === "cylindrical" ? "r" : "ρ" },
            { value: "theta", label: "θ" },
            { value: "third", label: sys === "cylindrical" ? "z" : "φ" },
          ]}
        />
      </Controls>
      <p className="mono-line">
        rectangular <span className="hot">({P.map((t) => fmt(t, 3)).join(", ")})</span> · cylindrical (r, θ, z) = ({fmt(rr, 3)}, {thetaD}°, {fmt(P[2], 3)}) · spherical (ρ, θ, φ) = ({fmt(RHO, 3)}, {thetaD}°, {fmt(PHI, 2)}°)
      </p>
      {surfName ? <p className="mono-line">surface: {surfName}</p> : null}
      <SpaceView R={R} label={`The point with rectangular coordinates (${P.map((t) => fmt(t, 2)).join(", ")}).`}>
        {(p) => {
          const a = p.at(P);
          const thArc = ring((t) => [0.9 * Math.cos(t), 0.9 * Math.sin(t), 0], 0, th);
          const phArcR = Math.min(1.1, RHO);
          const phArc = ring((s) => [phArcR * Math.sin(s) * Math.cos(th), phArcR * Math.sin(s) * Math.sin(th), phArcR * Math.cos(s)], 0, rad(PHI));
          return (
            <>
              {surfaces.map((ps, i) => <path key={i} d={p.path(ps)} fill="none" stroke="var(--success)" opacity={0.4} />)}
              <path d={p.path([[0, 0, 0], foot])} stroke="var(--link)" strokeWidth={2.2} />
              <path d={p.path([foot, P])} stroke="currentColor" strokeWidth={1.6} strokeDasharray="5 3" />
              <path d={p.path([[0, 0, 0], P])} stroke="var(--error)" strokeWidth={sys === "spherical" ? 2.6 : 1.2} opacity={sys === "spherical" ? 1 : 0.5} />
              <path d={p.path(thArc)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
              {sys === "spherical" ? <path d={p.path(phArc)} fill="none" stroke="var(--error)" strokeWidth={1.6} /> : null}
              <circle cx={a.x} cy={a.y} r={5} fill="var(--error)" />
              <text x={a.x + 8} y={a.y - 8} fontSize={13} fill="currentColor">P</text>
            </>
          );
        }}
      </SpaceView>
      <Readout>{sys === "cylindrical"
        ? "Blue: the shadow of OP in the xy-plane, of length r, at angle θ from the positive x-axis (the blue arc). Dashed: the height z. Cylindrical coordinates are polar coordinates in the floor plus the ordinary height. Hold r fixed and the point sweeps out a cylinder; hold θ fixed and it sweeps out a half-plane; hold z fixed and it sweeps out a horizontal plane."
        : "Red: the segment OP, of length ρ, making the angle φ with the positive z-axis (the red arc). Blue: its shadow, of length r = ρ sin φ, at angle θ. The height is z = ρ cos φ. Hold ρ fixed and the point sweeps out a sphere; hold θ fixed, a half-plane; hold φ fixed, a cone with its vertex at the origin."}</Readout>
    </Viz>
  );
}
