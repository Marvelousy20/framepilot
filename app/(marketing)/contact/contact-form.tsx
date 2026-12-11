"use client";

import { useActionState, useId } from "react";
import { brand } from "@/config/brand";
import { submitContact } from "@/lib/actions/public";
import { idleState } from "@/lib/action-state";
import { enquiryCategories } from "@/lib/validation";
import { useFormFields } from "@/components/forms/fields";
import { Button, FormField } from "@/components/ui/primitives";

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, idleState);
  const key = useId().replace(/:/g, "");
  const { bind } = useFormFields({
    name: "",
    email: "",
    organisation: "",
    category: "product",
    subject: "",
    message: "",
  });
  if (state.status === "success" && state.reference) {
    return (
      <div role="status" className="border border-border bg-surface px-5 py-6">
        <p className="font-mono text-[12px] text-muted">{state.duplicate ? "Already on file" : "Recorded"}</p>
        <p className="mt-3 font-mono text-3xl tracking-tight">{state.reference}</p>
        <p className="mt-4 text-muted">
          {state.message} Quote this reference if you write again. A person at {brand.email} replies to the email address you gave. There is no published response time.
        </p>
      </div>
    );
  }
  const errors = state.errors ?? {};
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="idempotencyKey" value={key} />
      {state.formError ? (
        <p role="alert" className="text-[14px] text-danger">
          {state.formError}
        </p>
      ) : null}
      <FormField label="Full name" name="name" error={errors.name}>
        <input {...bind("name")} required autoComplete="name" aria-invalid={Boolean(errors.name)} className="field" />
      </FormField>
      <FormField label="Email" name="email" error={errors.email}>
        <input {...bind("email")} type="email" required autoComplete="email" aria-invalid={Boolean(errors.email)} className="field" />
      </FormField>
      <FormField label="Channel or company" name="organisation" error={errors.organisation} hint="Optional.">
        <input {...bind("organisation")} aria-invalid={Boolean(errors.organisation)} className="field" />
      </FormField>
      <FormField label="Category" name="category" error={errors.category}>
        <select {...bind("category")} required aria-invalid={Boolean(errors.category)} className="field">
          {enquiryCategories.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Subject" name="subject" error={errors.subject}>
        <input {...bind("subject")} required aria-invalid={Boolean(errors.subject)} className="field" />
      </FormField>
      <FormField label="Message" name="message" error={errors.message}>
        <textarea {...bind("message")} required aria-invalid={Boolean(errors.message)} className="field" />
      </FormField>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Company website
          <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Sending" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
