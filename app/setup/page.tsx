import type { Metadata } from "next";
import { Suspense } from "react";
import { SetupFlow } from "@/components/auth/setup-flow";
import { Frame } from "@/components/layout/frame";
import { Eyebrow } from "@/components/ui/eyebrow";

export const metadata: Metadata = { title: "Set up" };

export default function SetupPage() {
  return (
    <Frame>
      <main id="main" className="flex flex-1 flex-col justify-center py-16">
        <div className="w-full max-w-measure">
          <Eyebrow>First time</Eyebrow>
          <h1 className="mt-3 text-h3 sm:text-h3-large">Set up Axiom.</h1>
          <p className="mt-4 text-body text-fg-secondary">
            Axiom will make you a passphrase of six random words. It is the only key to your
            progress: Axiom keeps a one-way hash of it and never the words themselves.
          </p>
          <Suspense>
            <SetupFlow />
          </Suspense>
        </div>
      </main>
    </Frame>
  );
}
