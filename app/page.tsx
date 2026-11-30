import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { BurnHeadline } from "@/components/ui/burn-headline";
import { Eyebrow } from "@/components/ui/eyebrow";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export default function Home() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-page flex-col px-4 sm:px-8">
      <header className="flex h-14 shrink-0 items-center border-b border-line">
        <p className="font-mono text-mono-section uppercase text-fg">Axiom</p>
      </header>

      <main id="main" className="flex flex-1 flex-col justify-center py-16 sm:py-24">
        <Eyebrow>Foundations 1 · Opens soon</Eyebrow>
        <BurnHeadline
          text="From counting to the frontier."
          className="mt-4 max-w-[12em] text-h3-large sm:text-h2-small lg:text-display"
        />
        <p className="follow-in mt-6 max-w-measure text-lead text-fg-secondary" style={delay(420)}>
          Mathematics and philosophy, taught from first principles, one connected idea at a time.
        </p>
        <div className="follow-in mt-10" style={delay(520)}>
          <Button href="/learn" disabled>
            Learn
          </Button>
        </div>
        <p className="follow-in mt-4 text-small text-fg-faint" style={delay(620)}>
          Your first lesson opens once Foundations 1 is written.
        </p>
      </main>

      <footer className="flex h-14 shrink-0 items-center border-t border-line">
        <Eyebrow as="span">13 concepts · 0 mastered</Eyebrow>
      </footer>
    </div>
  );
}
