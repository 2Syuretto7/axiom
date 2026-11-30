import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { signOut, signOutEverywhere } from "@/app/actions/auth";
import { Frame } from "@/components/layout/frame";
import { Spending } from "@/components/settings/spending";
import { ThemeSwitch } from "@/components/settings/theme-switch";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { requireLearnerId } from "@/lib/auth/session";
import { liveSessionCount } from "@/lib/auth/store";
import { hasAi } from "@/lib/ai/client";
import { currentSpend, spendByPurpose } from "@/lib/ai/usage";
import { db } from "@/lib/db/client";

export const metadata: Metadata = { title: "Settings" };

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-10">
      <h2 className="font-mono text-mono-section uppercase text-fg-faint">{label}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

async function Devices() {
  const learnerId = await requireLearnerId();
  const n = await liveSessionCount(db(), learnerId);
  return (
    <>
      <p className="text-body text-fg-secondary">
        Signed in on {n} {n === 1 ? "device" : "devices"}.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <form action={signOut}>
          <Button type="submit" variant="secondary">
            Sign out
          </Button>
        </form>
        <form action={signOutEverywhere}>
          <Button type="submit" variant="secondary">
            Sign out everywhere
          </Button>
        </form>
      </div>
    </>
  );
}

async function AiSpending() {
  await requireLearnerId();
  const now = new Date();
  const [spend, byPurpose] = await Promise.all([
    currentSpend(db(), now),
    spendByPurpose(db(), now),
  ]);
  return <Spending {...spend} configured={hasAi()} byPurpose={byPurpose} />;
}

export default function SettingsPage() {
  return (
    <Frame
      headerRight={
        <TextLink href="/" className="text-small">
          Home
        </TextLink>
      }
    >
      <main id="main" className="flex-1 py-12">
        <Eyebrow>Account</Eyebrow>
        <h1 className="mt-3 text-page-title">Settings</h1>
        <div className="mt-10 max-w-measure">
          <Section label="Appearance">
            <ThemeSwitch />
          </Section>
          <Section label="AI spending">
            <Suspense fallback={<p className="text-body text-fg-faint">Adding up this month…</p>}>
              <AiSpending />
            </Suspense>
          </Section>
          <Section label="Devices">
            <Suspense fallback={<p className="text-body text-fg-faint">Checking devices…</p>}>
              <Devices />
            </Suspense>
          </Section>
        </div>
      </main>
    </Frame>
  );
}
