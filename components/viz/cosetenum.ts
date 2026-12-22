/** Coset enumeration by the rules of Artin 7.11.3, recorded step by step. Capital letters are inverses. */
export type Snapshot = { note: string; kind: "start" | "new" | "deduce" | "merge" | "done"; to: Record<string, (number | undefined)[]>; live: number[]; names: number[] };
const flip = (l: string) => (l === l.toLowerCase() ? l.toUpperCase() : l.toLowerCase());
const plain = (l: string) => (l === l.toLowerCase() ? l : `${l.toLowerCase()}⁻¹`);

/** Follow w from c as far as the known arrows go; returns the coset reached and the letters used. */
export function trace(to: Snapshot["to"], w: string, c: number): [number, number] {
  let k = 0;
  for (; k < w.length; k++) {
    const d = to[w[k]][c];
    if (d === undefined) break;
    c = d;
  }
  return [c, k];
}
export const invert = (w: string) => [...w].reverse().map(flip).join("");

export function enumerate(gens: string, relators: string[], sub: string[], limit = 200): Snapshot[] {
  const letters = [...gens].flatMap((g) => [g, flip(g)]);
  const to: Record<string, (number | undefined)[]> = Object.fromEntries(letters.map((l) => [l, [undefined]]));
  let live = [0];
  let count = 1;
  const out: Snapshot[] = [];
  const save = (kind: Snapshot["kind"], note: string) => out.push({ kind, note, live: [...live], names: live.map((c) => c + 1), to: Object.fromEntries(letters.map((l) => [l, [...to[l]]])) });
  const n = (c: number) => String(c + 1);

  /** Set c·l = d; when that contradicts a known arrow, merge the two cosets. */
  function join(c: number, l: string, d: number): string {
    const queue: [number, number][] = [];
    const put = (x: number, g: string, y: number) => {
      const old = to[g][x];
      const back = to[flip(g)][y];
      if (old !== undefined && old !== y) queue.push([old, y]);
      if (back !== undefined && back !== x) queue.push([back, x]);
      if (old === undefined && back === undefined) {
        to[g][x] = y;
        to[flip(g)][y] = x;
      }
    };
    put(c, l, d);
    const merged: string[] = [];
    while (queue.length) {
      const [p, q] = queue.shift()!;
      if (p === q) continue;
      const [keep, drop] = [Math.min(p, q), Math.max(p, q)];
      merged.push(`${n(drop)} = ${n(keep)}`);
      live = live.filter((x) => x !== drop);
      const moved: [string, number][] = [];
      for (const g of letters) {
        const y = to[g][drop];
        if (y === undefined) continue;
        to[g][drop] = undefined;
        if (to[flip(g)][y] === drop) to[flip(g)][y] = undefined;
        moved.push([g, y === drop ? keep : y]);
      }
      queue.forEach((pair) => pair.forEach((x, i) => x === drop && (pair[i] = keep)));
      for (const [g, y] of moved) put(keep, g, y);
    }
    return [...new Set(merged)].join(", ");
  }
  /** Look for a row with one gap, or one that closes wrongly. */
  function scan(): boolean {
    const rows = [...sub.map((w): [string, number, string] => [w, 0, "generates H"]), ...live.flatMap((c) => relators.map((w): [string, number, string] => [w, c, "is a relator"]))];
    for (const [w, c, why] of rows) {
      const [f, i] = trace(to, w, c);
      const [b, j] = trace(to, invert(w), c);
      const word = [...w].map(plain).join("");
      if (i === w.length ? f === c : i + j < w.length - 1) continue;
      if (i === w.length) {
        const m = join(w.length > 1 ? trace(to, w.slice(0, -1), c)[0] : c, w[w.length - 1], c);
        save("merge", `${word} ${why}, so it must bring ${n(c)} back to ${n(c)}, but it leads to ${n(f)}. Coincidence: ${m}.`);
      } else {
        const m = join(f, w[i], b);
        save(m ? "merge" : "deduce", `The row of ${word} at ${n(c)} has one gap: ${plain(w[i])} must send ${n(f)} to ${n(b)}.${m ? ` That forces a coincidence: ${m}.` : ""}`);
      }
      return true;
    }
    return false;
  }
  save("start", "Coset 1 is H itself. Nothing else is known.");
  while (out.length < limit) {
    if (scan()) continue;
    const gap = live.flatMap((c) => [...gens].map((g): [number, string] => [c, g])).find(([c, g]) => to[g][c] === undefined) ?? live.flatMap((c) => letters.map((g): [number, string] => [c, g])).find(([c, g]) => to[g][c] === undefined);
    if (!gap) break;
    const [c, g] = gap;
    const fresh = count++;
    letters.forEach((l) => to[l].push(undefined));
    live.push(fresh);
    join(c, g, fresh);
    save("new", `Nothing more follows, so name a new coset: ${plain(g)} sends ${n(c)} to ${n(fresh)}.`);
  }
  save("done", `Every row closes. There are ${live.length} ${live.length === 1 ? "coset" : "cosets"}, so [G : H] = ${live.length}.`);
  return out;
}
