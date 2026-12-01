import { palette } from "@/lib/design/palette";

/**
 * Axiom's mark for icons: the turnstile, ⊢, "it can be proved", in white on
 * the dark canvas. Drawn with boxes so the image renderer needs no font.
 * `inset` is the share of the side left clear around it, more for an icon
 * the platform may crop to a circle.
 */
export function Mark({ size, inset }: { size: number; inset: number }) {
  const box = size * (1 - 2 * inset);
  const stroke = Math.max(2, Math.round(box * 0.11));
  const height = Math.round(box * 0.72);
  const width = Math.round(box * 0.6);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: palette.gray900,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", width, height }}>
        <div style={{ width: stroke, height, background: palette.white }} />
        <div style={{ width: width - stroke, height: stroke, background: palette.white }} />
      </div>
    </div>
  );
}
