import type { Scale } from "./plot";

export type V2 = (x: number, y: number) => [number, number];

/** A grid of small arrows for a planar vector field. Lengths are scaled so the longest typical arrow fills about one cell; very large values (near singularities) are capped. */
export function FieldArrows({ s, F, box, n = 15, unit = false, color = "currentColor", opacity = 0.55 }: { s: Scale; F: V2; box: [number, number, number, number]; n?: number; unit?: boolean; color?: string; opacity?: number }) {
  const [x0, x1, y0, y1] = box;
  const dx = (x1 - x0) / n;
  const dy = (y1 - y0) / n;
  const pts: { x: number; y: number; u: number; v: number; m: number }[] = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) {
      const x = x0 + i * dx;
      const y = y0 + j * dy;
      const [u, v] = F(x, y);
      const m = Math.hypot(u, v);
      if (Number.isFinite(m)) pts.push({ x, y, u, v, m });
    }
  const ms = pts.map((p) => p.m).sort((a, b) => a - b);
  const ref = ms.length ? ms[Math.floor(ms.length * 0.85)] || 1 : 1;
  const cell = Math.min(dx, dy) * 0.85;
  const d: string[] = [];
  for (const p of pts) {
    if (p.m < 1e-12) continue;
    const len = unit ? cell * 0.75 : cell * Math.min(1.15, p.m / ref);
    const ex = p.x + (p.u / p.m) * len;
    const ey = p.y + (p.v / p.m) * len;
    const X0 = s.x(p.x), Y0 = s.y(p.y), X1 = s.x(ex), Y1 = s.y(ey);
    const L = Math.hypot(X1 - X0, Y1 - Y0);
    if (L < 1.5) {
      d.push(`M${X0 - 0.8},${Y0}L${X0 + 0.8},${Y0}`);
      continue;
    }
    const ux = (X1 - X0) / L, uy = (Y1 - Y0) / L;
    const h = Math.min(5, L * 0.45);
    d.push(`M${X0},${Y0}L${X1},${Y1}M${X1 - h * ux + 0.55 * h * uy},${Y1 - h * uy - 0.55 * h * ux}L${X1},${Y1}L${X1 - h * ux - 0.55 * h * uy},${Y1 - h * uy + 0.55 * h * ux}`);
  }
  return <path d={d.join("")} fill="none" stroke={color} strokeWidth={1.1} opacity={opacity} />;
}

/** A flow line of F through (x0, y0): solves r′ = F(r) forwards and backwards with RK4, stopping if it leaves the box or blows up. */
export function flowLine(F: V2, x0: number, y0: number, T: number, box: [number, number, number, number], steps = 400): [number, number][] {
  const run = (sign: number) => {
    const h = (sign * T) / steps;
    const out: [number, number][] = [];
    let x = x0, y = y0;
    for (let k = 0; k < steps; k++) {
      const [a1, b1] = F(x, y);
      const [a2, b2] = F(x + (h * a1) / 2, y + (h * b1) / 2);
      const [a3, b3] = F(x + (h * a2) / 2, y + (h * b2) / 2);
      const [a4, b4] = F(x + h * a3, y + h * b3);
      x += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
      y += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
      if (!Number.isFinite(x) || !Number.isFinite(y)) break;
      const pad = 0.5 * (box[1] - box[0]);
      if (x < box[0] - pad || x > box[1] + pad || y < box[2] - pad || y > box[3] + pad) break;
      out.push([x, y]);
    }
    return out;
  };
  return [...run(-1).reverse(), [x0, y0], ...run(1)];
}
