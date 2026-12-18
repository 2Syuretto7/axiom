"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";

type Key = "linear" | "shear" | "polar" | "square" | "hyper";
type Box = [number, number, number, number];

const MAPS: Record<Key, { name: string; T: (u: number, v: number) => [number, number]; u: [number, number]; v: [number, number]; uv: Box; xy: Box; jText: string }> = {
  linear: { name: "x = u + v, y = 3v", T: (u, v) => [u + v, 3 * v], u: [0, 1], v: [0, 2], uv: [-0.3, 2.3, -0.3, 2.3], xy: [-0.5, 6.5, -0.5, 6.5], jText: "J = 3" },
  shear: { name: "shear x = u + 0.8v, y = v", T: (u, v) => [u + 0.8 * v, v], u: [0, 2], v: [0, 2], uv: [-0.3, 2.3, -0.3, 2.3], xy: [-0.3, 3.9, -1.1, 3.1], jText: "J = 1" },
  polar: { name: "polar x = u cos v, y = u sin v", T: (u, v) => [u * Math.cos(v), u * Math.sin(v)], u: [0.5, 2], v: [0, Math.PI], uv: [-0.2, 3.4, -0.2, 3.4], xy: [-2.3, 2.3, -0.6, 4.0], jText: "J = u (that is, r)" },
  square: { name: "x = u² − v², y = uv", T: (u, v) => [u * u - v * v, u * v], u: [0, 1], v: [0, 1], uv: [-0.2, 1.2, -0.2, 1.2], xy: [-1.2, 1.2, -0.4, 2.0], jText: "J = 2(u² + v²)" },
  hyper: { name: "u = xy, v = y/x, so x = √(u/v), y = √(uv)", T: (u, v) => [Math.sqrt(u / v), Math.sqrt(u * v)], u: [1, 3], v: [1, 4], uv: [0, 4.5, 0, 4.5], xy: [0, 3.7, 0, 3.7], jText: "J = 1/(2v)" },
};

function jac(T: (u: number, v: number) => [number, number], u: number, v: number) {
  const h = 1e-5;
  const [a1, b1] = T(u + h, v);
  const [a0, b0] = T(u - h, v);
  const [c1, d1] = T(u, v + h);
  const [c0, d0] = T(u, v - h);
  const xu = (a1 - a0) / (2 * h), yu = (b1 - b0) / (2 * h), xv = (c1 - c0) / (2 * h), yv = (d1 - d0) / (2 * h);
  return { xu, yu, xv, yv, J: xu * yv - xv * yu };
}

function boundary(T: (u: number, v: number) => [number, number], u0: number, u1: number, v0: number, v1: number, N = 40): [number, number][] {
  const pts: [number, number][] = [];
  for (let k = 0; k < N; k++) pts.push(T(u0 + ((u1 - u0) * k) / N, v0));
  for (let k = 0; k < N; k++) pts.push(T(u1, v0 + ((v1 - v0) * k) / N));
  for (let k = 0; k < N; k++) pts.push(T(u1 - ((u1 - u0) * k) / N, v1));
  for (let k = 0; k < N; k++) pts.push(T(u0, v1 - ((v1 - v0) * k) / N));
  return pts;
}

function area(pts: [number, number][]): number {
  let s = 0;
  for (let k = 0; k < pts.length; k++) {
    const [x0, y0] = pts[k];
    const [x1, y1] = pts[(k + 1) % pts.length];
    s += x0 * y1 - x1 * y0;
  }
  return Math.abs(s) / 2;
}

const path = (pts: [number, number][], s: Scale) => "M" + pts.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join("L") + "Z";

/** A grid in the uv-plane and its image under T; one cell is highlighted, with its exact image area against |J| Δu Δv. */
export function JacobianMap() {
  const [key, setKey] = useState<Key>("polar");
  const [n, setN] = useState(6);
  const [ci, setCi] = useState(4);
  const [cj, setCj] = useState(3);
  const M = MAPS[key];
  const du = (M.u[1] - M.u[0]) / n;
  const dv = (M.v[1] - M.v[0]) / n;
  const i = Math.min(ci, n) - 1;
  const j = Math.min(cj, n) - 1;
  const u0 = M.u[0] + i * du;
  const v0 = M.v[0] + j * dv;
  const cellImg = boundary(M.T, u0, u0 + du, v0, v0 + dv);
  const exact = area(cellImg);
  const d = jac(M.T, u0, v0);
  const approx = Math.abs(d.J) * du * dv;
  const [X0, Y0] = M.T(u0, v0);
  const para: [number, number][] = [
    [X0, Y0],
    [X0 + d.xu * du, Y0 + d.yu * du],
    [X0 + d.xu * du + d.xv * dv, Y0 + d.yu * du + d.yv * dv],
    [X0 + d.xv * dv, Y0 + d.yv * dv],
  ];
  let sum = 0;
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++) sum += Math.abs(jac(M.T, M.u[0] + (a + 0.5) * du, M.v[0] + (b + 0.5) * dv).J) * du * dv;
  const total = area(boundary(M.T, M.u[0], M.u[1], M.v[0], M.v[1], 200));
  const lines = (s: Scale, img: boolean) => {
    const out: string[] = [];
    const map = (u: number, v: number): [number, number] => (img ? M.T(u, v) : [u, v]);
    for (let a = 0; a <= n; a++) {
      const u = M.u[0] + a * du;
      const pts: string[] = [];
      for (let k = 0; k <= 30; k++) {
        const [x, y] = map(u, M.v[0] + ((M.v[1] - M.v[0]) * k) / 30);
        pts.push(`${s.x(x)},${s.y(y)}`);
      }
      out.push("M" + pts.join("L"));
    }
    for (let b = 0; b <= n; b++) {
      const v = M.v[0] + b * dv;
      const pts: string[] = [];
      for (let k = 0; k <= 30; k++) {
        const [x, y] = map(M.u[0] + ((M.u[1] - M.u[0]) * k) / 30, v);
        pts.push(`${s.x(x)},${s.y(y)}`);
      }
      out.push("M" + pts.join("L"));
    }
    return out.map((p, idx) => <path key={idx} d={p} fill="none" stroke="var(--link)" strokeWidth={0.8} />);
  };
  const cellUV: [number, number][] = [
    [u0, v0],
    [u0 + du, v0],
    [u0 + du, v0 + dv],
    [u0, v0 + dv],
  ];
  return (
    <Viz label="How a transformation stretches area">
      <Controls>
        <Choice label="map T" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(MAPS) as Key[]).map((q) => ({ value: q, label: MAPS[q].name }))} />
        <Stepper label="grid n × n" value={n} min={1} max={16} step={1} onChange={setN} />
        <Stepper label="cell column" value={Math.min(ci, n)} min={1} max={n} step={1} onChange={setCi} />
        <Stepper label="cell row" value={Math.min(cj, n)} min={1} max={n} step={1} onChange={setCj} />
      </Controls>
      <p className="mono-line">
        {M.jText}. Highlighted cell: Δu Δv = {fmt(du * dv, 4)}; exact image area = <span className="hot">{fmt(exact, 4)}</span>; |J(u₀, v₀)| Δu Δv = {fmt(approx, 4)} (ratio {fmt(approx / exact, 3)})
      </p>
      <p className="mono-line">
        whole region: Σ |J| Δu Δv = {fmt(sum, 4)}; true area of the image = {fmt(total, 4)}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        <Plot xmin={M.uv[0]} xmax={M.uv[1]} ymin={M.uv[2]} ymax={M.uv[3]} width={260} height={260} label="The rectangle S in the uv-plane, cut into an n by n grid.">
          {(s) => (
            <>
              {lines(s, false)}
              <path d={path(cellUV, s)} fill="var(--error)" fillOpacity={0.35} stroke="var(--error)" />
            </>
          )}
        </Plot>
        <Plot xmin={M.xy[0]} xmax={M.xy[1]} ymin={M.xy[2]} ymax={M.xy[3]} width={260} height={260} label="The image region R = T(S) in the xy-plane, with the image of the highlighted cell and its tangent parallelogram.">
          {(s) => (
            <>
              {lines(s, true)}
              <path d={path(cellImg, s)} fill="var(--error)" fillOpacity={0.35} stroke="var(--error)" />
              <path d={path(para, s)} fill="none" stroke="currentColor" strokeWidth={1.4} strokeDasharray="4 3" />
            </>
          )}
        </Plot>
      </div>
      <Readout>{`Left: a rectangle in the uv-plane cut into equal cells, each of area Δu Δv. Right: where T sends them. Straight grid lines may bend, and equal cells become unequal patches. The dashed parallelogram is spanned by Δu r_u and Δv r_v, the tangent vectors at the cell's corner; its area is |J| Δu Δv. For a linear map or a shear it fits the image exactly. For a curved map it is only close, and it gets closer as n grows: the ratio tends to 1. Summing |J| Δu Δv over all cells recovers the area of the whole image, which is the change-of-variables formula with f = 1.`}</Readout>
    </Viz>
  );
}
