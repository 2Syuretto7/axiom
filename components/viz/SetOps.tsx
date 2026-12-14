"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

/**
 * Unions, intersections, differences and complements of sets in the plane, for Hammack's
 * sections 1.5 and 1.6. Each region is shaded point by point from its membership test, so
 * what you see is exactly the set the expression defines (up to the boundary, which the
 * note describes in words).
 */

type Pt = [number, number];
type Test = (x: number, y: number) => boolean;
type Panel = { label: string; f: Test; note: string };
type Exercise = { text: string; lo: number; hi: number; outlines: Pt[][]; panels: Panel[] };

const W = 300;
const rect = (a: number, b: number, c: number, d: number): Pt[] => [[a, c], [b, c], [b, d], [a, d], [a, c]];
const circ = (r: number): Pt[] => Array.from({ length: 97 }, (_, i) => [r * Math.cos((Math.PI * i) / 48), r * Math.sin((Math.PI * i) / 48)]);
const inRect = (a: number, b: number, c: number, d: number): Test => (x, y) => x >= a && x <= b && y >= c && y <= d;
const disc: Test = (x, y) => x * x + y * y <= 1;
const not = (f: Test): Test => (x, y) => !f(x, y);
const and = (f: Test, g: Test): Test => (x, y) => f(x, y) && g(x, y);
const or = (f: Test, g: Test): Test => (x, y) => f(x, y) || g(x, y);
const minus = (f: Test, g: Test): Test => and(f, not(g));

function four(X: Test, Y: Test, notes: [string, string, string, string]): Panel[] {
  return [
    { label: "X ∪ Y", f: or(X, Y), note: notes[0] },
    { label: "X ∩ Y", f: and(X, Y), note: notes[1] },
    { label: "X − Y", f: minus(X, Y), note: notes[2] },
    { label: "Y − X", f: minus(Y, X), note: notes[3] },
  ];
}

const sq1 = inRect(1, 3, 1, 3);
const sq2 = inRect(2, 4, 2, 4);
const r6x = inRect(-1, 3, 0, 2);
const r6y = inRect(0, 3, 1, 4);
const right: Test = (x) => x >= 0;
const strip: Test = (_x, y) => y >= -1 && y <= 0;
const r3 = inRect(1, 3, 1, 2);
const r4 = inRect(-1, 3, 0, 2);
const ann: Test = (x, y) => x * x + y * y >= 1 && x * x + y * y <= 4;
const under: Test = (x, y) => y < x * x;
const parab: Pt[] = Array.from({ length: 81 }, (_, i) => {
  const x = -3 + (6 * i) / 80;
  return [x, x * x];
});

const H15: Record<string, Exercise> = {
  "5": {
    text: "X = [1, 3] × [1, 3], Y = [2, 4] × [2, 4]",
    lo: -1,
    hi: 5,
    outlines: [rect(1, 3, 1, 3), rect(2, 4, 2, 4)],
    panels: four(sq1, sq2, [
      "The two squares together, overlap and all.",
      "The small square [2, 3] × [2, 3] where they overlap.",
      "X with its top-right corner square [2, 3] × [2, 3] cut away (the cut edges belong to Y, so they are not in X − Y).",
      "Y with its bottom-left corner square cut away.",
    ]),
  },
  "6": {
    text: "X = [−1, 3] × [0, 2], Y = [0, 3] × [1, 4]",
    lo: -2,
    hi: 5,
    outlines: [rect(-1, 3, 0, 2), rect(0, 3, 1, 4)],
    panels: four(r6x, r6y, [
      "The wide rectangle and the tall one together.",
      "The overlap [0, 3] × [1, 2].",
      "X without the overlap: an L shape made of [−1, 0) × [0, 2] and [0, 3] × [0, 1).",
      "Y without the overlap: [0, 3] × (2, 4].",
    ]),
  },
  "7": {
    text: "X = {(x, y) : x² + y² ≤ 1}, Y = {(x, y) : x ≥ 0}",
    lo: -2.2,
    hi: 2.2,
    outlines: [circ(1), [[0, -9], [0, 9]]],
    panels: four(disc, right, [
      "The whole right half-plane together with the left half of the disc.",
      "The right half of the disc.",
      "The left half of the disc, without the segment on the y-axis.",
      "The right half-plane with the closed right half-disc removed: the arc of the circle goes too, since it is in X.",
    ]),
  },
  "8": {
    text: "X = {(x, y) : x² + y² ≤ 1}, Y = {(x, y) : −1 ≤ y ≤ 0}",
    lo: -2.2,
    hi: 2.2,
    outlines: [circ(1), [[-9, 0], [9, 0]], [[-9, -1], [9, -1]]],
    panels: four(disc, strip, [
      "The horizontal strip between y = −1 and y = 0, with the upper half of the disc on top.",
      "The lower half of the disc.",
      "The upper half of the disc, without the segment on the x-axis.",
      "The strip with the lower half-disc cut out of it.",
    ]),
  },
};

const H16: Record<string, Exercise> = {
  "3": {
    text: "X = [1, 3] × [1, 2]",
    lo: -1,
    hi: 4,
    outlines: [rect(1, 3, 1, 2), rect(0, 2, 0, 3)],
    panels: [
      { label: "X", f: r3, note: "A filled rectangle, 2 wide and 1 tall." },
      { label: "X̄", f: not(r3), note: "Everything in the plane except that rectangle (its edges are in X, so not in X̄)." },
      { label: "X̄ ∩ ([0, 2] × [0, 3])", f: and(not(r3), inRect(0, 2, 0, 3)), note: "The rectangle [0, 2] × [0, 3] with the square [1, 2] × [1, 2] cut out as a notch in the middle of its right side." },
    ],
  },
  "4": {
    text: "X = [−1, 3] × [0, 2]",
    lo: -3,
    hi: 5,
    outlines: [rect(-1, 3, 0, 2), rect(-2, 4, -1, 3)],
    panels: [
      { label: "X", f: r4, note: "A filled rectangle, 4 wide and 2 tall." },
      { label: "X̄", f: not(r4), note: "Everything outside that rectangle." },
      { label: "X̄ ∩ ([−2, 4] × [−1, 3])", f: and(not(r4), inRect(-2, 4, -1, 3)), note: "A rectangular frame, one unit wide, around X." },
    ],
  },
  "5": {
    text: "X = {(x, y) : 1 ≤ x² + y² ≤ 4}",
    lo: -3,
    hi: 3,
    outlines: [circ(1), circ(2)],
    panels: [
      { label: "X", f: ann, note: "A ring (annulus) between the circles of radius 1 and 2, both circles included." },
      { label: "X̄", f: not(ann), note: "The open unit disc, together with everything outside the circle of radius 2." },
    ],
  },
  "6": {
    text: "X = {(x, y) : y < x²}",
    lo: -3,
    hi: 3,
    outlines: [parab],
    panels: [
      { label: "X", f: under, note: "Everything strictly below the parabola y = x² (draw the parabola dashed)." },
      { label: "X̄", f: not(under), note: "Everything on or above the parabola y = x²." },
    ],
  },
};

const COLLECTIONS: Record<string, Record<string, Exercise>> = { h15: H15, h16: H16 };

export function SetOps({ set: which = "h15" }: { set?: string }) {
  const EX = COLLECTIONS[which] ?? H15;
  const keys = Object.keys(EX);
  const [ex, setEx] = useState(keys[0]);
  const [panel, setPanel] = useState(0);
  const e = EX[ex];
  const p = e.panels[Math.min(panel, e.panels.length - 1)];
  const id = useId().replace(/:/g, "");
  const img = useRef<SVGImageElement>(null);
  const sc = W / (e.hi - e.lo);
  const px = (x: number) => (x - e.lo) * sc;
  const py = (y: number) => (e.hi - y) * sc;

  useEffect(() => {
    const n = 2 * W;
    const c = document.createElement("canvas");
    c.width = n;
    c.height = n;
    const ctx = c.getContext("2d");
    if (!ctx || !img.current) return;
    const data = ctx.createImageData(n, n);
    for (let j = 0; j < n; j++) {
      const y = e.hi - ((j + 0.5) / n) * (e.hi - e.lo);
      for (let i = 0; i < n; i++) {
        const x = e.lo + ((i + 0.5) / n) * (e.hi - e.lo);
        if (p.f(x, y)) {
          const k = 4 * (j * n + i);
          data.data[k] = data.data[k + 1] = data.data[k + 2] = data.data[k + 3] = 255;
        }
      }
    }
    ctx.putImageData(data, 0, 0);
    img.current.setAttribute("href", c.toDataURL());
  }, [e, p]);

  const ticks: number[] = [];
  for (let t = Math.ceil(e.lo); t <= Math.floor(e.hi); t++) if (t !== 0) ticks.push(t);

  return (
    <Viz label="Shade it, then compare">
      <Controls>
        <Choice
          label="Exercise"
          options={keys.map((k) => ({ value: k, label: `Exercise ${k}` }))}
          value={ex}
          onChange={(v) => {
            setEx(v);
            setPanel(0);
          }}
        />
      </Controls>
      <p style={{ textAlign: "center", margin: "0.5rem 0" }}>{e.text}</p>
      <Controls>
        <Choice label="Set to shade" options={e.panels.map((q, k) => ({ value: String(k), label: q.label }))} value={String(panel)} onChange={(v) => setPanel(Number(v))} />
      </Controls>
      <div style={{ textAlign: "center" }}>
        <svg viewBox={`0 0 ${W} ${W}`} role="img" aria-label={`The set ${p.label}`} style={{ width: "100%", maxWidth: W }}>
          <defs>
            <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={W}>
              <image ref={img} x={0} y={0} width={W} height={W} preserveAspectRatio="none" />
            </mask>
            <clipPath id={`${id}-c`}>
              <rect x={0} y={0} width={W} height={W} />
            </clipPath>
          </defs>
          <rect x={0} y={0} width={W} height={W} fill="var(--link)" opacity={0.4} mask={`url(#${id}-m)`} />
          {ticks.map((t) => (
            <g key={t} stroke="currentColor" strokeOpacity={0.12}>
              <line x1={px(t)} y1={0} x2={px(t)} y2={W} />
              <line x1={0} y1={py(t)} x2={W} y2={py(t)} />
            </g>
          ))}
          <line x1={0} y1={py(0)} x2={W} y2={py(0)} stroke="currentColor" strokeWidth={1.2} />
          <line x1={px(0)} y1={0} x2={px(0)} y2={W} stroke="currentColor" strokeWidth={1.2} />
          {ticks.map((t) => (
            <g key={`l${t}`} className="geo-small">
              <text x={px(t)} y={py(0) + 15} textAnchor="middle">
                {t}
              </text>
              <text x={px(0) - 5} y={py(t) + 4} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          <g clipPath={`url(#${id}-c)`}>
            {e.outlines.map((o, k) => (
              <polyline key={k} points={o.map(([x, y]) => `${px(x)},${py(y)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} strokeDasharray="5 4" />
            ))}
          </g>
        </svg>
      </div>
      <Readout>
        {p.label}: {p.note}
      </Readout>
    </Viz>
  );
}
