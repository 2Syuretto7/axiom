"use client";

import { type Group, type Sub, subName, subgroups, within } from "./groups";
import { r1, tap } from "./gparts";

/** The lattice of subgroups of a small group, larger subgroups higher up. */
export function Lattice({
  G,
  label,
  onPick,
  fill,
  edge,
  only,
  name = (H) => subName(G, H),
  width = 460,
  row = 74,
}: {
  G: Group;
  label: string;
  onPick?: (i: number) => void;
  fill: (i: number) => string | undefined;
  edge?: (i: number, j: number) => boolean;
  only?: (H: Sub) => boolean;
  name?: (H: Sub, i: number) => string;
  width?: number;
  row?: number;
}) {
  const all = subgroups(G);
  const show = all.map((_, i) => i).filter((i) => !only || only(all[i]));
  const orders = [...new Set(show.map((i) => all[i].length))].sort((a, b) => a - b);
  const H = orders.length * row + 14;
  const pos = new Map(
    show.map((i) => {
      const peers = show.filter((j) => all[j].length === all[i].length);
      return [i, { x: r1(26 + ((peers.indexOf(i) + 0.5) * (width - 26)) / peers.length), y: H - 24 - orders.indexOf(all[i].length) * row, crowd: peers.length, at: peers.indexOf(i) }];
    }),
  );
  const links = show.flatMap((i) =>
    show
      .filter((j) => all[i].length < all[j].length && within(all[i], all[j]) && !show.some((k) => all[i].length < all[k].length && all[k].length < all[j].length && within(all[i], all[k]) && within(all[k], all[j])))
      .map((j): [number, number] => [i, j]),
  );
  return (
    <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} role="group" aria-label={label}>
      {links.map(([i, j]) => {
        const on = edge?.(i, j);
        return <line key={`${i}-${j}`} x1={pos.get(i)!.x} y1={pos.get(i)!.y} x2={pos.get(j)!.x} y2={pos.get(j)!.y} stroke={on ? "var(--link)" : "currentColor"} strokeOpacity={on ? 1 : 0.3} strokeWidth={on ? 2.2 : 1.2} />;
      })}
      {orders.map((o, l) => (
        <text key={o} x={2} y={H - 20 - l * row} fontSize={11} fill="currentColor" opacity={0.6}>
          {o}
        </text>
      ))}
      {show.map((i) => {
        const p = pos.get(i)!;
        const tone = fill(i);
        // Crowded rows stagger their labels above and below the points.
        const y = p.crowd > 5 && p.at % 2 ? p.y + 19 : p.y - 11;
        return (
          <g key={i} {...(onPick ? tap(`Subgroup ${name(all[i], i)}, order ${all[i].length}`, () => onPick(i), tone !== undefined) : {})}>
            <circle cx={p.x} cy={p.y} r={14} fill="transparent" />
            <circle cx={p.x} cy={p.y} r={6.5} fill={tone ?? "currentColor"} />
            <text x={p.x} y={y} textAnchor="middle" fontSize={p.crowd > 5 ? 11 : 12} fill="currentColor" stroke="var(--canvas)" strokeWidth={3} paintOrder="stroke">
              {name(all[i], i)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
