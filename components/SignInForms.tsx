"use client";

import { useActionState, useState } from "react";
import { signIn, signUp, type FormState } from "@/app/signin/actions";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Icons";

const input =
  "block h-10 w-full border border-input bg-transparent px-3 py-2.5 text-body text-ink placeholder:text-disabled aria-invalid:border-error sm:text-small";

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="font-mono text-mono-label text-ink-faint uppercase">{label}</span>
      <span className="mt-2 block">{children}</span>
      {hint ? <span className="mt-2 block text-small text-ink-faint">{hint}</span> : null}
    </label>
  );
}

function FormError({ state }: { state: FormState }) {
  return (
    <div role="alert" className="min-h-0">
      {state.error ? (
        <p className="flex gap-2 text-small text-error">
          <Alert className="mt-0.5 shrink-0" />
          {state.error}
        </p>
      ) : null}
    </div>
  );
}

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, {});
  const [value, setValue] = useState("");
  return (
    <form action={action} className="flex flex-col gap-6">
      <input type="hidden" name="next" value={next} />
      <input type="text" name="username" value="Axiom" autoComplete="username" readOnly hidden />
      <Field label="Passphrase">
        <input
          type="password"
          name="passphrase"
          autoComplete="current-password"
          required
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={state.error ? true : undefined}
          className={input}
        />
      </Field>
      <FormError state={state} />
      <div>
        <Button type="submit" variant="primary" disabled={pending || value === ""} aria-busy={pending}>
          {pending ? "Signing in" : "Sign in"}
        </Button>
      </div>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, {});
  const [values, setValues] = useState({ code: "", passphrase: "", confirm: "" });
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));
  const ready = values.code && values.passphrase && values.confirm;
  return (
    <form action={action} className="flex flex-col gap-6">
      <input type="text" name="username" value="Axiom" autoComplete="username" readOnly hidden />
      <Field label="Setup code">
        <input
          type="text"
          name="code"
          autoComplete="off"
          spellCheck={false}
          required
          autoFocus
          value={values.code}
          onChange={set("code")}
          className={input}
        />
      </Field>
      <Field label="Passphrase" hint="At least 12 characters.">
        <input
          type="password"
          name="passphrase"
          autoComplete="new-password"
          minLength={12}
          required
          value={values.passphrase}
          onChange={set("passphrase")}
          className={input}
        />
      </Field>
      <Field label="Passphrase again">
        <input
          type="password"
          name="confirm"
          autoComplete="new-password"
          minLength={12}
          required
          value={values.confirm}
          onChange={set("confirm")}
          aria-invalid={state.error ? true : undefined}
          className={input}
        />
      </Field>
      <FormError state={state} />
      <div>
        <Button type="submit" variant="primary" disabled={pending || !ready} aria-busy={pending}>
          {pending ? "Setting passphrase" : "Set passphrase"}
        </Button>
      </div>
    </form>
  );
}
