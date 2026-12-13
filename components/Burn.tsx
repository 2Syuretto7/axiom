// The signature headline reveal (specification 8.2). Screen readers get the plain
// headline; the split characters are hidden from them.
export function Burn({ text, className }: { text: string; className?: string }) {
  let index = 0;
  const words = text.split(" ");
  return (
    <h1 className={`burn ${className ?? ""}`} aria-label={text}>
      {words.map((word, w) => (
        <span key={w} aria-hidden="true">
          <span className="word">
            {Array.from(word).map((char, c) => {
              const i = index++;
              return (
                <span key={c} className="char" style={{ ["--i" as string]: i }}>
                  {char}
                </span>
              );
            })}
          </span>
          {w < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}
