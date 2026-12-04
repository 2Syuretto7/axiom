import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ChangePassphraseForm } from "@/components/settings/change-passphrase-form";
import { Devices } from "@/components/settings/devices";
import { Spending } from "@/components/settings/spending";
import { InstallApp } from "@/components/settings/install-app";
import { ThemeSwitch } from "@/components/settings/theme-switch";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireLearnerId } from "@/lib/auth/session";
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
          {/* Spending and devices are read when the page is asked for, and the
              passphrase comes after them, so all three arrive together: nothing
              already on screen moves when they do, however long the list of
              devices (the layout-shift budget in tests/e2e/budgets.spec.ts). */}
          <Suspense
            fallback={
              <Section label="AI spending">
                <p className="text-body text-fg-faint">Adding up this month…</p>
              </Section>
            }
          >
            <Section label="AI spending">
              <AiSpending />
            </Section>
            <Section label="Devices">
              <Devices />
            </Section>
            <Section label="Passphrase">
              <p className="text-body text-fg-secondary">
                Changing it signs out every other device.
              </p>
              <div className="mt-5">
                <ChangePassphraseForm />
              </div>
            </Section>
          </Suspense>
        </div>
      </main>
    </AppShell>
  );
}
