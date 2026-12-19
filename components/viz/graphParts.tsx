"use client";

/** Shared drawing for the graph theory visualisations: vertices at given positions, edges as lines or arrows. */

export type Pt = [number, number];
export type Edge = [number, number];

export const edgeKey = (u: number, v: number, directed = false) => (directed || u < v ? `${u}-${v}` : `${v}-${u}`);

/** Points on a circle, starting at the top and going clockwise. */
export function circlePoints(n: number, cx: number, cy: number, r: number, turn = 0): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const t = -Math.PI / 2 + turn + (2 * Math.PI * i) / n;
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
  });
}

export function GraphView({
  pos,
  labels,
  edges,
  directed = false,
  width = 300,
  height = 240,
  hotEdges,
  dimEdges,
  hotVertices,
  markVertices,
  edgeLabels,
  onVertexClick,
  selected,
  radius = 13,
  ariaLabel = "graph",
  vertexFill,
}: {
  pos: Pt[];
  labels?: string[];
  edges: Edge[];
  directed?: boolean;
  width?: number;
  height?: number;
  hotEdges?: Set<string>;
  dimEdges?: Set<string>;
  hotVertices?: Set<number>;
  markVertices?: Set<number>;
  edgeLabels?: (string | number)[];
  onVertexClick?: (v: number) => void;
  selected?: number | null;
  radius?: number;
  ariaLabel?: string;
  /** Optional fill colour for each vertex (for colourings); null leaves the default. */
  vertexFill?: (string | null)[];
}) {
  const r = radius;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", maxWidth: width * 1.5, display: "block", margin: "0 auto" }} role="img" aria-label={ariaLabel}>
      {directed ? (
        <defs>
          <marker id="gp-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
          </marker>
          <marker id="gp-head-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
          </marker>
        </defs>
      ) : null}
      {edges.map(([u, v], i) => {
        const key = edgeKey(u, v, directed);
        const hot = hotEdges?.has(key);
        const dim = dimEdges?.has(key);
        const [x1, y1] = pos[u];
        const [x2, y2] = pos[v];
        const dx = x2 - x1;
        const dy = y2 - y1;
        const d = Math.hypot(dx, dy) || 1;
        const sx = x1 + (dx / d) * r;
        const sy = y1 + (dy / d) * r;
        const ex = x2 - (dx / d) * (r + (directed ? 2 : 0));
        const ey = y2 - (dy / d) * (r + (directed ? 2 : 0));
        return (
          <g key={`${key}-${i}`}>
            <line
              x1={sx}
              y1={sy}
              x2={ex}
              y2={ey}
              stroke={hot ? "var(--link)" : "currentColor"}
              strokeWidth={hot ? 3 : 1.5}
              opacity={dim ? 0.2 : hot ? 1 : 0.6}
              markerEnd={directed ? (hot ? "url(#gp-head-hot)" : "url(#gp-head)") : undefined}
            />
            {edgeLabels ? (
              <text x={(x1 + x2) / 2 + (dy / d) * 9} y={(y1 + y2) / 2 - (dx / d) * 9 + 4} fontSize={11} textAnchor="middle" fill="currentColor">
                {edgeLabels[i]}
              </text>
            ) : null}
          </g>
        );
      })}
      {pos.map(([x, y], v) => {
        const hot = hotVertices?.has(v);
        const mark = markVertices?.has(v);
        const own = vertexFill?.[v] ?? null;
        return (
          <g key={v} onClick={onVertexClick ? () => onVertexClick(v) : undefined} style={onVertexClick ? { cursor: "pointer" } : undefined}>
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={own ?? (hot ? "var(--link)" : mark ? "currentColor" : "var(--canvas)")}
              fillOpacity={own ? 0.45 : mark && !hot ? 0.2 : 1}
              stroke={selected === v ? "var(--link)" : "currentColor"}
              strokeWidth={selected === v ? 3 : 1.5}
            />
            <text x={x} y={y + 4} fontSize={11} textAnchor="middle" fill={hot ? "var(--canvas)" : "currentColor"}>
              {labels ? labels[v] : v + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
