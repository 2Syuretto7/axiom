"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { setUp, type SetupState } from "@/app/actions/auth";
import { PassphraseChooser } from "@/components/auth/passphrase-chooser";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-message";

/**
 * The one-time setup: take the passphrase Axiom suggests or choose your own,
 * as Bedrock's claim does. The link's token goes with the form; without it
 * there is nothing to set up.
 */
export function SetupFlow() {
  const token = useSearchParams().get("token") ?? "";
  const [state, action, pending] = useActionState<SetupState, FormData>(setUp, {});

  if (!token) {
    return (
      <p className="mt-10 text-body text-fg-secondary">
        This page needs the setup link you were given. Already have a passphrase?{" "}
        <Link href="/sign-in" className="text-link underline underline-offset-4">
          Sign in
        </Link>
        .
      </p>
    );
  }

  return (
    <form action={action} className="mt-10 flex flex-col gap-8">
      <input type="hidden" name="token" value={token} />
      <PassphraseChooser legend="Your passphrase" />
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Creating your passphrase" : "Create my passphrase"}
        </Button>
        <FormError>{state.error}</FormError>
      </div>
    </form>
  );
}
