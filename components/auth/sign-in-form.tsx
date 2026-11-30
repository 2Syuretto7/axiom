"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { signIn, type SignInState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-message";
import { FieldLabel, Input } from "@/components/ui/input";

export function SignInForm() {
  const next = useSearchParams().get("next") ?? "/";
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});

  return (
    <form action={action} className="mt-10" noValidate>
      <input type="hidden" name="next" value={next} />
      {/* Lets password managers file the passphrase under one name. */}
      <input type="text" name="username" autoComplete="username" value="Axiom" readOnly hidden />
      <FieldLabel htmlFor="passphrase">Passphrase</FieldLabel>
      <Input
        id="passphrase"
        name="passphrase"
        type="password"
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        required
        placeholder="six-words-joined-by-hyphens"
        aria-invalid={state.error ? true : undefined}
        aria-describedby={state.error ? "sign-in-error" : undefined}
        className="mt-2"
      />
      <FormError id="sign-in-error">{state.error}</FormError>
      <Button type="submit" className="mt-6" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
