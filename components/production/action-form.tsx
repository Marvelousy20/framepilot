"use client";

import { useActionState, type ReactNode } from "react";
import { idleState, type ActionState } from "@/lib/action-state";
import { Button } from "@/components/ui/primitives";

export function ActionForm({
  action,
  submit,
  children,
  pendingLabel = "Saving",
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  submit: string;
  children: ReactNode;
  pendingLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, idleState);
  return (
    <form action={formAction} className="grid gap-4">
      {state.formError ? (
        <p role="alert" className="text-[14px] text-danger">
          {state.formError}
        </p>
      ) : null}
      {state.status === "success" && state.message ? (
        <p role="status" className="border border-border bg-elevated px-3 py-3 text-[14px] leading-6">
          {state.message}
        </p>
      ) : null}
      {children}
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? pendingLabel : submit}
        </Button>
      </div>
    </form>
  );
}
