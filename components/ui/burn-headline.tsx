import { Fragment, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

/**
 * The signature headline reveal. Each character sweeps through the burn
 * gradient, sharpens, lifts and fades in, staggered by about 20ms. Words stay
 * unbreakable. Screen readers get the plain headline through aria-label, and
 * with reduced motion the headline simply appears, fully formed.
 */
export function BurnHeadline({
  text,
  as: Tag = "h1",
  className,
}: {
  text: string;
  as?: "h1" | "h2";
  className?: string;
}) {
  let index = 0;
  const words = text.split(" ");
  return (
    <Tag aria-label={text} className={cn("text-balance", className)}>
      {words.map((word, w) => (
        <Fragment key={w}>
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, c) => {
              const style = { "--i": index++ } as CSSProperties;
              return (
                <span key={c} className="burn-char" style={style}>
                  {char}
                </span>
              );
            })}
          </span>
          {w < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
