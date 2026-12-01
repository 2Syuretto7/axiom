import { describe, expect, it } from "vitest";
import { checkSource } from "../../scripts/check-design.mjs";

const check = (path: string, text: string): string[] => checkSource(path, text);

describe("design check", () => {
  it("accepts token utilities, 2px controls and square surfaces", () => {
    expect(check("components/a.tsx", `<div className="bg-canvas rounded-control" />`)).toEqual([]);
    expect(check("components/a.tsx", `<div className="rounded-app border border-line" />`)).toEqual(
      [],
    );
  });

  it("rejects raw colours outside the token file", () => {
    expect(check("components/a.tsx", `style={{ color: "#ff0000" }}`)).toHaveLength(1);
    expect(check("app/x.css", `a { color: rgb(1 2 3); }`)).toHaveLength(1);
    expect(check("styles/tokens.css", `--x: #ff0000;`)).toEqual([]);
  });

  it("ignores in-page anchors", () => {
    expect(check("app/page.tsx", `<a href="#add">Skip</a>`)).toEqual([]);
  });

  it("rejects larger corners and allows marked round shapes only", () => {
    expect(check("components/a.tsx", `<div className="rounded-lg" />`)).toHaveLength(1);
    expect(check("components/a.tsx", `<div className="rounded-t-[6px]" />`)).toHaveLength(1);
    expect(check("components/a.tsx", `<div className="rounded-full" />`)).toHaveLength(1);
    expect(
      check("components/a.tsx", `{/* design-allow: round */}\n<span className="rounded-full" />`),
    ).toEqual([]);
  });

  it("allows CSS corners only from the radius tokens", () => {
    expect(check("app/a.css", "  border-radius: var(--shape-control);")).toEqual([]);
    expect(check("app/a.css", "  border-radius: var(--shape-control) !important;")).toEqual([]);
    expect(check("app/a.css", "  border-radius: 0;")).toEqual([]);
    expect(check("app/a.css", "  border-radius: 6px;")).toHaveLength(1);
    expect(check("app/a.css", "  border-radius:8px;")).toHaveLength(1);
  });

  it("rejects shadows other than the menu shadow", () => {
    expect(check("components/a.tsx", `<div className="shadow-md" />`)).toHaveLength(1);
    expect(check("components/a.tsx", `<div className="shadow-menu" />`)).toEqual([]);
  });

  it("rejects bold headings", () => {
    expect(check("app/page.tsx", `<h2 className="font-bold">Title</h2>`)).toHaveLength(1);
  });

  it("rejects the reference brand's fonts and accent", () => {
    const font = ["Neue", "Montreal"].join(" ");
    expect(check("app/x.css", `font-family: "PP ${font}";`).length).toBeGreaterThan(0);
    expect(check("app/page.tsx", `const c = "#${"8A05FF"}";`).length).toBeGreaterThan(0);
  });
});
