import { fmt } from "./plot";

/** Coefficients are stored from the constant term up: [a0, a1, a2, ...]. */
export function polyString(c: number[], v = "x"): string {
  const parts: string[] = [];
  for (let k = c.length - 1; k >= 0; k--) {
    const a = c[k];
    if (a === 0) continue;
    const mag = Math.abs(a);
    const coef = k > 0 && mag === 1 ? "" : fmt(mag);
    const pow = k === 0 ? "" : k === 1 ? v : `${v}${sup(k)}`;
    const sign = a < 0 ? (parts.length ? " − " : "−") : parts.length ? " + " : "";
    parts.push(`${sign}${coef}${pow}`);
  }
  return parts.length ? parts.join("") : "0";
}

const supDigits = "⁰¹²³⁴⁵⁶⁷⁸⁹";
export function sup(n: number): string {
  return String(n)
    .split("")
    .map((d) => supDigits[Number(d)])
    .join("");
}

export function evalPoly(c: number[], x: number): number {
  let r = 0;
  for (let k = c.length - 1; k >= 0; k--) r = r * x + c[k];
  return r;
}

export function trimPoly(c: number[]): number[] {
  const out = [...c];
  while (out.length > 1 && out[out.length - 1] === 0) out.pop();
  return out;
}
