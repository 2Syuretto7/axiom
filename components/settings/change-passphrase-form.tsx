"use client";

import { useActionState } from "react";
import { changePassphrase, type PassphraseState } from "@/app/actions/auth";
import { PassphraseChooser } from "@/components/auth/passphrase-chooser";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-message";
import { FieldLabel, Input } from "@/components/ui/input";

/** Bedrock's form: the current passphrase, then a new one from the chooser. */
export function ChangePassphraseForm() {
  const [state, action, pending] = useActionState<PassphraseState, FormData>(changePassphrase, {});

  return (
    <form action={action} className="flex flex-col gap-8">
      {/* Lets password managers file the new passphrase under the same name. */}
      <input type="text" name="username" autoComplete="username" value="Axiom" readOnly hidden />
      <div>
        <FieldLabel htmlFor="current-passphrase">Current passphrase</FieldLabel>
        <Input
          id="current-passphrase"
          name="current"
          type="password"
          autoComplete="current-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          className="mt-2"
        />
      </div>
      <PassphraseChooser legend="New passphrase" />
      <div>
        <Button type="submit" variant="secondary" disabled={pending} chevron={false}>
          {pending ? "Changing passphrase" : "Change passphrase"}
        </Button>
        <div aria-live="polite">
          {state.error ? (
            <FormError>{state.error}</FormError>
          ) : state.notice ? (
            <p className="mt-3 text-small text-fg-secondary">{state.notice}</p>
          ) : null}
        </div>
      </div>
    </form>
  );
}
