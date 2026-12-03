import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { signOut, signOutEverywhere } from "@/app/actions/auth";
import { AppShell } from "@/components/layout/app-shell";
import { Spending } from "@/components/settings/spending";
import { InstallApp } from "@/components/settings/install-app";
import { ThemeSwitch } from "@/components/settings/theme-switch";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireLearnerId } from "@/lib/auth/session";
import { liveSessionCount } from "@/lib/auth/store";
import { hasAi } from "@/lib/ai/client";
import { spendByPurpose, spentThisMonth } from "@/lib/ai/usage";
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
  const [spentUsd, byPurpose] = await Promise.all([
    spentThisMonth(db(), now),
    spendByPurpose(db(), now),
  ]);
  return <Spending spentUsd={spentUsd} configured={hasAi()} byPurpose={byPurpose} />;
}

export default function SettingsPage() {
  return (
    <AppShell>
      <main id="main" className="flex-1 pt-8 pb-20">
        <Eyebrow>Account</Eyebrow>
        <h1 className="mt-3 text-page-title">Settings</h1>
        <div className="mt-10 max-w-measure">
          <Section label="Appearance">
            <ThemeSwitch />
          </Section>
          <Section label="On this device">
            <InstallApp />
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
    </AppShell>
  );
}
