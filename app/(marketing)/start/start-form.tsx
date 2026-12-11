"use client";

import { useActionState, useId, useState } from "react";
import { brand } from "@/config/brand";
import { submitIntake } from "@/lib/actions/public";
import { idleState } from "@/lib/action-state";
import { deliveryFormats, runtimeBands, scriptReadinessOptions, voReadinessOptions } from "@/lib/validation";
import { useFormFields } from "@/components/forms/fields";
import { Button, FormField } from "@/components/ui/primitives";

export function StartForm() {
  const [state, action, pending] = useActionState(submitIntake, idleState);
  const key = useId().replace(/:/g, "");
  const [scriptSupport, setScriptSupport] = useState(false);
  const { bind } = useFormFields({
    channelUrl: "",
    runtimeBand: "",
    desiredDate: "",
    scriptReadiness: "approved",
    voReadiness: "recorded",
    projectGoal: "",
    deliveryFormat: "1440",
    name: "",
    email: "",
    context: "",
  });
  if (state.status === "success" && state.reference) {
    return (
      <div role="status" className="border border-border bg-surface px-5 py-6">
        <p className="font-mono text-[12px] text-muted">{state.duplicate ? "Already on file" : "Recorded"}</p>
        <p className="mt-3 font-mono text-3xl tracking-tight">{state.reference}</p>
        <p className="mt-4 max-w-[52ch] text-muted">
          {state.message} Keep the reference. A producer at {brand.email} will reply to the email address you entered with scope, fee and timeline. This page does not say how soon. Script support, if you asked for it, is quoted separately from the pilot.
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
      <FormField label="Channel URL" name="channelUrl" error={errors.channelUrl} hint="Include https://">
        <input {...bind("channelUrl")} type="url" required autoComplete="url" aria-invalid={Boolean(errors.channelUrl)} className="field" />
      </FormField>
      <FormField label="Runtime band" name="runtimeBand" error={errors.runtimeBand}>
        <select {...bind("runtimeBand")} required aria-invalid={Boolean(errors.runtimeBand)} className="field">
          <option value="" disabled>
            Choose a band
          </option>
          {runtimeBands.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Desired delivery date" name="desiredDate" error={errors.desiredDate} hint="A target, not a confirmed schedule.">
        <input {...bind("desiredDate")} type="date" required aria-invalid={Boolean(errors.desiredDate)} className="field" />
      </FormField>
      <FormField label="Script" name="scriptReadiness" error={errors.scriptReadiness}>
        <select {...bind("scriptReadiness")} required aria-invalid={Boolean(errors.scriptReadiness)} className="field">
          {scriptReadinessOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Voiceover" name="voReadiness" error={errors.voReadiness}>
        <select {...bind("voReadiness")} required aria-invalid={Boolean(errors.voReadiness)} className="field">
          {voReadinessOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="What should this episode do?" name="projectGoal" error={errors.projectGoal}>
        <textarea {...bind("projectGoal")} required aria-invalid={Boolean(errors.projectGoal)} className="field" />
      </FormField>
      <FormField label="Delivery format" name="deliveryFormat" error={errors.deliveryFormat}>
        <select {...bind("deliveryFormat")} required aria-invalid={Boolean(errors.deliveryFormat)} className="field">
          {deliveryFormats.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Your name" name="name" error={errors.name}>
        <input {...bind("name")} required autoComplete="name" aria-invalid={Boolean(errors.name)} className="field" />
      </FormField>
      <FormField label="Email" name="email" error={errors.email}>
        <input {...bind("email")} type="email" required autoComplete="email" aria-invalid={Boolean(errors.email)} className="field" />
      </FormField>
      <FormField label="Anything else" name="context" error={errors.context} hint="Optional. Do not attach a script or voiceover here.">
        <textarea {...bind("context")} aria-invalid={Boolean(errors.context)} className="field" />
      </FormField>
      <label className="flex min-h-11 items-start gap-3 text-[15px]">
        <input name="scriptSupport" type="checkbox" className="mt-1" checked={scriptSupport} onChange={(event) => setScriptSupport(event.currentTarget.checked)} />
        <span>Ask for script support as a separate scope.</span>
      </label>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Company website
          <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Sending" : "Send request"}
        </Button>
      </div>
    </form>
  );
}
