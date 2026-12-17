import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm, SignUpForm } from "@/components/SignInForms";
import { Eyebrow, Frame } from "@/components/ui/Frame";
import { accountExists } from "@/lib/auth/account";

export const metadata: Metadata = { title: "Sign in · Axiom", robots: { index: false, follow: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/signin">["searchParams"] }) {
  // Reading the request first keeps the database out of the build's prerender.
  const { next } = await searchParams;
  const exists = await accountExists();
  const target = typeof next === "string" ? next : "/";
  return (
    <>
      <h1 className="mt-3 text-h3 sm:text-h3-lg">{exists ? "Welcome back." : "Set up Axiom."}</h1>
      <p className="mt-4 text-ink-secondary">
        {exists
          ? "Sign in to continue. This device will stay signed in."
          : "Set the passphrase for the one account. Once it is set, sign-up closes for good."}
      </p>
      <div className="mt-10">{exists ? <SignInForm next={target} /> : <SignUpForm />}</div>
    </>
  );
}

export default function SignInPage(props: PageProps<"/signin">) {
  return (
    <Frame className="flex flex-1 flex-col justify-center py-16">
      <div className="w-full max-w-measure-md">
        <Eyebrow>A personal university</Eyebrow>
        <Suspense
          fallback={
            <>
              <h1 className="mt-3 text-h3 sm:text-h3-lg">Axiom.</h1>
              <p className="mt-4 text-ink-faint">Checking your account…</p>
            </>
          }
        >
          <Form searchParams={props.searchParams} />
        </Suspense>
      </div>
    </Frame>
  );
}
