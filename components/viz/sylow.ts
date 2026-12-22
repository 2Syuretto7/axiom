import { low } from "./groups";

/** Arithmetic of Sylow's theorems for a hypothetical simple group of order n. */
export type Prime = { p: number; a: number; m: number; options: number[] };
export function sylowData(n: number): Prime[] {
  const out: Prime[] = [];
  let r = n;
  for (let p = 2; r > 1; p++) {
    if (r % p) continue;
    let a = 0;
    while (r % p === 0) {
      r /= p;
      a++;
    }
    const m = n / p ** a;
    out.push({ p, a, m, options: Array.from({ length: m }, (_, i) => i + 1).filter((d) => m % d === 0 && d % p === 1 % p) });
  }
  return out;
}
/** Does n divide k!/2, as it must if a simple group of order n has a proper subgroup of index k? */
export function fits(n: number, k: number): boolean {
  let r = n;
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  // k!/2 = 1 · 3 · 4 · … · k
  for (let i = 3; i <= k && r > 1; i++) r /= g(r, i);
  return r === 1;
}
export type Verdict = { tool: "prime" | "power" | "alone" | "odd" | "index" | "count" | "open"; text: string; left: Prime[] };
/** The first standard argument that rules out a simple group of order n, if one of the easy ones does. */
export function verdict(n: number): Verdict {
  const data = sylowData(n);
  if (data.length === 1) {
    const { p, a } = data[0];
    return a === 1 ? { tool: "prime", text: `${n} is prime, so the group is cyclic, and it is simple.`, left: data } : { tool: "power", text: `${n} is a power of ${p}, so the centre is a non-trivial normal subgroup.`, left: data };
  }
  const alone = data.find((d) => d.options.length === 1);
  if (alone) return { tool: "alone", text: `n${low(alone.p)} can only be 1, so the Sylow ${alone.p}-subgroup is normal.`, left: data };
  if (n % 4 === 2) return { tool: "odd", text: `${n} is twice an odd number, so there is a normal subgroup of index 2.`, left: data };
  const left = data.map((d) => ({ ...d, options: d.options.filter((k) => k > 1 && fits(n, k)) }));
  const stuck = left.find((d) => !d.options.length);
  if (stuck) {
    const tried = data.find((d) => d.p === stuck.p)!.options.filter((k) => k > 1);
    return { tool: "index", text: `A simple group would have ${tried.join(" or ")} Sylow ${stuck.p}-subgroups and so embed in A${tried.length > 1 ? "ₖ for one of those k" : low(tried[0])}, but ${n} does not divide ${tried.length > 1 ? "k!/2 for those k" : `${tried[0]}!/2`}.`, left };
  }
  const primes = left.filter((d) => d.a === 1);
  const used = primes.map((d) => ({ p: d.p, k: Math.min(...d.options) }));
  const total = used.reduce((s, u) => s + u.k * (u.p - 1), 0);
  // A Sylow subgroup of non-prime order needs room as well: two of them, meeting in at most half, add this much.
  const other = left.find((d) => d.a > 1);
  const room = other ? other.p ** other.a + other.p ** (other.a - 1) * (other.p - 1) - 1 : 0;
  if (used.length && total + room >= n)
    return { tool: "count", text: `Counting: at least ${used.map((u) => `${u.k} · ${u.p - 1} elements of order ${u.p}`).join(" and ")}${other && total < n ? `, which leaves no room for more than one Sylow ${other.p}-subgroup` : ", too many"}.`, left };
  return { tool: "open", text: "None of these quick arguments settles it.", left };
}
