import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/components/auth/sign-in-form";
import { Frame } from "@/components/layout/frame";
import { Eyebrow } from "@/components/ui/eyebrow";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <Frame>
      <main id="main" className="flex flex-1 flex-col justify-center py-16">
        <div className="w-full max-w-measure-md">
          <Eyebrow>Sign in</Eyebrow>
          <h1 className="mt-3 text-h3 sm:text-h3-large">Welcome back.</h1>
          <p className="mt-4 text-body text-fg-secondary">
            Paste your passphrase to pick up exactly where you left off, on any device.
          </p>
          <Suspense>
            <SignInForm />
          </Suspense>
        </div>
      </main>
    </Frame>
  );
}
