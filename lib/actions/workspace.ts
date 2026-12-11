"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { inviteToProject } from "@/lib/accounts";
import { idleState, type ActionState } from "@/lib/action-state";
import { isRole, requireCapability } from "@/lib/authz";
import { ActionError } from "@/lib/errors";
import { createGrant } from "@/lib/media";
import {
  addAsset,
  addClaim,
  addComment,
  addCut,
  addShot,
  addVoiceover,
  approveCut,
  branchGuide,
  confirmVoiceover,
  createProject,
  decideAsset,
  decideClaim,
  lockGuide,
  lockScript,
  recordDelivery,
  resolveComment,
  retryInspection,
  reviseScript,
  reviewQuality,
  saveBrief,
  saveScript,
  saveTranscript,
  updateShot,
  mediaFile,
} from "@/lib/projects";
import { requireUser } from "@/lib/session";
import { parseTimecode } from "@/lib/timecode";

function saved(path: string, message: string): ActionState {
  revalidatePath(path);
  revalidatePath("/app/projects");
  return { status: "success", message };
}

function failed(error: unknown): ActionState {
  if (error instanceof ActionError) return { status: "error", formError: error.message };
  console.error("workspace_action_failed");
  return { status: "error", formError: "That could not be saved. Try again." };
}

async function fileFrom(formData: FormData, name = "file") {
  const file = formData.get(name);
  if (!(file instanceof File) || file.size === 0) return null;
  return { filename: file.name, bytes: Buffer.from(await file.arrayBuffer()) };
}

export async function createProjectAction(_prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    const id = createProject(user.id, String(formData.get("title") ?? ""));
    revalidatePath("/app/projects");
    redirect(`/app/projects/${id}`);
  } catch (error) {
    unstable_rethrow(error);
    return failed(error);
  }
}

export async function saveBriefAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    saveBrief(user.id, projectId, {
      channelStyle: String(formData.get("channelStyle") ?? ""),
      referenceNotes: String(formData.get("referenceNotes") ?? ""),
      deadline: String(formData.get("deadline") ?? ""),
      deliveryPreset: String(formData.get("deliveryPreset") ?? "doc-1440"),
      runtimeBand: String(formData.get("runtimeBand") ?? ""),
      scopedWork: String(formData.get("scopedWork") ?? ""),
      openQuestions: String(formData.get("openQuestions") ?? ""),
      approverName: String(formData.get("approverName") ?? ""),
    });
    return saved(`/app/projects/${projectId}/brief`, "Brief version saved. The previous version is still on record.");
  } catch (error) {
    return failed(error);
  }
}

export async function saveScriptAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    saveScript(user.id, projectId, String(formData.get("body") ?? ""));
    return saved(`/app/projects/${projectId}/brief`, "Script version saved.");
  } catch (error) {
    return failed(error);
  }
}

export async function lockScriptAction(projectId: string) {
  const user = await requireUser();
  lockScript(user.id, projectId);
  revalidatePath(`/app/projects/${projectId}/brief`);
}

export async function reviseScriptAction(projectId: string) {
  const user = await requireUser();
  reviseScript(user.id, projectId);
  revalidatePath(`/app/projects/${projectId}`);
}

export async function addClaimAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    addClaim(user.id, projectId, {
      statement: String(formData.get("statement") ?? ""),
      location: String(formData.get("location") ?? ""),
      sourceUrl: String(formData.get("sourceUrl") ?? ""),
      excerpt: String(formData.get("excerpt") ?? ""),
      context: String(formData.get("context") ?? ""),
      competing: String(formData.get("competing") ?? ""),
    });
    return saved(`/app/projects/${projectId}/claims`, "Claim recorded. It stays unreviewed until a person decides.");
  } catch (error) {
    return failed(error);
  }
}

export async function decideClaimAction(projectId: string, formData: FormData) {
  const user = await requireUser();
  decideClaim(user.id, projectId, String(formData.get("claimId") ?? ""), String(formData.get("decision") ?? ""));
  revalidatePath(`/app/projects/${projectId}/claims`);
}

export async function uploadVoiceoverAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    const file = await fileFrom(formData);
    if (!file) return { status: "error", formError: "Choose an audio file." };
    const savedFile = addVoiceover(user.id, projectId, file.filename, file.bytes);
    const duplicate = savedFile.duplicateOf ? " A file with the same hash is already on this project. Repeated use is flagged, not rejected." : "";
    return saved(`/app/projects/${projectId}/voiceover`, `Voiceover stored. Timings stay provisional until you confirm the file against the locked script.${duplicate}`);
  } catch (error) {
    return failed(error);
  }
}

export async function saveTranscriptAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    saveTranscript(user.id, projectId, String(formData.get("transcript") ?? ""));
    return saved(`/app/projects/${projectId}/voiceover`, "Transcript stored line by line. No timings were invented.");
  } catch (error) {
    return failed(error);
  }
}

export async function confirmVoiceoverAction(projectId: string) {
  const user = await requireUser();
  confirmVoiceover(user.id, projectId);
  revalidatePath(`/app/projects/${projectId}/voiceover`);
}

export async function addShotAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    const inMs = parseTimecode(String(formData.get("inPoint") ?? ""));
    const outMs = parseTimecode(String(formData.get("outPoint") ?? ""));
    if (inMs === null || outMs === null) return { status: "error", formError: "Use timecode as mm:ss:ff." };
    addShot(user.id, projectId, shotInput(formData, inMs, outMs));
    return saved(`/app/projects/${projectId}/guide`, "Shot row added.");
  } catch (error) {
    return failed(error);
  }
}

export async function updateShotAction(projectId: string, shotId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    const inMs = parseTimecode(String(formData.get("inPoint") ?? ""));
    const outMs = parseTimecode(String(formData.get("outPoint") ?? ""));
    if (inMs === null || outMs === null) return { status: "error", formError: "Use timecode as mm:ss:ff." };
    updateShot(user.id, projectId, shotId, shotInput(formData, inMs, outMs));
    return saved(`/app/projects/${projectId}/guide`, "Shot row updated.");
  } catch (error) {
    return failed(error);
  }
}

function shotInput(formData: FormData, inMs: number, outMs: number) {
  return {
    inMs,
    outMs,
    chapter: String(formData.get("chapter") ?? ""),
    narration: String(formData.get("narration") ?? ""),
    instruction: String(formData.get("instruction") ?? ""),
    shotType: String(formData.get("shotType") ?? "archive"),
    sourceUrl: String(formData.get("sourceUrl") ?? ""),
    assetId: String(formData.get("assetId") ?? ""),
    trimNote: String(formData.get("trimNote") ?? ""),
    fallback: String(formData.get("fallback") ?? ""),
    assignee: String(formData.get("assignee") ?? ""),
    decision: String(formData.get("decision") ?? "proposed"),
  };
}

export async function lockGuideAction(projectId: string) {
  const user = await requireUser();
  lockGuide(user.id, projectId);
  revalidatePath(`/app/projects/${projectId}/guide`);
}

export async function branchGuideAction(projectId: string) {
  const user = await requireUser();
  branchGuide(user.id, projectId);
  revalidatePath(`/app/projects/${projectId}/guide`);
}

export async function addAssetAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    addAsset(user.id, projectId, {
      label: String(formData.get("label") ?? ""),
      provider: String(formData.get("provider") ?? ""),
      sourceUrl: String(formData.get("sourceUrl") ?? ""),
      statedTerms: String(formData.get("statedTerms") ?? ""),
      attribution: String(formData.get("attribution") ?? ""),
      plannedUse: String(formData.get("plannedUse") ?? ""),
    });
    return saved(`/app/projects/${projectId}/assets`, "Asset added as Unknown. Evidence recorded will not show as cleared.");
  } catch (error) {
    return failed(error);
  }
}

export async function decideAssetAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    decideAsset(
      user.id,
      projectId,
      String(formData.get("assetId") ?? ""),
      String(formData.get("state") ?? ""),
      String(formData.get("note") ?? ""),
      String(formData.get("replacementAssetId") ?? ""),
    );
    return saved(`/app/projects/${projectId}/assets`, "Decision recorded. It does not change any earlier decision row.");
  } catch (error) {
    return failed(error);
  }
}

export async function addCutAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    const file = await fileFrom(formData);
    addCut(user.id, projectId, {
      label: String(formData.get("label") ?? ""),
      kind: String(formData.get("kind") ?? ""),
      filename: file?.filename,
      bytes: file?.bytes,
    });
    return saved(`/app/projects/${projectId}/review`, file ? "Cut version stored." : "Cut version recorded without a proxy file. Notes can still be timed.");
  } catch (error) {
    return failed(error);
  }
}

export async function addCommentAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    const atMs = parseTimecode(String(formData.get("at") ?? ""));
    if (atMs === null) return { status: "error", formError: "Use a timecode as mm:ss:ff." };
    addComment(user.id, projectId, {
      cutId: String(formData.get("cutId") ?? ""),
      atMs,
      body: String(formData.get("body") ?? ""),
      assigneeId: String(formData.get("assigneeId") ?? ""),
    });
    return saved(`/app/projects/${projectId}/review`, "Note attached to this cut version.");
  } catch (error) {
    return failed(error);
  }
}

export async function resolveCommentAction(projectId: string, formData: FormData) {
  const user = await requireUser();
  resolveComment(
    user.id,
    projectId,
    String(formData.get("commentId") ?? ""),
    String(formData.get("resolutionNote") ?? ""),
    String(formData.get("resolutionCutId") ?? ""),
  );
  revalidatePath(`/app/projects/${projectId}/review`);
}

export async function approveCutAction(projectId: string, formData: FormData) {
  const user = await requireUser();
  approveCut(user.id, projectId, String(formData.get("cutId") ?? ""));
  revalidatePath(`/app/projects/${projectId}/review`);
}

export async function recordDeliveryAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    const file = await fileFrom(formData);
    if (!file) return { status: "error", formError: "Choose the file to store." };
    const kind = String(formData.get("kind") ?? "");
    if (kind !== "master" && kind !== "proxy") return { status: "error", formError: "Mark the file as a master or a proxy." };
    recordDelivery(user.id, projectId, { kind, filename: file.filename, bytes: file.bytes });
    return saved(`/app/projects/${projectId}/delivery`, "Delivery file stored. Codec and duration were not inspected.");
  } catch (error) {
    return failed(error);
  }
}

export async function inviteAction(projectId: string, _prev: ActionState = idleState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    requireCapability(user.id, projectId, "member:invite");
    const role = String(formData.get("role") ?? "");
    if (!isRole(role)) return { status: "error", formError: "Choose a role." };
    const result = await inviteToProject({
      projectId,
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      role,
    });
    revalidatePath(`/app/projects/${projectId}`);
    if (!result.temporaryPassword) {
      return { status: "success", message: "That person already had an account. They now have this project role. Their password was not changed." };
    }
    return {
      status: "success",
      message: `Invite created. Temporary password: ${result.temporaryPassword}. It is shown only here. Copy it before leaving this page.`,
    };
  } catch (error) {
    return failed(error);
  }
}

export async function reviewFlagAction(projectId: string, formData: FormData) {
  const user = await requireUser();
  reviewQuality(user.id, projectId, String(formData.get("checkId") ?? ""));
  revalidatePath(`/app/projects/${projectId}/guide`);
}

export async function retryInspectionAction(projectId: string, formData: FormData) {
  const user = await requireUser();
  requireCapability(user.id, projectId, "vo:write");
  retryInspection(projectId, String(formData.get("mediaId") ?? ""));
  revalidatePath(`/app/projects/${projectId}/voiceover`);
}

export async function refreshGrantAction(projectId: string, formData: FormData) {
  const user = await requireUser();
  requireCapability(user.id, projectId, "project:read");
  const mediaId = String(formData.get("mediaId") ?? "");
  if (!mediaFile(mediaId, projectId)) return;
  const grant = createGrant(mediaId, user.id);
  const requested = String(formData.get("returnTo") ?? "review");
  const next = requested === "delivery" || requested === "voiceover" ? requested : "review";
  redirect(`/app/projects/${projectId}/${next}?grant=${grant.id}`);
}
