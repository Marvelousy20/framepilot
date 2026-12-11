"use client";

import { useActionState } from "react";
import { signInAction } from "@/lib/actions/public";
import { idleState } from "@/lib/action-state";
import { Button } from "@/components/ui/primitives";

export function SignInForm({ nextPath }: { nextPath: string }) {
  const [state, action, pending] = useActionState(signInAction, idleState);
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={nextPath} />
      {state.formError ? <p role="alert" className="text-danger">{state.formError}</p> : null}
      <label className="text-[14px]" htmlFor="email">Email
        <input id="email" name="email" type="email" autoComplete="username" required className="field mt-2" />
      </label>
      <label className="text-[14px]" htmlFor="password">Password
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field mt-2" />
      </label>
      <div>
        <Button type="submit" disabled={pending}>{pending ? "Checking" : "Sign in"}</Button>
      </div>
    </form>
  );
}
