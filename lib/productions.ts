import { narration, estimateNarrationMs } from "@/config/production";
import { workspaceForUser } from "./accounts";
import { assertProjectCapacity } from "./billing";
import { createId } from "./crypto";
import { many, one, run } from "./db";
import { ActionError, nowIso } from "./errors";

export const productionStatuses = [
  "idea",
  "researching",
  "script-ready",
  "awaiting-script-approval",
  "generating-narration",
  "sourcing-visuals",
  "assembling",
  "ready-for-review",
  "applying-revisions",
  "rendering",
  "completed",
] as const;

export type ProductionStatus = (typeof productionStatuses)[number];

export const productionStatusLabel: Record<ProductionStatus, string> = {
  idea: "Idea saved",
  researching: "Researching",
  "script-ready": "Script ready",
  "awaiting-script-approval": "Awaiting script approval",
  "generating-narration": "Generating narration",
  "sourcing-visuals": "Sourcing visuals",
  assembling: "Assembling video",
  "ready-for-review": "Ready for review",
  "applying-revisions": "Applying revisions",
  rendering: "Rendering",
  completed: "Completed",
};

export type ProductionRow = {
  id: string;
  workspace_id: string;
  user_id: string;
  topic: string;
  word_count: number;
  words_per_minute: number;
  estimated_ms: number;
  status: ProductionStatus;
  created_at: string;
  updated_at: string;
};

function isStatus(value: string): value is ProductionStatus {
  return productionStatuses.includes(value as ProductionStatus);
}

export function createProduction(userId: string, topic: string, wordCount: number) {
  const workspace = workspaceForUser(userId);
  if (!workspace || (workspace.role !== "owner" && workspace.role !== "admin")) {
    throw new ActionError("Only the account owner can start a video.");
  }
  const clean = topic.trim().replace(/\s+/g, " ");
  if (clean.length < 12 || clean.length > 180) {
    throw new ActionError("Describe the video in a short topic.");
  }
  if (!Number.isInteger(wordCount) || wordCount < narration.minWords || wordCount > narration.maxWords) {
    throw new ActionError(`Choose a script length between ${narration.minWords} and ${narration.maxWords} words.`);
  }
  assertProjectCapacity(workspace.workspace_id);
  const id = createId("vid");
  const now = nowIso();
  run(
    `INSERT INTO productions
      (id, workspace_id, user_id, topic, word_count, words_per_minute, estimated_ms, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'idea', ?, ?)`,
    id,
    workspace.workspace_id,
    userId,
    clean,
    wordCount,
    narration.wordsPerMinute,
    estimateNarrationMs(wordCount),
    now,
    now,
  );
  return id;
}

export function listProductions(userId: string) {
  return many<ProductionRow>(
    `SELECT productions.* FROM productions
     JOIN memberships ON memberships.workspace_id = productions.workspace_id
     WHERE memberships.user_id = ?
     ORDER BY productions.updated_at DESC`,
    userId,
  ).filter((row) => isStatus(row.status));
}

export function productionFor(userId: string, id: string) {
  const row = one<ProductionRow>(
    `SELECT productions.* FROM productions
     JOIN memberships ON memberships.workspace_id = productions.workspace_id
     WHERE productions.id = ? AND memberships.user_id = ?`,
    id,
    userId,
  );
  if (!row || !isStatus(row.status)) return null;
  return row;
}
