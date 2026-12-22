import { describe, expect, it } from "vitest";
import { enumerate } from "@/components/viz/cosetenum";
import { sylowData, verdict } from "@/components/viz/sylow";

const index = (gens: string, rel: string[], sub: string[]) => {
  const steps = enumerate(gens, rel, sub);
  const last = steps[steps.length - 1];
  for (const c of last.live)
    for (const w of rel) expect([...w].reduce((x, l) => last.to[l][x]!, c)).toBe(c);
  for (const w of sub) expect([...w].reduce((x, l) => last.to[l][x]!, 0)).toBe(0);
  return last.live.length;
};

describe("coset enumeration", () => {
  it("finds the indices of Artin 7.11", () => {
    expect(index("xyz", ["xxx", "yy", "zz", "xyz"], ["z"])).toBe(3);
    expect(index("xy", ["xxx", "yyy", "xyxy"], ["x"])).toBe(4);
    expect(index("xy", ["xxx", "yyy", "yxyxy"], ["y"])).toBe(1);
    expect(index("xy", ["xxx", "yyyy", "xyxy"], ["x"])).toBe(8);
  });
  it("finds orders from the trivial subgroup", () => {
    expect(index("xy", ["xxxx", "yy", "yxyx"], [])).toBe(8);
    expect(index("xy", ["xxYY", "XyxY".replace("Y", "y")], [])).toBe(8);
    expect(index("xy", ["xxxxx", "yy", "xyxyxy"], [])).toBe(60);
  });
});

describe("Sylow arithmetic", () => {
  it("lists the possible numbers of Sylow subgroups", () => {
    expect(sylowData(60).map((d) => d.options)).toEqual([[1, 3, 5, 15], [1, 4, 10], [1, 6]]);
  });
  it("never rules out an order that has a simple group", () => {
    for (const n of [60, 168, 360, 504, 660]) expect(verdict(n).tool).toBe("open");
  });
});
