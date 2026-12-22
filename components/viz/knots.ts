import type { Pt } from "./geo";

/** A point of space; the diagram is seen from above, along the z-axis. */
export type P3 = [number, number, number];
/** A crossing: the places on the closed curve (in units of its points) of the lower and the upper strand. */
export type Crossing = { under: number; over: number; p: Pt; leftToRight: boolean };

const round = (n: number, f: (t: number) => P3): P3[] => Array.from({ length: n }, (_, i) => f((2 * Math.PI * i) / n));

/** The closure of a braid as one closed curve round the origin; k and -k are the two crossings of the strands k and k + 1. */
function braid(strands: number, word: number[], scale: number): P3[] {
  const M = Math.max(10, Math.round(150 / word.length));
  const mid = (strands + 1) / 2;
  const out: P3[] = [];
  const start = 1;
  let at = start;
  do {
    word.forEach((w, k) => {
      const i = Math.abs(w);
      const next = at === i ? i + 1 : at === i + 1 ? i : at;
      const up = next === at ? 0 : (at === i) === w > 0 ? 1 : -1;
      for (let m = 0; m < M; m++) {
        const u = m / M;
        const s = u * u * (3 - 2 * u);
        const r = scale * (2.1 + 0.75 * (at + (next - at) * s - mid));
        const f = (2 * Math.PI * (k + u)) / word.length;
        out.push([r * Math.cos(f), r * Math.sin(f), up * Math.sin(Math.PI * u)]);
      }
      at = next;
    });
  } while (at !== start);
  return out;
}

export const KNOTS: Record<string, { label: string; pts: P3[] }> = {
  trefoil: { label: "trefoil", pts: round(240, (t) => [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t), -Math.sin(3 * t)]) },
  eight: { label: "figure eight", pts: round(320, (t) => [(2 + Math.cos(2 * t)) * Math.cos(3 * t), (2 + Math.cos(2 * t)) * Math.sin(3 * t), Math.sin(4 * t)]) },
  five: { label: "k₂,₅", pts: round(300, (t) => [(2.1 + 0.85 * Math.cos(5 * t)) * Math.cos(2 * t), (2.1 + 0.85 * Math.cos(5 * t)) * Math.sin(2 * t), Math.sin(5 * t)]) },
  square: { label: "square knot", pts: braid(3, [1, 1, 1, -2, -2, -2], 1) },
  granny: { label: "granny knot", pts: braid(3, [1, 1, 1, 2, 2, 2], 1) },
  stevedore: { label: "stevedore's knot", pts: braid(4, [1, 1, 2, -1, -3, 2, -3], 0.92) },
  clumsy: { label: "a clumsy circle", pts: round(200, (t) => [2.6 * Math.cos(t), 1.9 * Math.sin(2 * t), Math.sin(t)]) },
};

/** All crossings of the projection to the (x, y)-plane, in the order of the lower strands. */
export function crossings(pts: P3[]): Crossing[] {
  const n = pts.length;
  const found: Crossing[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const [a, b, c, d] = [pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n]];
    const [ux, uy, vx, vy] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]];
    const det = ux * vy - uy * vx;
    if (Math.abs(det) < 1e-12) continue;
    const [wx, wy] = [c[0] - a[0], c[1] - a[1]];
    const s = (wx * vy - wy * vx) / det;
    const t = (wx * uy - wy * ux) / det;
    if (s < 0 || s >= 1 || t < 0 || t >= 1) continue;
    const first = a[2] + s * (b[2] - a[2]) > c[2] + t * (d[2] - c[2]);
    // the upper strand runs from left to right, seen along the lower one, if upper x lower is positive
    found.push({ under: first ? j + t : i + s, over: first ? i + s : j + t, p: { x: a[0] + s * ux, y: a[1] + s * uy }, leftToRight: first ? det > 0 : det < 0 });
  }
  return found.sort((p, q) => p.under - q.under);
}

const at = (pts: P3[], t: number): Pt => { const n = pts.length; const i = Math.floor(t); const [a, b] = [pts[((i % n) + n) % n], pts[(((i + 1) % n) + n) % n]]; const u = t - i; return { x: a[0] + u * (b[0] - a[0]), y: a[1] + u * (b[1] - a[1]) }; };
/** The projected curve between two places, shortened by the length trim at both ends. */
export function piece(pts: P3[], from: number, to: number, trim: number): Pt[] {
  const end = to <= from ? to + pts.length : to;
  const line = [at(pts, from)];
  for (let i = Math.floor(from) + 1; i < end; i++) line.push(at(pts, i));
  line.push(at(pts, end));
  const cut = (p: Pt[]): Pt[] => {
    let left = trim;
    for (let i = 0; i + 1 < p.length; i++) {
      const l = Math.hypot(p[i + 1].x - p[i].x, p[i + 1].y - p[i].y);
      if (l > left) return [{ x: p[i].x + ((p[i + 1].x - p[i].x) * left) / l, y: p[i].y + ((p[i + 1].y - p[i].y) * left) / l }, ...p.slice(i + 1)];
      left -= l;
    }
    return p.slice(-1);
  };
  return trim > 0 ? cut(cut(line).reverse()).reverse() : line;
}

/** The arcs of the diagram, and for each crossing the arc that ends, the arc that begins and the arc above. */
export function arcs(pts: P3[], trim: number) {
  const cs = crossings(pts);
  const n = cs.length;
  const lines = n ? cs.map((c, k) => piece(pts, c.under, cs[(k + 1) % n].under, trim)) : [[...piece(pts, 0, pts.length - 1e-9, 0)]];
  const owner = (t: number) => { const k = cs.filter((c) => c.under <= t).length - 1; return k < 0 ? n - 1 : k; };
  return { lines, meets: cs.map((c, k) => ({ from: (k + n - 1) % n, to: k, over: owner(c.over), p: c.p, leftToRight: c.leftToRight })) };
}

/** Cut each crossing so that the directions fit: the closed curves that remain. */
export function seifertCircles(pts: P3[], trim: number): Pt[][] {
  const cs = crossings(pts);
  const visits = cs.flatMap((c) => [{ t: c.under, go: c.over }, { t: c.over, go: c.under }]).sort((a, b) => a.t - b.t);
  if (!visits.length) return [piece(pts, 0, pts.length - 1e-9, 0)];
  const left = new Set(visits.map((v) => v.go));
  const out: Pt[][] = [];
  while (left.size) {
    const first = [...left][0];
    const loop: Pt[] = [];
    let t = first;
    do {
      left.delete(t);
      const here = t;
      const next = visits.find((v) => v.t > here) ?? visits[0];
      loop.push(...piece(pts, t, next.t, trim));
      t = next.go;
    } while (t !== first);
    out.push(loop);
  }
  return out;
}
