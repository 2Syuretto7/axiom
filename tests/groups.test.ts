import { describe, expect, it } from "vitest";
import { type GroupKey, asGroup, centre, classes, commutators, all, dihedral, group, identify, isNormal, normaliser, quotient, semidirect, span, subgroups } from "@/components/viz/groups";

const KEYS: GroupKey[] = ["z12", "v4", "z4z2", "s3", "s4", "a4", "d8", "d12", "d16", "q8", "dic12", "f21", "heis"];

describe("the small groups behind the C2.5 visualisations", () => {
  it("are groups", () => {
    for (const k of KEYS) {
      const G = group(k);
      for (let a = 0; a < G.n; a++) {
        expect(G.mul[0][a]).toBe(a);
        expect(G.mul[a][0]).toBe(a);
        expect(G.mul[a][G.inv[a]]).toBe(0);
        for (let b = 0; b < G.n; b++) for (let c = 0; c < G.n; c++) if (G.mul[G.mul[a][b]][c] !== G.mul[a][G.mul[b][c]]) throw new Error(`${k} is not associative`);
      }
    }
  });
  it("have the subgroups, centres and classes the lessons state", () => {
    const count = (k: GroupKey) => subgroups(group(k)).length;
    expect([count("z12"), count("v4"), count("s3"), count("d8"), count("q8"), count("a4"), count("s4")]).toEqual([6, 5, 6, 10, 6, 10, 30]);
    expect(subgroups(group("a4")).some((H) => H.length === 6)).toBe(false);
    expect(classes(group("d8")).map((c) => c.length)).toEqual([1, 1, 2, 2, 2]);
    expect(classes(group("a4")).map((c) => c.length)).toEqual([1, 3, 4, 4]);
    expect(classes(group("a5")).map((c) => c.length)).toEqual([1, 12, 12, 15, 20]);
    expect(centre(group("d12")).length).toBe(2);
    expect(centre(group("heis")).length).toBe(3);
  });
  it("multiply dihedral elements by rs = sr⁻¹", () => {
    const D = dihedral(12);
    const at = (x: string) => D.names.indexOf(x);
    expect(D.names[D.mul[at("r")][at("s")]]).toBe("sr¹¹");
    expect(D.names[D.mul[at("sr⁹")][at("sr⁶")]]).toBe("r⁹");
  });
  it("identify quotients and subgroups", () => {
    const S4 = group("s4");
    const V = subgroups(S4).find((H) => H.length === 4 && isNormal(S4, H))!;
    expect(identify(quotient(S4, V))).toBe("S₃");
    expect(identify(asGroup(S4, V))).toBe("V₄");
    const D8 = group("d8");
    expect(identify(quotient(D8, centre(D8)))).toBe("V₄");
    expect(commutators(S4, all(S4), all(S4)).length).toBe(12);
    expect(normaliser(D8, span(D8, [4])).length).toBe(4);
    expect(identify(semidirect(5, 2, 4))).toBe("D₁₀");
  });
});
