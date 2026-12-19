/** Shared layout for drawn rooted trees: leaves spaced evenly left to right, parents centred over their children. */
export type TNode = { label: string; kids: number[]; sub?: string };

export function layoutTree(nodes: TNode[], root: number, width: number, top = 22, gap = 46): { pos: [number, number][]; depth: number } {
  const x = new Array(nodes.length).fill(0);
  const y = new Array(nodes.length).fill(0);
  let slot = 0;
  let depth = 0;
  const place = (u: number, d: number): number => {
    y[u] = d;
    depth = Math.max(depth, d);
    const kids = nodes[u].kids.filter((k) => k >= 0);
    if (!kids.length) {
      x[u] = slot++;
      return x[u];
    }
    const xs = kids.map((k) => place(k, d + 1));
    x[u] = (xs[0] + xs[xs.length - 1]) / 2;
    return x[u];
  };
  if (nodes.length) place(root, 0);
  const span = Math.max(slot - 1, 1);
  return { pos: x.map((xi, i) => [20 + (xi / span) * (width - 40), top + y[i] * gap] as [number, number]), depth };
}
