/** Shared pieces for the Boolean algebra vizzes: literals with a bar for complement, and products and sums of them. */

/** A literal: the variable name, with a bar over it when complemented. */
export function Lit({ name, neg }: { name: string; neg: boolean }) {
  return <span style={neg ? { textDecoration: "overline" } : undefined}>{name}</span>;
}

/** A product of literals; bits[i] is 1, 0, or null for a variable not present. An empty product is 1. */
export function Product({ names, bits }: { names: string[]; bits: (number | null)[] }) {
  const lits = names.map((n, i) => ({ n, b: bits[i] })).filter((l) => l.b !== null);
  if (lits.length === 0) return <span>1</span>;
  return (
    <span>
      {lits.map((l) => (
        <Lit key={l.n} name={l.n} neg={l.b === 0} />
      ))}
    </span>
  );
}

/** A sum of products, or 0 when there are none. */
export function SumOfProducts({ names, terms }: { names: string[]; terms: (number | null)[][] }) {
  if (terms.length === 0) return <span>0</span>;
  return (
    <span>
      {terms.map((t, i) => (
        <span key={i}>
          {i > 0 ? " + " : ""}
          <Product names={names} bits={t} />
        </span>
      ))}
    </span>
  );
}

/** A product of sums (the maxterm form); a sum with bit b for variable n uses n when b = 0 and its complement when b = 1. */
export function ProductOfSums({ names, terms }: { names: string[]; terms: number[][] }) {
  if (terms.length === 0) return <span>1</span>;
  return (
    <span>
      {terms.map((t, i) => (
        <span key={i}>
          (
          {names.map((n, j) => (
            <span key={n}>
              {j > 0 ? " + " : ""}
              <Lit name={n} neg={t[j] === 1} />
            </span>
          ))}
          )
        </span>
      ))}
    </span>
  );
}

/** The bits of k as an array of length n, most significant first. */
export const bitsOf = (k: number, n: number) => Array.from({ length: n }, (_, i) => (k >> (n - 1 - i)) & 1);
