"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { idleState, type ActionState } from "@/lib/action-state";
import { ActionError } from "@/lib/errors";
import { createProduction } from "@/lib/productions";
import { requireUser } from "@/lib/session";

export async function createVideoAction(_prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const topic = String(formData.get("topic") ?? "");
  const wordCount = Number(String(formData.get("wordCount") ?? "").trim());
  try {
    const id = createProduction(user.id, topic, wordCount);
    revalidatePath("/app/videos");
    revalidatePath("/app");
    redirect(`/app/videos/${id}`);
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ActionError) return { status: "error", formError: error.message };
    console.error("create_video_failed");
    return { status: "error", formError: "The video could not be saved. Try again." };
  }
}
