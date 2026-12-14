"use client";

import { useActionState } from "react";
import { signIn, signUp, type FormState } from "@/app/signin/actions";

function Error({ state }: { state: FormState }) {
  return (
    <p className="signin-error" role="alert" aria-live="polite">
      {state.error ?? ""}
    </p>
  );
}

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="signin-form">
      <p className="lead">Sign in to continue. This device will stay signed in.</p>
      <input type="hidden" name="next" value={next} />
      <input type="text" name="username" value="Axiom" autoComplete="username" readOnly hidden />
      <label className="signin-field">
        <span className="eyebrow">Passphrase</span>
        <input type="password" name="passphrase" autoComplete="current-password" required autoFocus />
      </label>
      <Error state={state} />
      <div className="button-row">
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? "Signing in" : "Sign in"} <span className="chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, {});
  return (
    <form action={action} className="signin-form">
      <p className="lead">
        Set the passphrase for Axiom&apos;s one account. Once it is set, sign-up closes for good.
      </p>
      <input type="text" name="username" value="Axiom" autoComplete="username" readOnly hidden />
      <label className="signin-field">
        <span className="eyebrow">Setup code</span>
        <input type="text" name="code" autoComplete="off" spellCheck={false} required autoFocus />
      </label>
      <label className="signin-field">
        <span className="eyebrow">Passphrase (at least 12 characters)</span>
        <input type="password" name="passphrase" autoComplete="new-password" minLength={12} required />
      </label>
      <label className="signin-field">
        <span className="eyebrow">Passphrase again</span>
        <input type="password" name="confirm" autoComplete="new-password" minLength={12} required />
      </label>
      <Error state={state} />
      <div className="button-row">
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? "Setting up" : "Set passphrase"} <span className="chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </form>
  );
}
