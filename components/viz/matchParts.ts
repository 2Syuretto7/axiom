/** Bipartite graphs for the matching visualisations: left vertices 0..m-1, right vertices 0..n-1, edges as [left, right]. */
export type BEdge = [number, number];

/** For each left vertex, its right partner or -1. */
export type Matching = number[];

/**
 * One phase of Lovász's search (section 10.4): grow the set S of left vertices reachable from unmatched left
 * vertices by alternating paths. Returns an augmenting path (left, right, left, right, ...) or, if none exists,
 * the sets S and T = N(S).
 */
export function searchAugmenting(m: number, n: number, edges: BEdge[], match: Matching): { path: number[] | null; S: number[]; T: number[] } {
  const partnerOfRight = new Array(n).fill(-1);
  match.forEach((r, l) => {
    if (r >= 0) partnerOfRight[r] = l;
  });
  const parentRight = new Array(n).fill(-1);
  const inS = new Array(m).fill(false);
  const queue: number[] = [];
  for (let l = 0; l < m; l++) {
    if (match[l] < 0) {
      inS[l] = true;
      queue.push(l);
    }
  }
  const T: number[] = [];
  for (let i = 0; i < queue.length; i++) {
    const l = queue[i];
    for (const [a, r] of edges) {
      if (a !== l || parentRight[r] >= 0) continue;
      parentRight[r] = l;
      T.push(r);
      const next = partnerOfRight[r];
      if (next < 0) {
        const path = [r];
        let cur = l;
        for (;;) {
          path.unshift(cur);
          const back = match[cur];
          if (back < 0) break;
          path.unshift(back);
          cur = parentRight[back];
        }
        return { path, S: queue.filter((x) => inS[x]), T };
      }
      if (!inS[next]) {
        inS[next] = true;
        queue.push(next);
      }
    }
  }
  return { path: null, S: queue, T };
}

/** Flip an augmenting path: its edges not in the matching go in, those in it come out. */
export function augment(match: Matching, path: number[]): Matching {
  const out = [...match];
  for (let i = 0; i + 1 < path.length; i += 2) out[path[i]] = path[i + 1];
  return out;
}

export function maximumMatching(m: number, n: number, edges: BEdge[]): { match: Matching; S: number[]; T: number[] } {
  let match: Matching = new Array(m).fill(-1);
  for (;;) {
    const res = searchAugmenting(m, n, edges, match);
    if (!res.path) return { match, S: res.S, T: res.T };
    match = augment(match, res.path);
  }
}
