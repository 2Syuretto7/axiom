import { describe, expect, it } from "vitest";
import { contrast, luminance } from "@/lib/design/contrast";
import { palette } from "@/lib/design/palette";
import { readThemes } from "@/lib/design/read-tokens";

const AA_TEXT = 4.5;

/** Composites an `rgb(r g b / a)` fill over a hex background. */
function blend(fill: string, background: string): string {
  const m = fill.match(/rgb\((\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\)/);
  if (!m) return fill;
  const [r, g, b, a] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  const bg = background.replace("#", "");
  const base = [0, 2, 4].map((i) => parseInt(bg.slice(i, i + 2), 16));
  const mix = [r, g, b].map((c, i) => Math.round(c * a + base[i] * (1 - a)));
  return `#${mix.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}
const AA_UI = 3;
const themes = readThemes();

describe.each([
  ["dark", themes.dark],
  ["light", themes.light],
] as const)("%s theme", (_name, t) => {
  const textRoles = [
    "--text",
    "--text-secondary",
    "--text-faint",
    "--link",
    "--success",
    "--error",
    "--warning",
  ];

  it.each(textRoles)("%s meets AA on the canvas and raised surfaces", (role) => {
    expect(contrast(t[role], t["--bg"])).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrast(t[role], t["--bg-raised"])).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it("the accent on checked choices, the caret and figures is visible against the canvas", () => {
    expect(contrast(t["--focus"], t["--bg"])).toBeGreaterThanOrEqual(AA_UI);
  });

  it.each(["--scrollbar-thumb", "--scrollbar-thumb-hover"])(
    "%s is visible against the canvas and raised surfaces",
    (role) => {
      expect(contrast(t[role], t["--bg"])).toBeGreaterThanOrEqual(AA_UI);
      expect(contrast(t[role], t["--bg-raised"])).toBeGreaterThanOrEqual(AA_UI);
    },
  );

  it("a scrollbar thumb brightens under the pointer", () => {
    expect(contrast(t["--scrollbar-thumb-hover"], t["--bg"])).toBeGreaterThan(
      contrast(t["--scrollbar-thumb"], t["--bg"]),
    );
  });

  it("the active menu item and accent badges stay legible", () => {
    expect(contrast(t["--active-text"], t["--active-fill"])).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrast(t["--badge-text"], t["--badge-fill"])).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it("primary button text is legible before and during the hover wipe", () => {
    expect(contrast(t["--button-text"], t["--button-fill"])).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrast(t["--button-text"], t["--button-wipe"])).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it("success tags are legible on their tinted fill", () => {
    const fill = blend(t["--success-fill"], t["--bg"]);
    expect(contrast(t["--success"], fill)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it("neutral badges are legible", () => {
    expect(contrast(t["--text"], t["--border"])).toBeGreaterThanOrEqual(AA_TEXT);
  });
});

describe("palette", () => {
  it("never uses pure black for the canvas", () => {
    expect(themes.dark["--bg"].toLowerCase()).toBe("#0d0d0d");
  });

  it("the mastered badge is legible", () => {
    expect(
      contrast(themes.dark["--success-strong-text"], themes.dark["--success-strong-fill"]),
    ).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it("the accent scale gets steadily darker from 25 to 900", () => {
    const steps = ["25", "50", "100", "200", "300", "400", "500", "600", "700", "800", "900"];
    const lums = steps.map((s) => luminance(themes.dark[`--accent-${s}`]));
    for (let i = 1; i < lums.length; i++) expect(lums[i]).toBeLessThan(lums[i - 1]);
  });

  it("the TypeScript mirror matches tokens.css", () => {
    expect(palette.gray900.toLowerCase()).toBe(themes.dark["--gray-900"].toLowerCase());
    expect(palette.white.toLowerCase()).toBe(themes.dark["--white"].toLowerCase());
  });
});
