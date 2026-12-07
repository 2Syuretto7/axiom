/**
 * The geometry of a three-circle Venn diagram for S, P and M: where each
 * circle sits, a point well inside each of the eight regions, and a point on
 * the line between two regions, where a cross goes when a premise does not
 * say which side holds the thing. Found by searching the picture, so the
 * points stay right if the circles move.
 */
import { inside, type Region, type Term } from "@/lib/assess/logic/categorical";

export const VENN = {
  width: 260,
  height: 250,
  r: 62,
  centres: { S: [92, 92], P: [168, 92], M: [130, 158] } as Record<Term, [number, number]>,
};

const TERMS: Term[] = ["S", "P", "M"];
const BIT: Record<Term, number> = { S: 4, P: 2, M: 1 };

const distance = (x: number, y: number, t: Term) =>
  Math.hypot(x - VENN.centres[t][0], y - VENN.centres[t][1]);

/** The region a point of the picture is in. */
export function regionAt(x: number, y: number): Region {
  return TERMS.reduce((r, t) => r | (distance(x, y, t) < VENN.r ? BIT[t] : 0), 0);
}

/** How far a point is from the nearest circle's edge, leaving out some circles. */
const margin = (x: number, y: number, skip: Term[] = []) =>
  Math.min(
    ...TERMS.filter((t) => !skip.includes(t)).map((t) => Math.abs(distance(x, y, t) - VENN.r)),
  );

let points: Map<Region, [number, number]> | null = null;

/** A point deep inside a region, as far from every edge as the region allows. */
export function regionPoint(r: Region): [number, number] {
  if (!points) {
    points = new Map();
    const best = new Map<Region, number>();
    for (let x = 0; x <= VENN.width; x += 2)
      for (let y = 0; y <= VENN.height; y += 2) {
        const here = regionAt(x, y);
        const m = Math.min(margin(x, y), x, y, VENN.width - x, VENN.height - y);
        if (m > (best.get(here) ?? -1)) {
          best.set(here, m);
          points.set(here, [x, y]);
        }
      }
  }
  return points.get(r)!;
}

/** The term whose circle separates two regions that differ in one term only. */
export function separatingTerm(a: Region, b: Region): Term {
  const diff = TERMS.filter((t) => inside(a, t) !== inside(b, t));
  if (diff.length !== 1) throw new Error(`Regions ${a} and ${b} are not neighbours`);
  return diff[0];
}

/** A point on the line between two neighbouring regions, away from the other circles. */
export function linePoint(a: Region, b: Region): [number, number] {
  const t = separatingTerm(a, b);
  const [cx, cy] = VENN.centres[t];
  const others = TERMS.filter((u) => u !== t);
  let found: [number, number] = [cx, cy];
  let best = -1;
  for (let deg = 0; deg < 360; deg += 1) {
    const x = cx + VENN.r * Math.cos((deg * Math.PI) / 180);
    const y = cy + VENN.r * Math.sin((deg * Math.PI) / 180);
    const ok = others.every((u) => distance(x, y, u) < VENN.r === inside(a, u));
    if (!ok) continue;
    const m = margin(x, y, [t]);
    if (m > best) {
      best = m;
      found = [x, y];
    }
  }
  return found;
}
