"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "lin" | "sinsq" | "root";
const C: Record<Key, { name: string; g: (x: number) => number; gd: (x: number) => number; f: (u: number) => number; fd: (u: number) => number; gname: string; fname: string; xr: [number, number]; ur: [number, number]; yr: [number, number] }> = {
  lin: { name: "y = u², u = 3x + 1", g: (x) => 3 * x + 1, gd: () => 3, f: (u) => u * u, fd: (u) => 2 * u, gname: "3x + 1", fname: "u²", xr: [0, 2], ur: [0, 8], yr: [0, 50] },
  sinsq: { name: "y = sin u, u = x²", g: (x) => x * x, gd: (x) => 2 * x, f: Math.sin, fd: Math.cos, gname: "x²", fname: "sin u", xr: [0, 2], ur: [0, 4.5], yr: [-1, 1] },
  root: { name: "y = √u, u = x² + 1", g: (x) => x * x + 1, gd: (x) => 2 * x, f: Math.sqrt, fd: (u) => 1 / (2 * Math.sqrt(u)), gname: "x² + 1", fname: "√u", xr: [0, 2], ur: [0, 5.5], yr: [0, 2.5] },
};
const DX = [0.5, 0.25, 0.1, 0.05, 0.01];

/** Three number lines, x → u → y: a small interval is stretched by g′ and then by f′. */
export function ChainRates() {
  const [key, setKey] = useState<Key>("lin");
  const [xi, setXi] = useState(4);
  const [di, setDi] = useState(1);
  const P = C[key];
  const x = xi / 8;
  const dx = DX[di];
  const u0 = P.g(x);
  const u1 = P.g(x + dx);
  const y0 = P.f(u0);
  const y1 = P.f(u1);
  const W = 460;
  const rows: { label: string; r: [number, number]; a: number; b: number; color: string }[] = [
    { label: "x", r: P.xr, a: x, b: x + dx, color: "currentColor" },
    { label: "u", r: P.ur, a: u0, b: u1, color: "var(--link)" },
    { label: "y", r: P.yr, a: y0, b: y1, color: "var(--success)" },
  ];
  const X = (r: [number, number], v: number) => 30 + ((v - r[0]) / (r[1] - r[0])) * (W - 60);
  return (
    <Viz label="the chain rule as stretching">
      <Controls>
        <Choice label="Chain" value={key} onChange={setKey} options={(Object.keys(C) as Key[]).map((k) => ({ value: k, label: C[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="x" value={xi} min={1} max={12} onChange={setXi} format={(n) => fmt(n / 8, 3)} />
        <Stepper label="Δx" value={di} min={0} max={DX.length - 1} onChange={setDi} format={(n) => String(DX[n])} />
      </Controls>
      <svg viewBox={`0 0 ${W} 200`} role="img" aria-label={`The interval from x = ${fmt(x, 3)} of width ${dx} and its images on the u and y lines.`} style={{ width: "100%", maxWidth: W }}>
        {rows.map((row, k) => {
          const yy = 35 + k * 62;
          const lo = Math.min(row.a, row.b);
          const hi = Math.max(row.a, row.b);
          return (
            <g key={row.label}>
              <text x={8} y={yy + 4} fontSize={14} fontStyle="italic" fill="currentColor">{row.label}</text>
              <line x1={30} x2={W - 30} y1={yy} y2={yy} stroke="currentColor" opacity={0.45} />
              <text x={30} y={yy + 18} fontSize={10} fill="currentColor" opacity={0.6} textAnchor="middle">{fmt(row.r[0], 2)}</text>
              <text x={W - 30} y={yy + 18} fontSize={10} fill="currentColor" opacity={0.6} textAnchor="middle">{fmt(row.r[1], 2)}</text>
              <rect x={X(row.r, lo)} y={yy - 6} width={Math.max(2, X(row.r, hi) - X(row.r, lo))} height={12} fill={row.color} opacity={0.55} />
              {k < 2 ? (
                <>
                  <line x1={X(row.r, row.a)} y1={yy + 6} x2={X(rows[k + 1].r, rows[k + 1].a)} y2={yy + 56} stroke="currentColor" opacity={0.25} />
                  <line x1={X(row.r, row.b)} y1={yy + 6} x2={X(rows[k + 1].r, rows[k + 1].b)} y2={yy + 56} stroke="currentColor" opacity={0.25} />
                </>
              ) : null}
            </g>
          );
        })}
      </svg>
      <table className="viz-table">
          <thead>
            <tr><th>stage</th><th>stretch factor</th><th>derivative</th></tr>
          </thead>
          <tbody>
            <tr><td>x → u = {P.gname}</td><td>Δu/Δx = {fmt((u1 - u0) / dx, 4)}</td><td>g′(x) = {fmt(P.gd(x), 4)}</td></tr>
            <tr><td>u → y = {P.fname}</td><td>Δy/Δu = {fmt((y1 - y0) / (u1 - u0), 4)}</td><td>f′(u) = {fmt(P.fd(u0), 4)}</td></tr>
            <tr><td>x → y</td><td>Δy/Δx = {fmt((y1 - y0) / dx, 4)}</td><td>product = {fmt(P.fd(u0) * P.gd(x), 4)}</td></tr>
          </tbody>
      </table>
      <Readout>
        {`The overall stretch Δy/Δx is exactly the product of the two stage stretches, (Δy/Δu)(Δu/Δx). Shrink Δx: each stage stretch approaches its derivative, so dy/dx = f′(g(x)) · g′(x) = ${fmt(P.fd(u0) * P.gd(x), 4)}.`}
      </Readout>
    </Viz>
  );
}
