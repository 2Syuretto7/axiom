import type { CSSProperties } from "react";
import { Suspense } from "react";
import { Frame } from "@/components/layout/frame";
import { Button } from "@/components/ui/button";
import { BurnHeadline } from "@/components/ui/burn-headline";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { requireLearnerId } from "@/lib/auth/session";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/** Sends anyone without a valid session to sign in. Renders nothing. */
async function SessionCheck() {
  await requireLearnerId();
  return null;
}

export default function Home() {
  return (
    <Frame
      headerRight={
        <TextLink href="/settings" className="text-small">
          Settings
        </TextLink>
      }
      footer={<Eyebrow as="span">13 concepts · 0 mastered</Eyebrow>}
    >
      <Suspense fallback={null}>
        <SessionCheck />
      </Suspense>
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
    </Frame>
  );
}
