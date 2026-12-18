/** Functions shared by the calculus visualisations of C1.2, each with a plotting window. */
export type Fn = {
  name: string;
  f: (x: number) => number;
  a: number;
  b: number;
  ymin: number;
  ymax: number;
  /** The exact area (signed integral) over [a, b], when known. */
  exact?: number;
  exactText?: string;
};

export const FNS: Record<string, Fn> = {
  sq: { name: "x²", f: (x) => x * x, a: 0, b: 1, ymin: -0.2, ymax: 1.2, exact: 1 / 3, exactText: "1/3" },
  sq1: { name: "x² + 1", f: (x) => x * x + 1, a: 0, b: 2, ymin: -0.5, ymax: 5.5, exact: 14 / 3, exactText: "14/3" },
  cube: { name: "x³", f: (x) => x ** 3, a: 0, b: 2, ymin: -0.5, ymax: 8.5, exact: 4, exactText: "4" },
  sqrt: { name: "√x", f: (x) => Math.sqrt(x), a: 0, b: 4, ymin: -0.3, ymax: 2.4, exact: 16 / 3, exactText: "16/3" },
  recip: { name: "1/x", f: (x) => 1 / x, a: 1, b: 3, ymin: -0.2, ymax: 1.2, exact: Math.log(3), exactText: "ln 3" },
  sin: { name: "sin x", f: Math.sin, a: 0, b: Math.PI, ymin: -0.2, ymax: 1.2, exact: 2, exactText: "2" },
  sinfull: { name: "sin x", f: Math.sin, a: 0, b: 2 * Math.PI, ymin: -1.2, ymax: 1.2, exact: 0, exactText: "0" },
  exp: { name: "eˣ", f: Math.exp, a: 0, b: 1, ymin: -0.2, ymax: 3, exact: Math.E - 1, exactText: "e − 1" },
  semi: { name: "√(1 − x²)", f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), a: -1, b: 1, ymin: -0.2, ymax: 1.2, exact: Math.PI / 2, exactText: "π/2" },
  cubic: { name: "x³ − 3x", f: (x) => x ** 3 - 3 * x, a: -1, b: 2, ymin: -2.5, ymax: 2.5, exact: -0.75, exactText: "−3/4" },
  line: { name: "2x − 2", f: (x) => 2 * x - 2, a: 0, b: 3, ymin: -2.5, ymax: 4.5, exact: 3, exactText: "3" },
};

export function sum(f: (x: number) => number, a: number, b: number, n: number, rule: "left" | "right" | "mid") {
  const dx = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const x = rule === "left" ? a + i * dx : rule === "right" ? a + (i + 1) * dx : a + (i + 0.5) * dx;
    s += f(x) * dx;
  }
  return s;
}
