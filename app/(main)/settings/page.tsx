import type { Metadata } from "next";
import { PlaceSetting } from "@/components/PlaceSetting";
import { SignOutButton } from "@/components/SignOutButton";
import { ThemeSetting } from "@/components/ThemeSetting";
import { Page, PageHeader, PageSection } from "@/components/ui/Frame";

export const metadata: Metadata = { title: "Settings · Axiom" };

export default function SettingsPage() {
  return (
    <Page>
      <PageHeader eyebrow="Account" title="Settings" />
      <div className="max-w-measure">
        <PageSection id="appearance" label="Appearance">
          <ThemeSetting />
        </PageSection>
        <PageSection id="device" label="On this device">
          <PlaceSetting />
        </PageSection>
        <PageSection
          id="install"
          label="Install"
          description="Axiom can open in its own window. In Chrome or Edge, choose Install from the address bar. On an iPhone or iPad, choose Share, then Add to Home Screen."
        />
        <PageSection
          id="account"
          label="Account"
          description="This device stays signed in. Signing out here signs out only this device."
        >
          <SignOutButton />
        </PageSection>
      </div>
    </Page>
  );
}
