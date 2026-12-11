"use client";

import { useActionState } from "react";
import { signUpAction } from "@/lib/actions/public";
import { idleState } from "@/lib/action-state";
import { useFormFields } from "@/components/forms/fields";
import { Button, FormField } from "@/components/ui/primitives";

export function SignUpForm({ nextPath }: { nextPath: string }) {
  const [state, action, pending] = useActionState(signUpAction, idleState);
  const { bind } = useFormFields({ name: "", email: "", password: "", passwordConfirm: "" });
  const errors = state.errors ?? {};
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="next" value={nextPath} />
      {state.formError ? <p role="alert" className="text-[14px] text-danger">{state.formError}</p> : null}
      <FormField label="Name" name="name" error={errors.name}>
        <input {...bind("name")} required autoComplete="name" aria-invalid={Boolean(errors.name)} className="field" />
      </FormField>
      <FormField label="Email" name="email" error={errors.email}>
        <input {...bind("email")} type="email" required autoComplete="email" aria-invalid={Boolean(errors.email)} className="field" />
      </FormField>
      <FormField label="Password" name="password" error={errors.password} hint="At least 10 characters.">
        <input {...bind("password")} type="password" required autoComplete="new-password" minLength={10} aria-invalid={Boolean(errors.password)} className="field" />
      </FormField>
      <FormField label="Confirm password" name="passwordConfirm" error={errors.passwordConfirm}>
        <input {...bind("passwordConfirm")} type="password" required autoComplete="new-password" aria-invalid={Boolean(errors.passwordConfirm)} className="field" />
      </FormField>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Company website
          <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <Button type="submit" disabled={pending}>{pending ? "Creating" : "Create account"}</Button>
      </div>
    </form>
  );
}
