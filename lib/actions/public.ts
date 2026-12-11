"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sha256 } from "@/lib/crypto";
import { consumeRateLimit, deleteContact, deleteIntake, recordContact, recordIntake } from "@/lib/enquiries";
import { ActionError } from "@/lib/errors";
import { idleState, type ActionState } from "@/lib/action-state";
import { registerAccount } from "@/lib/accounts";
import { safeNext, signInWithPassword, signOut } from "@/lib/session";
import { readContact, readIntake, readSignUp, validateContact, validateIntake, validateSignUp } from "@/lib/validation";

async function networkHash() {
  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() || headerStore.get("x-real-ip") || "local";
  return sha256(ip);
}

export async function submitIntake(_prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const input = readIntake(formData);
  const errors = validateIntake(input);
  if (Object.keys(errors).length > 0) {
    return { status: "error", errors, formError: errors.form ?? "Check the highlighted fields and send the form again." };
  }
  const ipHash = await networkHash();
  if (!consumeRateLimit(`intake:${ipHash}`, 8, 60 * 60 * 1000)) {
    return { status: "error", formError: "Too many submissions from this network. Wait and try again. Your answers are still in the form." };
  }
  const key = String(formData.get("idempotencyKey") ?? "");
  const saved = recordIntake(input, ipHash, key);
  revalidatePath("/staff/queue");
  return {
    status: "success",
    reference: saved.reference,
    duplicate: saved.duplicate,
    message: saved.duplicate ? "This request was already recorded." : "Your request is recorded.",
  };
}

export async function submitContact(_prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const input = readContact(formData);
  const errors = validateContact(input);
  if (Object.keys(errors).length > 0) {
    return { status: "error", errors, formError: errors.form ?? "Check the highlighted fields and send the form again." };
  }
  const ipHash = await networkHash();
  if (!consumeRateLimit(`contact:${ipHash}`, 8, 60 * 60 * 1000)) {
    return { status: "error", formError: "Too many submissions from this network. Wait and try again. Your answers are still in the form." };
  }
  const key = String(formData.get("idempotencyKey") ?? "");
  const saved = recordContact(input, ipHash, key);
  revalidatePath("/staff/queue");
  return {
    status: "success",
    reference: saved.reference,
    duplicate: saved.duplicate,
    message: saved.duplicate ? "This message was already recorded." : "Your message is recorded.",
  };
}

export async function signUpAction(_prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const input = readSignUp(formData);
  const errors = validateSignUp(input);
  if (Object.keys(errors).length > 0) {
    return { status: "error", errors, formError: errors.form ?? "Check the highlighted fields and try again." };
  }
  const ipHash = await networkHash();
  if (!consumeRateLimit(`signup:${ipHash}`, 8, 60 * 60 * 1000)) {
    return { status: "error", formError: "Too many attempts from this network. Wait and try again. Your answers are still in the form." };
  }
  try {
    await registerAccount({ name: input.name, email: input.email, password: input.password });
  } catch (error) {
    if (error instanceof ActionError) return { status: "error", formError: error.message };
    throw error;
  }
  const user = await signInWithPassword(input.email, input.password);
  if (!user) {
    return { status: "error", formError: "The account was created, but sign-in did not complete. Use the sign-in page." };
  }
  redirect(safeNext(String(formData.get("next") ?? "")));
}

export async function signInAction(_prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const ipHash = await networkHash();
  if (!consumeRateLimit(`signin:${ipHash}`, 8, 15 * 60 * 1000)) {
    return { status: "error", formError: "Too many sign-in attempts. Wait and try again." };
  }
  const user = await signInWithPassword(String(formData.get("email") ?? ""), String(formData.get("password") ?? ""));
  if (!user) return { status: "error", formError: "The email or password is not correct." };
  redirect(safeNext(String(formData.get("next") ?? "")));
}

export async function signOutAction() {
  await signOut();
  redirect("/");
}

export async function removeIntake(formData: FormData) {
  const { canReadQueue } = await import("@/lib/authz");
  const { currentUser } = await import("@/lib/session");
  const user = await currentUser();
  if (!user || !canReadQueue(user.id)) throw new ActionError("You do not have access to the queue.");
  deleteIntake(String(formData.get("id") ?? ""));
  revalidatePath("/staff/queue");
}

export async function removeContact(formData: FormData) {
  const { canReadQueue } = await import("@/lib/authz");
  const { currentUser } = await import("@/lib/session");
  const user = await currentUser();
  if (!user || !canReadQueue(user.id)) throw new ActionError("You do not have access to the queue.");
  deleteContact(String(formData.get("id") ?? ""));
  revalidatePath("/staff/queue");
}
