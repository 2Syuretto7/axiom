/** 2π-periodic examples on (−π, π] with explicit real Fourier series f ~ a₀ + Σ (aₙ cos nx + bₙ sin nx). */
export type FKey = "square" | "saw" | "abs" | "parab";

export const FEX: Record<FKey, { name: string; f: (x: number) => number; a0: number; a: (n: number) => number; b: (n: number) => number; norm2: number }> = {
  square: { name: "square wave sgn x", f: (x) => (x > 0 ? 1 : x < 0 ? -1 : 0), a0: 0, a: () => 0, b: (n) => (n % 2 === 1 ? 4 / (Math.PI * n) : 0), norm2: 1 },
  saw: { name: "sawtooth x", f: (x) => x, a0: 0, a: () => 0, b: (n) => (2 * (n % 2 === 1 ? 1 : -1)) / n, norm2: (Math.PI * Math.PI) / 3 },
  abs: { name: "triangle |x|", f: (x) => Math.abs(x), a0: Math.PI / 2, a: (n) => (n % 2 === 1 ? -4 / (Math.PI * n * n) : 0), b: () => 0, norm2: (Math.PI * Math.PI) / 3 },
  parab: { name: "x²", f: (x) => x * x, a0: (Math.PI * Math.PI) / 3, a: (n) => (4 * (n % 2 === 0 ? 1 : -1)) / (n * n), b: () => 0, norm2: Math.pow(Math.PI, 4) / 5 },
};

/** Reduce x to (−π, π]. */
export function wrap(x: number): number {
  const t = (x + Math.PI) % (2 * Math.PI);
  return (t <= 0 ? t + 2 * Math.PI : t) - Math.PI;
}

/** The N-th partial sum s_N, or the Fejér mean σ_N when fejer is true. */
export function partial(key: FKey, N: number, x: number, fejer = false): number {
  const e = FEX[key];
  let s = e.a0;
  for (let n = 1; n <= N; n++) {
    const w = fejer ? 1 - n / (N + 1) : 1;
    s += w * (e.a(n) * Math.cos(n * x) + e.b(n) * Math.sin(n * x));
  }
  return s;
}

export const FKEYS = Object.keys(FEX) as FKey[];
