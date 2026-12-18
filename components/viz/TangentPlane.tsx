"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";
import { grad, type F2 } from "./surface";

type Key = "bowl" | "waves" | "ripple" | "crease" | "cone";

const FNS: Record<Key, { name: string; f: F2; smooth: boolean }> = {
  bowl: { name: "z = x² + y²", f: (x, y) => x * x + y * y, smooth: true },
  waves: { name: "z = sin 2x cos 3y", f: (x, y) => Math.sin(2 * x) * Math.cos(3 * y), smooth: true },
  ripple: { name: "z = ln(1 + x² + 2y²)", f: (x, y) => Math.log(1 + x * x + 2 * y * y), smooth: true },
  crease: { name: "z = xy/√(x² + y²), z(0, 0) = 0", f: (x, y) => (x === 0 && y === 0 ? 0 : (x * y) / Math.sqrt(x * x + y * y)), smooth: false },
  cone: { name: "z = √(x² + y²)", f: (x, y) => Math.sqrt(x * x + y * y), smooth: false },
};

/** Zoom in on a point of a surface: a differentiable function looks more and more like its tangent plane. */
export function TangentPlane() {
  const [key, setKey] = useState<Key>("bowl");
  const [a, setA] = useState(0.5);
  const [b, setB] = useState(0.5);
  const [k, setK] = useState(0);
  const { f, name } = FNS[key];
  const w = 2 ** -k;
  const z0 = f(a, b);
  const atOrigin = a === 0 && b === 0;
  // At the origin the crease and the cone have no honest gradient; use the partial derivatives where they exist.
  const [fx, fy] = key === "crease" && atOrigin ? [0, 0] : key === "cone" && atOrigin ? [NaN, NaN] : grad(f, a, b, 1e-6);
  const L = (x: number, y: number) => z0 + fx * (x - a) + fy * (y - b);
  const N = 10;
  const S = 24;
  const lines = (g: F2): P3[][] => {
    const out: P3[][] = [];
    for (let i = 0; i <= N; i++) {
      const u = -1 + (2 * i) / N;
      const r1: P3[] = [];
      const r2: P3[] = [];
      for (let j = 0; j <= S; j++) {
        const v = -1 + (2 * j) / S;
        const z1 = (g(a + u * w, b + v * w) - z0) / w;
        const z2 = (g(a + v * w, b + u * w) - z0) / w;
        r1.push(Math.abs(z1) <= 1.6 ? [u, v, z1] : [NaN, NaN, NaN]);
        r2.push(Math.abs(z2) <= 1.6 ? [v, u, z2] : [NaN, NaN, NaN]);
      }
      out.push(r1, r2);
    }
    return out;
  };
  const surf = lines(f);
  const hasPlane = Number.isFinite(fx) && Number.isFinite(fy);
  const plane = hasPlane ? lines(L) : [];
  let worst = 0;
  if (hasPlane)
    for (let i = 0; i <= 40; i++)
      for (let j = 0; j <= 40; j++) {
        const dx = w * (-1 + i / 20);
        const dy = w * (-1 + j / 20);
        const r = Math.hypot(dx, dy);
        if (r > w / 4) worst = Math.max(worst, Math.abs(f(a + dx, b + dy) - L(a + dx, b + dy)) / r);
      }
  return (
    <Viz label="Zooming in on a tangent plane">
      <Controls>
        <Choice label="function" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(FNS) as Key[]).map((q) => ({ value: q, label: FNS[q].name }))} />
        <Stepper label="a" value={a} min={-1} max={1} step={0.25} onChange={setA} />
        <Stepper label="b" value={b} min={-1} max={1} step={0.25} onChange={setB} />
        <Stepper label="zoom" value={k} min={0} max={10} onChange={setK} format={(n) => `×${2 ** n}`} />
      </Controls>
      <p className="mono-line">
        {hasPlane ? (
          <>
            tangent plane at ({fmt(a)}, {fmt(b)}): z = {fmt(z0)} + {fmt(fx)}(x − {fmt(a)}) + {fmt(fy)}(y − {fmt(b)}); window half-width {fmt(w, 4)}; largest |E|/r seen: <span className="hot">{fmt(worst, 4)}</span>
          </>
        ) : (
          "the partial derivatives do not exist here, so there is no candidate plane"
        )}
      </p>
      <SpaceView R={1} label={`The graph of ${name} near (${a}, ${b}), magnified ${2 ** k} times, with its tangent plane.`} initialTilt={22}>
        {(p) => (
          <>
            {plane.map((ps, i) => (
              <path key={`p${i}`} d={p.path(ps)} fill="none" stroke="var(--success)" strokeWidth={1} opacity={0.6} />
            ))}
            {surf.map((ps, i) => (
              <path key={i} d={p.path(ps)} fill="none" stroke="var(--link)" strokeWidth={1.2} opacity={0.7} />
            ))}
            <circle cx={p.at([0, 0, 0]).x} cy={p.at([0, 0, 0]).y} r={4} fill="var(--error)" />
          </>
        )}
      </SpaceView>
      <Readout>{`The box shows a square window of half-width w around the point, with heights measured from f(a, b), all magnified by 1/w so the window always fills the box. Blue: the surface. Green: the plane z = f(a, b) + f_x(x − a) + f_y(y − b). Press zoom. For a differentiable function the surface flattens onto the green plane, and the error ratio |E|/r, the gap divided by the distance from the point, goes to 0: that is the definition of differentiability. Now try the crease at (0, 0). Both partial derivatives are 0, so the candidate plane is z = 0, but the surface is a cone-like crease at every magnification and the ratio stays at 0.5. It has partial derivatives and no tangent plane.`}</Readout>
    </Viz>
  );
}
