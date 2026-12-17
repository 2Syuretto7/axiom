"use client";

import { Viz } from "./parts";

/**
 * Figures redrawn from Velleman's How to Prove It, for the exercises that are read off a picture.
 * Each is a faithful copy of the book's figure: same points, same labels, same arrows.
 */

type Node = { id: string; x: number; y: number; loop?: [number, number] };
type Edge = [string, string, number?];

function Graph({ name, nodes, edges, w, h, caption }: { name: string; nodes: Node[]; edges: Edge[]; w: number; h: number; caption?: string }) {
  const at = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const r = 13;
  return (
    <figure style={{ margin: 0, textAlign: "center" }}>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Directed graph ${caption ?? ""}`} style={{ width: "100%", maxWidth: w }}>
        <defs>
          <marker id={`bf-${name}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
          </marker>
        </defs>
        {edges.map(([p, q, bend = 0], k) => {
          const a = at[p];
          const b = at[q];
          if (p === q) {
            const [ox, oy] = a.loop ?? [0, -1];
            return <circle key={k} cx={a.x + ox * 23} cy={a.y + oy * 23} r={10} fill="none" stroke="var(--link)" strokeWidth={1.8} />;
          }
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const ux = dx / d;
          const uy = dy / d;
          const nx = -uy * bend;
          const ny = ux * bend;
          const sx = a.x + ux * r;
          const sy = a.y + uy * r;
          const ex = b.x - ux * (r + 2);
          const ey = b.y - uy * (r + 2);
          const mx = (a.x + b.x) / 2 + nx;
          const my = (a.y + b.y) / 2 + ny;
          return <path key={k} d={`M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`} fill="none" stroke="var(--link)" strokeWidth={1.8} markerEnd={`url(#bf-${name})`} />;
        })}
        {nodes.map((n) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={r} fill="var(--canvas)" stroke="currentColor" strokeWidth={1.5} />
            <text x={n.x} y={n.y + 5} textAnchor="middle" className="geo-small" style={{ fontStyle: /[a-z]/.test(n.id) ? "italic" : undefined }}>
              {n.id}
            </text>
          </g>
        ))}
      </svg>
      {caption ? <figcaption style={{ fontSize: 14 }}>{caption}</figcaption> : null}
    </figure>
  );
}

/** Four points a, b (bottom left), c, d in a square, as in the book. */
const sq = (loops: Record<string, [number, number]> = {}): Node[] => [
  { id: "a", x: 40, y: 45, loop: loops.a },
  { id: "c", x: 160, y: 45, loop: loops.c },
  { id: "b", x: 40, y: 165, loop: loops.b },
  { id: "d", x: 160, y: 165, loop: loops.d },
];

/** Velleman 4.3, exercise 4: four directed graphs. */
export function FigRel43() {
  return (
    <Viz label="The figure from the book">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, alignItems: "end" }}>
        <Graph name="a" w={200} h={210} caption="(a)" nodes={sq({ c: [1, 0] })} edges={[["a", "c"], ["c", "c"], ["d", "a"], ["b", "d", 14], ["d", "b", 14]]} />
        <Graph name="b" w={200} h={210} caption="(b)" nodes={sq()} edges={[["a", "b", 14], ["b", "a", 14], ["a", "d"], ["b", "d"]]} />
        <Graph name="c" w={200} h={210} caption="(c)" nodes={sq({ a: [-1, 0], c: [1, 0], b: [-1, 0], d: [1, 0] })} edges={[["a", "a"], ["c", "c"], ["b", "b"], ["d", "d"], ["b", "d", 14], ["d", "b", 14]]} />
        <Graph name="d" w={200} h={210} caption="(d)" nodes={sq()} edges={[["a", "c"], ["a", "b"], ["a", "d"], ["c", "d"], ["b", "d"]]} />
      </div>
    </Viz>
  );
}

/** Velleman 4.4, exercise 3(a): a relation on {1, 2, 3, 4}. */
export function FigOrder44() {
  const nodes: Node[] = [
    { id: "3", x: 45, y: 45, loop: [-0.7, -0.7] },
    { id: "4", x: 195, y: 45, loop: [0.7, -0.7] },
    { id: "2", x: 120, y: 120, loop: [-1, 0.3] },
    { id: "1", x: 120, y: 215, loop: [-0.8, 0.6] },
  ];
  return (
    <Viz label="The figure from the book">
      <Graph
        name="ord"
        w={240}
        h={250}
        nodes={nodes}
        edges={[["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["1", "2"], ["2", "3"], ["2", "4"], ["1", "3", -55], ["1", "4", 55]]}
      />
    </Viz>
  );
}

type Col = { name: string; x: number; items: string[] };

function Arrows({ name, cols, edges, labels, h }: { name: string; cols: Col[]; edges: [string, string][]; labels: { text: string; x: number }[]; h: number }) {
  const pos: Record<string, { x: number; y: number }> = {};
  for (const c of cols) {
    const gap = (h - 90) / Math.max(c.items.length, 1);
    c.items.forEach((it, i) => (pos[it] = { x: c.x, y: 70 + gap * (i + 0.5) }));
  }
  const w = cols[cols.length - 1].x + 60;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Arrow diagram" style={{ width: "100%", maxWidth: w }}>
      <defs>
        <marker id={`bf-${name}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
        </marker>
      </defs>
      {cols.map((c) => (
        <g key={c.name}>
          <ellipse cx={c.x} cy={(h + 50) / 2} rx={34} ry={(h - 70) / 2} fill="none" stroke="currentColor" strokeWidth={1.3} />
          <text x={c.x} y={30} textAnchor="middle" className="geo-small" style={{ fontStyle: "italic" }}>
            {c.name}
          </text>
        </g>
      ))}
      {labels.map((l) => (
        <text key={l.text} x={l.x} y={52} textAnchor="middle" className="geo-small" style={{ fontStyle: "italic" }}>
          {l.text}
        </text>
      ))}
      {edges.map(([p, q], k) => {
        const a = pos[p];
        const b = pos[q];
        return <line key={k} x1={a.x + 6} y1={a.y} x2={b.x - 8} y2={b.y} stroke="var(--link)" strokeWidth={1.6} markerEnd={`url(#bf-${name})`} />;
      })}
      {Object.entries(pos).map(([it, p]) => (
        <g key={it}>
          <circle cx={p.x} cy={p.y} r={4} fill="currentColor" />
          <text
            x={p.x + (cols[0].items.includes(it) ? -12 : cols[cols.length - 1].items.includes(it) ? 12 : 0)}
            y={p.y + (cols[0].items.includes(it) || cols[cols.length - 1].items.includes(it) ? 5 : -10)}
            textAnchor="middle"
            className="geo-small"
            style={{ fontStyle: "italic" }}
          >
            {it}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Velleman 4.3, exercise 5: relations R from A to B and S from B to C. */
export function FigCompose43() {
  return (
    <Viz label="The figure from the book">
      <div style={{ textAlign: "center" }}>
        <Arrows
          name="cmp"
          h={290}
          cols={[
            { name: "A", x: 50, items: ["a", "b", "c"] },
            { name: "B", x: 180, items: ["d", "e", "f", "g"] },
            { name: "C", x: 310, items: ["x", "y", "z"] },
          ]}
          labels={[
            { text: "R", x: 115 },
            { text: "S", x: 245 },
          ]}
          edges={[
            ["a", "e"],
            ["a", "f"],
            ["b", "d"],
            ["c", "e"],
            ["d", "x"],
            ["e", "y"],
            ["e", "z"],
            ["f", "z"],
            ["g", "y"],
          ]}
        />
      </div>
    </Viz>
  );
}

/** Velleman 5.1, exercise 2(a): a relation f from A to B. */
export function FigFunc51() {
  return (
    <Viz label="The figure from the book">
      <div style={{ textAlign: "center" }}>
        <Arrows
          name="fn"
          h={260}
          cols={[
            { name: "A", x: 50, items: ["a", "b", "c", "d"] },
            { name: "B", x: 190, items: ["x", "y", "z"] },
          ]}
          labels={[{ text: "f", x: 120 }]}
          edges={[
            ["a", "y"],
            ["b", "x"],
            ["c", "y"],
          ]}
        />
      </div>
    </Viz>
  );
}
