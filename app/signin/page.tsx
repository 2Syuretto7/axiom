import type { Metadata } from "next";
import { Suspense } from "react";
import { accountExists } from "@/lib/auth/account";
import { SignInForm, SignUpForm } from "@/components/auth/Forms";

export const metadata: Metadata = { title: "Sign in · Axiom", robots: { index: false, follow: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/signin">["searchParams"] }) {
  const [{ next }, exists] = await Promise.all([searchParams, accountExists()]);
  const target = typeof next === "string" ? next : "/";
  return exists ? <SignInForm next={target} /> : <SignUpForm />;
}

export default function SignInPage(props: PageProps<"/signin">) {
  return (
    <section className="hero hero-full">
      <div className="container hero-inner signin">
        <p className="eyebrow">A personal university</p>
        <h1 className="page-title-large">Axiom</h1>
        <Suspense fallback={<p className="lead">One moment.</p>}>
          <Form searchParams={props.searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
