"use client";

import { useActionState } from "react";
import { narration, estimateNarrationMs, formatSpokenLength } from "@/config/production";
import { createVideoAction } from "@/lib/actions/productions";
import { idleState } from "@/lib/action-state";
import { useFormFields } from "@/components/forms/fields";
import { Button, FormField } from "@/components/ui/primitives";

export function CreateVideoForm() {
  const [state, action, pending] = useActionState(createVideoAction, idleState);
  const { bind, fields } = useFormFields({ topic: "", wordCount: "800" });
  const words = Number(fields.wordCount);
  const valid = Number.isInteger(words) && words >= narration.minWords && words <= narration.maxWords;
  return (
    <form action={action} className="grid max-w-xl gap-5">
      {state.formError ? <p role="alert" className="text-[14px] text-danger">{state.formError}</p> : null}
      <FormField label="Video topic" name="topic" error={undefined} hint="The subject of the documentary, in a sentence.">
        <input {...bind("topic")} required minLength={12} maxLength={180} className="field" />
      </FormField>
      <FormField
        label="Target script length"
        name="wordCount"
        hint={`${narration.minWords}–${narration.maxWords} words.`}
      >
        <input {...bind("wordCount")} required inputMode="numeric" min={narration.minWords} max={narration.maxWords} className="field" />
      </FormField>
      <p className="text-[15px] leading-6 text-muted">
        {valid
          ? `About ${formatSpokenLength(estimateNarrationMs(words))} of narration at ${narration.wordsPerMinute} words a minute. This is an estimate, not a rendered video.`
          : `Enter a whole number of words between ${narration.minWords} and ${narration.maxWords}.`}
      </p>
      <div>
        <Button type="submit" disabled={pending}>{pending ? "Saving" : "Save video"}</Button>
      </div>
    </form>
  );
}
