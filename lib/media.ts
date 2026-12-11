import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createId, sha256 } from "./crypto";
import { databasePath, one, run } from "./db";
import { ActionError, nowIso } from "./errors";

export const maxUploadBytes = 32 * 1024 * 1024;

const kinds = {
  wav: "audio",
  mp3: "audio",
  m4a: "audio",
  aac: "audio",
  mp4: "video",
  webm: "video",
  mov: "video",
  jpg: "image",
  jpeg: "image",
  png: "image",
  webp: "image",
  pdf: "document",
  txt: "document",
} as const;

const mimeFor: Record<string, string> = {
  wav: "audio/wav",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
  txt: "text/plain",
};

export type MediaKind = "audio" | "video" | "image" | "document";

export function mediaDirectory() {
  return path.join(path.dirname(databasePath()), "media");
}

export function extensionOf(filename: string) {
  const match = filename.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match?.[1] ?? "";
}

export function saveProjectFile(input: {
  projectId: string;
  userId: string;
  filename: string;
  bytes: Buffer;
  expected: MediaKind;
}) {
  if (input.bytes.length === 0) throw new ActionError("The file is empty.");
  if (input.bytes.length > maxUploadBytes) {
    throw new ActionError(
      "This server stores files up to 32 MB. Larger media needs private object storage, which is not connected.",
    );
  }
  const extension = extensionOf(input.filename);
  const group = kinds[extension as keyof typeof kinds];
  if (!group || group !== input.expected) {
    throw new ActionError("That file type is not accepted for this field.");
  }
  const id = createId("med");
  const digest = sha256(input.bytes);
  const duplicate = one<{ id: string }>(
    "SELECT id FROM media_files WHERE project_id = ? AND sha256 = ? ORDER BY created_at ASC LIMIT 1",
    input.projectId,
    digest,
  );
  mkdirSync(mediaDirectory(), { recursive: true });
  writeFileSync(path.join(mediaDirectory(), id), input.bytes, { mode: 0o600 });
  const safeName = path.basename(input.filename).replace(/[^\w.\- ()]+/g, "").slice(0, 180) || id;
  run(
    `INSERT INTO media_files
      (id, project_id, kind, filename, mime, byte_size, sha256, duplicate_of, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.projectId,
    input.expected,
    safeName,
    mimeFor[extension] ?? "application/octet-stream",
    input.bytes.length,
    digest,
    duplicate?.id ?? null,
    input.userId,
    nowIso(),
  );
  recordInspection(input.projectId, id);
  return { id, duplicateOf: duplicate?.id ?? null, sha256: digest, byteSize: input.bytes.length };
}

export function ffprobeInstalled() {
  const result = spawnSync("ffprobe", ["-version"], { encoding: "utf8" });
  return result.status === 0;
}

export function recordInspection(projectId: string, mediaId: string) {
  const key = `inspect:${mediaId}`;
  const existing = one<{ id: string }>("SELECT id FROM jobs WHERE idempotency_key = ?", key);
  const available = ffprobeInstalled();
  const error = available
    ? ""
    : "ffprobe is not installed on this server. The file is stored and hashed. Duration, frame rate, and codec were not measured.";
  const status = available ? "done" : "failed";
  const now = nowIso();
  if (existing) {
    run("UPDATE jobs SET status = ?, error = ?, updated_at = ? WHERE id = ?", status, error, now, existing.id);
    return existing.id;
  }
  const id = createId("job");
  run(
    `INSERT INTO jobs (id, project_id, idempotency_key, kind, status, error, created_at, updated_at)
     VALUES (?, ?, ?, 'inspect', ?, ?, ?, ?)`,
    id,
    projectId,
    key,
    status,
    error,
    now,
    now,
  );
  return id;
}

export function createGrant(mediaId: string, userId: string, minutes = 15) {
  const id = createId("grt");
  const createdAt = nowIso();
  const expires = new Date(Date.now() + minutes * 60 * 1000).toISOString();
  run(
    "INSERT INTO media_grants (id, media_id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?, ?)",
    id,
    mediaId,
    userId,
    expires,
    createdAt,
  );
  return { id, expires };
}

export type GrantResult =
  | { status: "ok"; path: string; mime: string; filename: string; mediaId: string; projectId: string }
  | { status: "expired"; mediaId: string; projectId: string }
  | { status: "missing" };

export function resolveGrant(userId: string, grantId: string): GrantResult {
  const grant = one<{ media_id: string; user_id: string; expires_at: string }>(
    "SELECT media_id, user_id, expires_at FROM media_grants WHERE id = ?",
    grantId,
  );
  if (!grant || grant.user_id !== userId) return { status: "missing" };
  const media = one<{ id: string; project_id: string; mime: string; filename: string }>(
    "SELECT id, project_id, mime, filename FROM media_files WHERE id = ?",
    grant.media_id,
  );
  if (!media) return { status: "missing" };
  if (grant.expires_at <= nowIso()) {
    return { status: "expired", mediaId: media.id, projectId: media.project_id };
  }
  return {
    status: "ok",
    path: path.join(mediaDirectory(), media.id),
    mime: media.mime,
    filename: media.filename,
    mediaId: media.id,
    projectId: media.project_id,
  };
}

export function readMediaBytes(mediaId: string) {
  return readFileSync(path.join(mediaDirectory(), mediaId));
}
