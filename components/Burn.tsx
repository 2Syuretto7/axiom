// The headline burn: each character sweeps through the burn gradient, sharpens and lifts into
// place. Screen readers get the plain headline. Words never break inside.
export function Burn({ text, className = "" }: { text: string; className?: string }) {
  let index = 0;
  const words = text.split(" ");
  return (
    <h1 className={className} aria-label={text}>
      {words.map((word, w) => (
        <span key={w} aria-hidden="true">
          <span className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, c) => (
              <span key={c} className="burn-char" style={{ ["--i" as string]: index++ }}>
                {char}
              </span>
            ))}
          </span>
          {w < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}
