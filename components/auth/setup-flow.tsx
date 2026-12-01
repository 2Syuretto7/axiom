"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { setUp, type SetupState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { FormError } from "@/components/ui/form-message";

export function SetupFlow() {
  const token = useSearchParams().get("token") ?? "";
  const [state, action, pending] = useActionState<SetupState, FormData>(setUp, {});

  if (state.passphrase) {
    return (
      <div className="mt-10">
        <Eyebrow>Your passphrase</Eyebrow>
        <p
          data-testid="passphrase"
          className="mt-3 border border-line bg-raised px-4 py-4 font-mono text-lead break-words text-fg"
        >
          {state.passphrase}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <CopyButton text={state.passphrase} label="Copy passphrase" />
        </div>
        <ul className="mt-8 space-y-2 text-small text-fg-secondary">
          <li>Save it in your password manager or notes now. It is shown only this once.</li>
          <li>Paste it on any device to sign in. Your progress follows you.</li>
          {state.reset ? <li>Every other device has been signed out.</li> : null}
        </ul>
        <Button href="/" className="mt-10">
          Continue to Axiom
        </Button>
      </div>
    );
  }

  return (
    <form action={action} className="mt-10">
      <input type="hidden" name="token" value={token} />
      <Button type="submit" disabled={pending || !token}>
        {pending ? "Creating" : "Create my passphrase"}
      </Button>
      <FormError>
        {token ? state.error : "This page needs the setup link you were given."}
      </FormError>
    </form>
  );
}
