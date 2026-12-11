import { createId } from "./crypto";
import { many, one, run, transaction } from "./db";
import { ActionError, nowIso } from "./errors";
import { recordInspection, saveProjectFile } from "./media";
import {
  assetStateLabel,
  deriveProjectStatus,
  guideFlags,
  nextAction,
  releaseBlockers,
  shotDiff,
  type AssetState,
  type ProjectStatus,
} from "./workflow";
import { can, projectRole, requireCapability, type Role } from "./authz";
import { workspaceForUser } from "./accounts";
import { assertProjectCapacity } from "./billing";

export const presets = ["doc-1440", "hd-1080", "uhd-2160", "agreed-later"] as const;
export const shotTypes = ["archive", "still", "document", "map", "stock", "approved-graphic"] as const;
export const shotDecisions = ["proposed", "selected", "fallback", "rejected"] as const;
export const claimDecisions = ["unreviewed", "held", "rewritten", "accepted"] as const;

function audit(actorId: string, projectId: string | null, action: string, targetType: string, targetId: string) {
  run(
    "INSERT INTO audit_events (id, project_id, actor_id, action, target_type, target_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    createId("aud"),
    projectId,
    actorId,
    action,
    targetType,
    targetId,
    nowIso(),
  );
}

function touch(projectId: string) {
  run("UPDATE projects SET updated_at = ? WHERE id = ?", nowIso(), projectId);
}

function assertPreset(preset: string) {
  if (!presets.includes(preset as (typeof presets)[number])) throw new ActionError("Choose a delivery preset.");
}

export function createProject(userId: string, title: string) {
  const workspace = workspaceForUser(userId);
  if (!workspace || (workspace.role !== "owner" && workspace.role !== "admin")) {
    throw new ActionError("Only the workspace owner can open a project.");
  }
  assertProjectCapacity(workspace.workspace_id);
  const clean = title.trim();
  if (clean.length < 2 || clean.length > 160) throw new ActionError("Enter a project title.");
  const id = createId("prj");
  const createdAt = nowIso();
  transaction(() => {
    run(
      "INSERT INTO projects (id, workspace_id, title, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
      id,
      workspace.workspace_id,
      clean,
      createdAt,
      createdAt,
    );
    run(
      "INSERT INTO project_members (project_id, user_id, role, created_at) VALUES (?, ?, 'owner', ?)",
      id,
      userId,
      createdAt,
    );
    audit(userId, id, "project.created", "project", id);
  });
  return id;
}

export function listProjects(userId: string) {
  const rows = many<{ id: string; title: string; updated_at: string }>(
    `SELECT projects.id, projects.title, projects.updated_at
     FROM projects JOIN project_members ON project_members.project_id = projects.id
     WHERE project_members.user_id = ?
     ORDER BY projects.updated_at DESC`,
    userId,
  );
  return rows.flatMap((row) => {
    const picture = buildOverview(row.id);
    if (!picture) return [];
    return [{ ...row, status: picture.status, next: picture.next }];
  });
}

export function saveBrief(
  userId: string,
  projectId: string,
  input: {
    channelStyle: string;
    referenceNotes: string;
    deadline: string;
    deliveryPreset: string;
    runtimeBand: string;
    scopedWork: string;
    openQuestions: string;
    approverName: string;
  },
) {
  requireCapability(userId, projectId, "brief:write");
  assertPreset(input.deliveryPreset);
  const id = createId("brf");
  transaction(() => {
    run(
      `INSERT INTO brief_versions (
        id, project_id, channel_style, reference_notes, deadline, delivery_preset, runtime_band,
        scoped_work, open_questions, approver_name, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      projectId,
      input.channelStyle.trim(),
      input.referenceNotes.trim(),
      input.deadline.trim(),
      input.deliveryPreset,
      input.runtimeBand.trim(),
      input.scopedWork.trim(),
      input.openQuestions.trim(),
      input.approverName.trim(),
      userId,
      nowIso(),
    );
    touch(projectId);
    audit(userId, projectId, "brief.saved", "brief", id);
  });
  return id;
}

export function briefs(projectId: string) {
  return many("SELECT * FROM brief_versions WHERE project_id = ? ORDER BY created_at DESC", projectId);
}

export function saveScript(userId: string, projectId: string, body: string) {
  requireCapability(userId, projectId, "brief:write");
  const text = body.trim();
  if (text.length < 1) throw new ActionError("The script is empty.");
  const latest = one<{ id: string; locked_at: string | null }>(
    "SELECT id, locked_at FROM script_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  if (latest?.locked_at) {
    throw new ActionError("The latest script is locked. Start a revised version before editing.");
  }
  const id = createId("scr");
  transaction(() => {
    run(
      "INSERT INTO script_versions (id, project_id, parent_id, body, locked_at, locked_by, created_by, created_at) VALUES (?, ?, ?, ?, NULL, NULL, ?, ?)",
      id,
      projectId,
      latest?.id ?? null,
      text,
      userId,
      nowIso(),
    );
    touch(projectId);
    audit(userId, projectId, "script.saved", "script", id);
  });
  return id;
}

export function lockScript(userId: string, projectId: string) {
  requireCapability(userId, projectId, "script:lock");
  const latest = one<{ id: string; locked_at: string | null; body: string }>(
    "SELECT id, locked_at, body FROM script_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  if (!latest) throw new ActionError("Save a script before locking it.");
  if (latest.locked_at) throw new ActionError("That script version is already locked.");
  if (!latest.body.trim()) throw new ActionError("The script is empty.");
  transaction(() => {
    run("UPDATE script_versions SET locked_at = ?, locked_by = ? WHERE id = ?", nowIso(), userId, latest.id);
    touch(projectId);
    audit(userId, projectId, "script.locked", "script", latest.id);
  });
}

export function reviseScript(userId: string, projectId: string) {
  requireCapability(userId, projectId, "script:lock");
  const locked = one<{ id: string; body: string }>(
    "SELECT id, body FROM script_versions WHERE project_id = ? AND locked_at IS NOT NULL ORDER BY locked_at DESC LIMIT 1",
    projectId,
  );
  if (!locked) throw new ActionError("Lock a script before revising it.");
  const id = createId("scr");
  transaction(() => {
    run(
      "INSERT INTO script_versions (id, project_id, parent_id, body, locked_at, locked_by, created_by, created_at) VALUES (?, ?, ?, ?, NULL, NULL, ?, ?)",
      id,
      projectId,
      locked.id,
      locked.body,
      userId,
      nowIso(),
    );
    run(
      "UPDATE approvals SET stale = 1, stale_reason = ? WHERE project_id = ? AND script_version_id = ? AND stale = 0",
      "The locked script was revised.",
      projectId,
      locked.id,
    );
    run(
      "UPDATE guide_versions SET stale_reason = ? WHERE project_id = ? AND stale_reason = ''",
      "The locked script changed after this guide.",
      projectId,
    );
    touch(projectId);
    audit(userId, projectId, "script.revised", "script", id);
  });
  return id;
}

export function scripts(projectId: string) {
  return many<{
    id: string;
    body: string;
    locked_at: string | null;
    created_at: string;
    parent_id: string | null;
  }>("SELECT id, body, locked_at, created_at, parent_id FROM script_versions WHERE project_id = ? ORDER BY created_at DESC", projectId);
}

export function addClaim(
  userId: string,
  projectId: string,
  input: {
    statement: string;
    location: string;
    sourceUrl: string;
    excerpt: string;
    context: string;
    competing: string;
  },
) {
  requireCapability(userId, projectId, "claim:write");
  if (input.statement.trim().length < 3) throw new ActionError("Enter the claim in the words the script uses.");
  const script = one<{ id: string }>(
    "SELECT id FROM script_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  const id = createId("clm");
  transaction(() => {
    run(
      `INSERT INTO claims (
        id, project_id, script_version_id, statement, location, source_url, excerpt, context, competing, decision, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'unreviewed', ?)`,
      id,
      projectId,
      script?.id ?? null,
      input.statement.trim(),
      input.location.trim(),
      input.sourceUrl.trim(),
      input.excerpt.trim(),
      input.context.trim(),
      input.competing.trim(),
      nowIso(),
    );
    audit(userId, projectId, "claim.added", "claim", id);
  });
  return id;
}

export function decideClaim(userId: string, projectId: string, claimId: string, decision: string) {
  requireCapability(userId, projectId, "claim:write");
  if (!claimDecisions.includes(decision as (typeof claimDecisions)[number])) {
    throw new ActionError("Choose a review decision.");
  }
  const claim = one("SELECT id FROM claims WHERE id = ? AND project_id = ?", claimId, projectId);
  if (!claim) throw new ActionError("That claim is not on this project.");
  run(
    "UPDATE claims SET decision = ?, reviewer_id = ? WHERE id = ?",
    decision,
    userId,
    claimId,
  );
  audit(userId, projectId, "claim.reviewed", "claim", claimId);
}

export function claims(projectId: string) {
  return many("SELECT * FROM claims WHERE project_id = ? ORDER BY created_at DESC", projectId);
}

export function addVoiceover(userId: string, projectId: string, filename: string, bytes: Buffer) {
  requireCapability(userId, projectId, "vo:write");
  const file = saveProjectFile({ projectId, userId, filename, bytes, expected: "audio" });
  const id = createId("vo");
  transaction(() => {
    run(
      `INSERT INTO vo_versions (
        id, project_id, media_id, script_version_id, alignment, confirmed_at, confirmed_by, duration_ms, transcript, created_by, created_at
      ) VALUES (?, ?, ?, NULL, 'provisional', NULL, NULL, NULL, '', ?, ?)`,
      id,
      projectId,
      file.id,
      userId,
      nowIso(),
    );
    touch(projectId);
    audit(userId, projectId, "vo.uploaded", "vo", id);
  });
  return { id, mediaId: file.id, duplicateOf: file.duplicateOf, sha256: file.sha256, byteSize: file.byteSize };
}

export function saveTranscript(userId: string, projectId: string, transcript: string) {
  requireCapability(userId, projectId, "vo:write");
  const lines = transcript
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) throw new ActionError("Paste at least one transcript line.");
  let vo = one<{ id: string }>(
    "SELECT id FROM vo_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  transaction(() => {
    if (!vo) {
      const id = createId("vo");
      run(
        `INSERT INTO vo_versions (
          id, project_id, media_id, script_version_id, alignment, duration_ms, transcript, created_by, created_at
        ) VALUES (?, ?, NULL, NULL, 'provisional', NULL, ?, ?, ?)`,
        id,
        projectId,
        transcript.trim(),
        userId,
        nowIso(),
      );
      vo = { id };
    } else {
      run("UPDATE vo_versions SET transcript = ? WHERE id = ?", transcript.trim(), vo.id);
      run("DELETE FROM transcript_segments WHERE vo_version_id = ?", vo.id);
    }
    lines.forEach((line, index) => {
      run(
        `INSERT INTO transcript_segments (id, vo_version_id, text, in_ms, out_ms, needs_review, sort_index)
         VALUES (?, ?, ?, NULL, NULL, 1, ?)`,
        createId("seg"),
        vo!.id,
        line,
        index,
      );
    });
    audit(userId, projectId, "transcript.saved", "vo", vo!.id);
  });
}

export function confirmVoiceover(userId: string, projectId: string) {
  requireCapability(userId, projectId, "vo:write");
  const script = one<{ id: string }>(
    "SELECT id FROM script_versions WHERE project_id = ? AND locked_at IS NOT NULL ORDER BY locked_at DESC LIMIT 1",
    projectId,
  );
  if (!script) throw new ActionError("Lock the script before confirming a voiceover against it.");
  const current = one<{ id: string; media_id: string | null; transcript: string }>(
    "SELECT id, media_id, transcript FROM vo_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  if (!current?.media_id) throw new ActionError("Upload the voiceover file before confirming it.");
  const id = createId("vo");
  transaction(() => {
    run(
      `INSERT INTO vo_versions (
        id, project_id, media_id, script_version_id, alignment, confirmed_at, confirmed_by, duration_ms, transcript, created_by, created_at
      ) VALUES (?, ?, ?, ?, 'file-confirmed', ?, ?, NULL, ?, ?, ?)`,
      id,
      projectId,
      current.media_id,
      script.id,
      nowIso(),
      userId,
      current.transcript,
      userId,
      nowIso(),
    );
    touch(projectId);
    audit(userId, projectId, "vo.file-confirmed", "vo", id);
  });
  return id;
}

export function voiceovers(projectId: string) {
  return many<{
    id: string;
    media_id: string | null;
    script_version_id: string | null;
    alignment: string;
    confirmed_at: string | null;
    transcript: string;
    created_at: string;
  }>(
    "SELECT id, media_id, script_version_id, alignment, confirmed_at, transcript, created_at FROM vo_versions WHERE project_id = ? ORDER BY created_at DESC",
    projectId,
  );
}

export function segments(voId: string) {
  return many<{ id: string; text: string; in_ms: number | null; out_ms: number | null; needs_review: number }>(
    "SELECT id, text, in_ms, out_ms, needs_review FROM transcript_segments WHERE vo_version_id = ? ORDER BY sort_index ASC",
    voId,
  );
}

function latestGuide(projectId: string) {
  return one<{ id: string; locked_at: string | null; parent_id: string | null; stale_reason: string }>(
    "SELECT id, locked_at, parent_id, stale_reason FROM guide_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
}

function ensureDraft(userId: string, projectId: string) {
  const guide = latestGuide(projectId);
  if (guide && !guide.locked_at) return guide;
  if (guide?.locked_at) {
    throw new ActionError("This guide version is locked. Open the next version before editing rows.");
  }
  const id = createId("gde");
  run(
    "INSERT INTO guide_versions (id, project_id, parent_id, locked_at, locked_by, stale_reason, created_by, created_at) VALUES (?, ?, NULL, NULL, NULL, '', ?, ?)",
    id,
    projectId,
    userId,
    nowIso(),
  );
  return { id, locked_at: null, parent_id: null, stale_reason: "" };
}

export function addShot(
  userId: string,
  projectId: string,
  input: {
    inMs: number;
    outMs: number;
    chapter: string;
    narration: string;
    instruction: string;
    shotType: string;
    sourceUrl: string;
    assetId: string;
    trimNote: string;
    fallback: string;
    assignee: string;
    decision: string;
  },
) {
  requireCapability(userId, projectId, "guide:write");
  validateShot(input);
  const guide = ensureDraft(userId, projectId);
  const count = Number(
    one<{ c: number }>("SELECT COUNT(*) AS c FROM shot_rows WHERE guide_version_id = ?", guide.id)?.c ?? 0,
  );
  const id = createId("sht");
  const stable = `R${String(count + 1).padStart(2, "0")}`;
  transaction(() => {
    run(
      `INSERT INTO shot_rows (
        id, guide_version_id, stable_key, sort_index, in_ms, out_ms, chapter, narration, instruction,
        shot_type, source_url, asset_id, trim_note, fallback, assignee, decision, preview_media_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
      id,
      guide.id,
      stable,
      count,
      input.inMs,
      input.outMs,
      input.chapter.trim(),
      input.narration.trim(),
      input.instruction.trim(),
      input.shotType,
      input.sourceUrl.trim(),
      input.assetId || null,
      input.trimNote.trim(),
      input.fallback.trim(),
      input.assignee.trim(),
      input.decision,
    );
    touch(projectId);
    audit(userId, projectId, "shot.added", "shot", id);
  });
  refreshQuality(projectId);
  return id;
}

export function updateShot(
  userId: string,
  projectId: string,
  shotId: string,
  input: {
    inMs: number;
    outMs: number;
    chapter: string;
    narration: string;
    instruction: string;
    shotType: string;
    sourceUrl: string;
    assetId: string;
    trimNote: string;
    fallback: string;
    assignee: string;
    decision: string;
  },
) {
  requireCapability(userId, projectId, "guide:write");
  validateShot(input);
  const row = one<{ guide_version_id: string }>(
    `SELECT shot_rows.guide_version_id FROM shot_rows
     JOIN guide_versions ON guide_versions.id = shot_rows.guide_version_id
     WHERE shot_rows.id = ? AND guide_versions.project_id = ? AND guide_versions.locked_at IS NULL`,
    shotId,
    projectId,
  );
  if (!row) throw new ActionError("That row is not on an editable guide.");
  run(
    `UPDATE shot_rows SET in_ms = ?, out_ms = ?, chapter = ?, narration = ?, instruction = ?, shot_type = ?,
      source_url = ?, asset_id = ?, trim_note = ?, fallback = ?, assignee = ?, decision = ? WHERE id = ?`,
    input.inMs,
    input.outMs,
    input.chapter.trim(),
    input.narration.trim(),
    input.instruction.trim(),
    input.shotType,
    input.sourceUrl.trim(),
    input.assetId || null,
    input.trimNote.trim(),
    input.fallback.trim(),
    input.assignee.trim(),
    input.decision,
    shotId,
  );
  touch(projectId);
  refreshQuality(projectId);
}

function validateShot(input: { inMs: number; outMs: number; shotType: string; decision: string; narration: string }) {
  if (!Number.isInteger(input.inMs) || !Number.isInteger(input.outMs) || input.outMs <= input.inMs || input.inMs < 0) {
    throw new ActionError("Enter an in point before the out point, using mm:ss:ff.");
  }
  if (!shotTypes.includes(input.shotType as (typeof shotTypes)[number])) throw new ActionError("Choose a shot type.");
  if (!shotDecisions.includes(input.decision as (typeof shotDecisions)[number])) {
    throw new ActionError("Choose a shot decision.");
  }
  if (input.narration.trim().length < 1) throw new ActionError("Each row needs the narration it covers.");
}

export function shots(guideId: string) {
  return many<{
    id: string;
    stable_key: string;
    in_ms: number;
    out_ms: number;
    chapter: string;
    narration: string;
    instruction: string;
    shot_type: string;
    source_url: string;
    asset_id: string | null;
    trim_note: string;
    fallback: string;
    assignee: string;
    decision: string;
  }>("SELECT * FROM shot_rows WHERE guide_version_id = ? ORDER BY sort_index ASC, in_ms ASC", guideId);
}

export function guides(projectId: string) {
  return many<{ id: string; locked_at: string | null; stale_reason: string; created_at: string; parent_id: string | null }>(
    "SELECT id, locked_at, stale_reason, created_at, parent_id FROM guide_versions WHERE project_id = ? ORDER BY created_at DESC",
    projectId,
  );
}

export function lockGuide(userId: string, projectId: string) {
  requireCapability(userId, projectId, "guide:write");
  const guide = latestGuide(projectId);
  if (!guide || guide.locked_at) throw new ActionError("There is no draft guide to lock.");
  const count = Number(one<{ c: number }>("SELECT COUNT(*) AS c FROM shot_rows WHERE guide_version_id = ?", guide.id)?.c ?? 0);
  if (count === 0) throw new ActionError("Add at least one shot before locking the guide.");
  transaction(() => {
    run("UPDATE guide_versions SET locked_at = ?, locked_by = ? WHERE id = ?", nowIso(), userId, guide.id);
    touch(projectId);
    audit(userId, projectId, "guide.locked", "guide", guide.id);
  });
  refreshQuality(projectId);
}

export function branchGuide(userId: string, projectId: string) {
  requireCapability(userId, projectId, "guide:write");
  const guide = latestGuide(projectId);
  if (!guide?.locked_at) throw new ActionError("Lock the current guide before opening another version.");
  const id = createId("gde");
  const rows = shots(guide.id);
  transaction(() => {
    run(
      "INSERT INTO guide_versions (id, project_id, parent_id, locked_at, locked_by, stale_reason, created_by, created_at) VALUES (?, ?, ?, NULL, NULL, '', ?, ?)",
      id,
      projectId,
      guide.id,
      userId,
      nowIso(),
    );
    for (const row of rows) {
      run(
        `INSERT INTO shot_rows (
          id, guide_version_id, stable_key, sort_index, in_ms, out_ms, chapter, narration, instruction,
          shot_type, source_url, asset_id, trim_note, fallback, assignee, decision, preview_media_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
        createId("sht"),
        id,
        row.stable_key,
        rows.indexOf(row),
        row.in_ms,
        row.out_ms,
        row.chapter,
        row.narration,
        row.instruction,
        row.shot_type,
        row.source_url,
        row.asset_id,
        row.trim_note,
        row.fallback,
        row.assignee,
        row.decision,
      );
    }
    touch(projectId);
    audit(userId, projectId, "guide.branched", "guide", id);
  });
  return id;
}

export function addAsset(
  userId: string,
  projectId: string,
  input: {
    label: string;
    provider: string;
    sourceUrl: string;
    statedTerms: string;
    attribution: string;
    plannedUse: string;
  },
) {
  requireCapability(userId, projectId, "asset:write");
  if (input.label.trim().length < 2) throw new ActionError("Name the asset.");
  const id = createId("ast");
  transaction(() => {
    run(
      `INSERT INTO assets (
        id, project_id, label, provider, source_url, stated_terms, attribution, planned_use, state, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'unknown', ?, ?)`,
      id,
      projectId,
      input.label.trim(),
      input.provider.trim(),
      input.sourceUrl.trim(),
      input.statedTerms.trim(),
      input.attribution.trim(),
      input.plannedUse.trim(),
      userId,
      nowIso(),
    );
    audit(userId, projectId, "asset.added", "asset", id);
  });
  return id;
}

export function decideAsset(
  userId: string,
  projectId: string,
  assetId: string,
  state: string,
  note: string,
  replacementAssetId: string,
) {
  const role = requireCapability(userId, projectId, "asset:write");
  if (!Object.prototype.hasOwnProperty.call(assetStateLabel, state)) {
    throw new ActionError("Choose an asset state.");
  }
  if (state === "permission-confirmed" && !can(role, "asset:clear")) {
    throw new ActionError("Permission confirmed is recorded by the producer, not assumed from evidence.");
  }
  const asset = one("SELECT id FROM assets WHERE id = ? AND project_id = ?", assetId, projectId);
  if (!asset) throw new ActionError("That asset is not on this project.");
  if (replacementAssetId) {
    const replacement = one<{ state: string }>(
      "SELECT state FROM assets WHERE id = ? AND project_id = ?",
      replacementAssetId,
      projectId,
    );
    if (!replacement) throw new ActionError("The replacement asset is not on this project.");
  }
  if (state === "evidence-recorded" && note.trim().length < 3) {
    throw new ActionError("Record what evidence you actually have. Evidence is not permission.");
  }
  transaction(() => {
    run(
      "INSERT INTO asset_decisions (id, asset_id, state, note, replacement_asset_id, reviewer_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      createId("dec"),
      assetId,
      state,
      note.trim(),
      replacementAssetId || null,
      userId,
      nowIso(),
    );
    run("UPDATE assets SET state = ? WHERE id = ?", state, assetId);
    if (note.trim()) {
      run(
        "INSERT INTO usage_evidence (id, asset_id, body, created_by, created_at) VALUES (?, ?, ?, ?, ?)",
        createId("evi"),
        assetId,
        note.trim(),
        userId,
        nowIso(),
      );
    }
    audit(userId, projectId, "asset.decided", "asset", assetId);
  });
}

export function assets(projectId: string) {
  return many<{
    id: string;
    label: string;
    provider: string;
    source_url: string;
    stated_terms: string;
    attribution: string;
    planned_use: string;
    state: AssetState;
    created_at: string;
  }>("SELECT * FROM assets WHERE project_id = ? ORDER BY created_at DESC", projectId);
}

export function evidenceFor(assetId: string) {
  return many<{ body: string; created_at: string }>(
    "SELECT body, created_at FROM usage_evidence WHERE asset_id = ? ORDER BY created_at DESC",
    assetId,
  );
}

export function addCut(
  userId: string,
  projectId: string,
  input: { label: string; kind: string; filename?: string; bytes?: Buffer },
) {
  requireCapability(userId, projectId, "cut:write");
  if (input.kind !== "opening" && input.kind !== "full") throw new ActionError("Mark the cut as an opening checkpoint or a full cut.");
  if (input.label.trim().length < 2) throw new ActionError("Name this cut version.");
  let mediaId: string | null = null;
  if (input.bytes && input.filename) {
    mediaId = saveProjectFile({
      projectId,
      userId,
      filename: input.filename,
      bytes: input.bytes,
      expected: "video",
    }).id;
  }
  const script = one<{ id: string }>(
    "SELECT id FROM script_versions WHERE project_id = ? AND locked_at IS NOT NULL ORDER BY locked_at DESC LIMIT 1",
    projectId,
  );
  const guide = one<{ id: string }>(
    "SELECT id FROM guide_versions WHERE project_id = ? AND locked_at IS NOT NULL ORDER BY locked_at DESC LIMIT 1",
    projectId,
  );
  const vo = one<{ id: string }>(
    "SELECT id FROM vo_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  const id = createId("cut");
  transaction(() => {
    run(
      `INSERT INTO cut_versions (
        id, project_id, label, kind, media_id, script_version_id, guide_version_id, vo_version_id, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      projectId,
      input.label.trim(),
      input.kind,
      mediaId,
      script?.id ?? null,
      guide?.id ?? null,
      vo?.id ?? null,
      userId,
      nowIso(),
    );
    touch(projectId);
    audit(userId, projectId, "cut.added", "cut", id);
  });
  return id;
}

export function cuts(projectId: string) {
  return many<{
    id: string;
    label: string;
    kind: string;
    media_id: string | null;
    script_version_id: string | null;
    guide_version_id: string | null;
    vo_version_id: string | null;
    created_at: string;
  }>("SELECT * FROM cut_versions WHERE project_id = ? ORDER BY created_at DESC", projectId);
}

export function addComment(
  userId: string,
  projectId: string,
  input: { cutId: string; atMs: number; body: string; assigneeId: string },
) {
  requireCapability(userId, projectId, "comment:write");
  if (!Number.isInteger(input.atMs) || input.atMs < 0) throw new ActionError("Enter a timecode for the note.");
  if (input.body.trim().length < 2) throw new ActionError("Write the note.");
  const cut = one("SELECT id FROM cut_versions WHERE id = ? AND project_id = ?", input.cutId, projectId);
  if (!cut) throw new ActionError("That cut is not on this project.");
  const id = createId("cmt");
  transaction(() => {
    run(
      `INSERT INTO comments (
        id, cut_version_id, at_ms, body, author_id, assignee_id, created_at, resolved_at, resolved_by, resolution_note, resolution_cut_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, '', NULL)`,
      id,
      input.cutId,
      input.atMs,
      input.body.trim(),
      userId,
      input.assigneeId || null,
      nowIso(),
    );
    run(
      "INSERT INTO revision_tasks (id, comment_id, project_id, status, created_at, closed_at) VALUES (?, ?, ?, 'open', ?, NULL)",
      createId("tsk"),
      id,
      projectId,
      nowIso(),
    );
    touch(projectId);
    audit(userId, projectId, "comment.added", "comment", id);
  });
  return id;
}

export function resolveComment(
  userId: string,
  projectId: string,
  commentId: string,
  resolutionNote: string,
  resolutionCutId: string,
) {
  requireCapability(userId, projectId, "comment:write");
  const comment = one<{ id: string; cut_version_id: string; at_ms: number; body: string }>(
    `SELECT comments.id, comments.cut_version_id, comments.at_ms, comments.body
     FROM comments JOIN cut_versions ON cut_versions.id = comments.cut_version_id
     WHERE comments.id = ? AND cut_versions.project_id = ?`,
    commentId,
    projectId,
  );
  if (!comment) throw new ActionError("That note is not on this project.");
  if (resolutionCutId) {
    const cut = one("SELECT id FROM cut_versions WHERE id = ? AND project_id = ?", resolutionCutId, projectId);
    if (!cut) throw new ActionError("The resolution cut is not on this project.");
  }
  if (resolutionNote.trim().length < 2) throw new ActionError("Say how the note was resolved.");
  transaction(() => {
    run(
      `UPDATE comments SET resolved_at = ?, resolved_by = ?, resolution_note = ?, resolution_cut_id = ?
       WHERE id = ?`,
      nowIso(),
      userId,
      resolutionNote.trim(),
      resolutionCutId || null,
      comment.id,
    );
    run("UPDATE revision_tasks SET status = 'closed', closed_at = ? WHERE comment_id = ?", nowIso(), comment.id);
    audit(userId, projectId, "comment.resolved", "comment", comment.id);
  });
}

export function comments(cutId: string) {
  return many<{
    id: string;
    cut_version_id: string;
    at_ms: number;
    body: string;
    author_id: string;
    assignee_id: string | null;
    created_at: string;
    resolved_at: string | null;
    resolution_note: string;
    resolution_cut_id: string | null;
  }>("SELECT * FROM comments WHERE cut_version_id = ? ORDER BY at_ms ASC, created_at ASC", cutId);
}

export function linkedResolutions(cutId: string) {
  return many<{ id: string; at_ms: number; body: string; resolution_note: string; cut_version_id: string }>(
    "SELECT id, at_ms, body, resolution_note, cut_version_id FROM comments WHERE resolution_cut_id = ? ORDER BY at_ms ASC",
    cutId,
  );
}

export function approveCut(userId: string, projectId: string, cutId: string) {
  requireCapability(userId, projectId, "cut:approve");
  const cut = one<{
    id: string;
    script_version_id: string | null;
    guide_version_id: string | null;
    vo_version_id: string | null;
  }>("SELECT * FROM cut_versions WHERE id = ? AND project_id = ?", cutId, projectId);
  if (!cut) throw new ActionError("That cut is not on this project.");
  if (!cut.script_version_id || !cut.guide_version_id) {
    throw new ActionError("Approve a cut only after it is tied to a locked script and a locked guide.");
  }
  const guide = one<{ locked_at: string | null }>("SELECT locked_at FROM guide_versions WHERE id = ?", cut.guide_version_id);
  const script = one<{ locked_at: string | null }>("SELECT locked_at FROM script_versions WHERE id = ?", cut.script_version_id);
  if (!guide?.locked_at || !script?.locked_at) {
    throw new ActionError("The script and guide on this cut must still be the locked versions.");
  }
  const open = Number(
    one<{ c: number }>("SELECT COUNT(*) AS c FROM comments WHERE cut_version_id = ? AND resolved_at IS NULL", cutId)?.c ?? 0,
  );
  if (open > 0) throw new ActionError("Resolve the open notes on this cut before approving it.");
  const id = createId("apr");
  transaction(() => {
    run(
      `INSERT INTO approvals (
        id, project_id, cut_version_id, script_version_id, guide_version_id, vo_version_id, user_id, created_at, stale, stale_reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, '')`,
      id,
      projectId,
      cutId,
      cut.script_version_id,
      cut.guide_version_id,
      cut.vo_version_id,
      userId,
      nowIso(),
    );
    touch(projectId);
    audit(userId, projectId, "cut.approved", "cut", cutId);
  });
  return id;
}

export function projectMembers(projectId: string) {
  return many<{ user_id: string; role: Role; name: string; email: string }>(
    `SELECT project_members.user_id, project_members.role, users.name, users.email
     FROM project_members JOIN users ON users.id = project_members.user_id
     WHERE project_members.project_id = ?`,
    projectId,
  );
}

export function refreshQuality(projectId: string) {
  const guide = one<{ id: string }>(
    "SELECT id FROM guide_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  const brief = one<{ delivery_preset: string }>(
    "SELECT delivery_preset FROM brief_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  run("DELETE FROM quality_checks WHERE project_id = ? AND reviewed_at IS NULL", projectId);
  if (!guide) return;
  const rows = shots(guide.id);
  const flags = guideFlags(
    rows.map((row) => ({
      stableKey: row.stable_key,
      inMs: row.in_ms,
      outMs: row.out_ms,
      shotType: row.shot_type,
      instruction: row.instruction,
      chapter: row.chapter,
    })),
    brief?.delivery_preset ?? "doc-1440",
  );
  for (const flag of flags) {
    run(
      "INSERT INTO quality_checks (id, project_id, code, severity, message, created_at, reviewed_at, reviewed_by) VALUES (?, ?, ?, ?, ?, ?, NULL, NULL)",
      createId("qc"),
      projectId,
      flag.code,
      flag.severity,
      flag.message,
      nowIso(),
    );
  }
}

export function qualityChecks(projectId: string) {
  return many<{ id: string; code: string; severity: string; message: string; reviewed_at: string | null }>(
    "SELECT id, code, severity, message, reviewed_at FROM quality_checks WHERE project_id = ? ORDER BY created_at DESC",
    projectId,
  );
}

export function reviewQuality(userId: string, projectId: string, checkId: string) {
  requireCapability(userId, projectId, "delivery:write");
  run(
    "UPDATE quality_checks SET reviewed_at = ?, reviewed_by = ? WHERE id = ? AND project_id = ?",
    nowIso(),
    userId,
    checkId,
    projectId,
  );
}

export function deliveryGate(projectId: string) {
  const script = one<{ id: string }>(
    "SELECT id FROM script_versions WHERE project_id = ? AND locked_at IS NOT NULL ORDER BY locked_at DESC LIMIT 1",
    projectId,
  );
  const vo = one<{ script_version_id: string | null; alignment: string }>(
    "SELECT script_version_id, alignment FROM vo_versions WHERE project_id = ? AND alignment = 'file-confirmed' ORDER BY confirmed_at DESC LIMIT 1",
    projectId,
  );
  const guide = one<{ id: string }>(
    "SELECT id FROM guide_versions WHERE project_id = ? AND locked_at IS NOT NULL ORDER BY locked_at DESC LIMIT 1",
    projectId,
  );
  const cut = one<{ id: string }>(
    "SELECT id FROM cut_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  const approval = cut
    ? one<{ id: string; stale: number }>(
        "SELECT id, stale FROM approvals WHERE cut_version_id = ? ORDER BY created_at DESC LIMIT 1",
        cut.id,
      )
    : undefined;
  const guideRows = guide ? shots(guide.id) : [];
  const missing = guideRows.filter((row) => !row.asset_id).length;
  const used = guide
    ? many<{ label: string; state: AssetState; id: string }>(
        `SELECT DISTINCT assets.id, assets.label, assets.state
         FROM shot_rows JOIN assets ON assets.id = shot_rows.asset_id
         WHERE shot_rows.guide_version_id = ?`,
        guide.id,
      )
    : [];
  return releaseBlockers({
    scriptLocked: Boolean(script),
    voFileConfirmed: Boolean(vo && script && vo.script_version_id === script.id && vo.alignment === "file-confirmed"),
    guideLocked: Boolean(guide),
    rowsMissingAsset: missing,
    cutApproved: Boolean(approval && approval.stale === 0),
    approvalStale: Boolean(approval && approval.stale === 1),
    assets: used.map((asset) => ({
      label: asset.label,
      state: asset.state,
      replacementCleared: replacementCleared(asset.id),
    })),
  });
}

function replacementCleared(assetId: string) {
  const decision = one<{ replacement_asset_id: string | null; state: string }>(
    "SELECT replacement_asset_id, state FROM asset_decisions WHERE asset_id = ? ORDER BY created_at DESC LIMIT 1",
    assetId,
  );
  if (!decision?.replacement_asset_id || decision.state !== "hold-replace") return false;
  const replacement = one<{ state: string }>("SELECT state FROM assets WHERE id = ?", decision.replacement_asset_id);
  return replacement?.state === "permission-confirmed";
}

export function recordDelivery(
  userId: string,
  projectId: string,
  input: { kind: "master" | "proxy"; filename: string; bytes: Buffer },
) {
  requireCapability(userId, projectId, "delivery:write");
  const blockers = deliveryGate(projectId);
  if (blockers.length > 0) {
    throw new ActionError(blockers.join(" "));
  }
  const cut = one<{ id: string }>(
    "SELECT id FROM cut_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  const approval = one<{ id: string }>(
    "SELECT id FROM approvals WHERE cut_version_id = ? AND stale = 0 ORDER BY created_at DESC LIMIT 1",
    cut!.id,
  );
  const brief = one<{ delivery_preset: string }>(
    "SELECT delivery_preset FROM brief_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  const file = saveProjectFile({
    projectId,
    userId,
    filename: input.filename,
    bytes: input.bytes,
    expected: "video",
  });
  const id = createId("del");
  transaction(() => {
    run(
      `INSERT INTO deliveries (
        id, project_id, cut_version_id, approval_id, media_id, kind, preset, filename, byte_size, sha256, inspection, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      projectId,
      cut!.id,
      approval!.id,
      file.id,
      input.kind,
      brief?.delivery_preset ?? "agreed-later",
      input.filename,
      file.byteSize,
      file.sha256,
      "File identity is the stored SHA-256 and byte size. Codec, frame size, frame rate and duration were not inspected.",
      userId,
      nowIso(),
    );
    touch(projectId);
    audit(userId, projectId, "delivery.recorded", "delivery", id);
  });
  return id;
}

export function deliveries(projectId: string) {
  return many<{
    id: string;
    kind: string;
    preset: string;
    filename: string;
    byte_size: number;
    sha256: string;
    inspection: string;
    media_id: string;
    created_at: string;
    cut_version_id: string;
  }>("SELECT * FROM deliveries WHERE project_id = ? ORDER BY created_at DESC", projectId);
}

export function guideSheet(userId: string, projectId: string) {
  requireCapability(userId, projectId, "project:read");
  const guide = one<{ id: string; locked_at: string | null }>(
    "SELECT id, locked_at FROM guide_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  if (!guide) return null;
  const rows = shots(guide.id);
  const header = [
    "stable_key",
    "in",
    "out",
    "duration_ms",
    "chapter",
    "narration",
    "instruction",
    "type",
    "source_url",
    "asset_id",
    "decision",
    "guide_version_id",
  ];
  const body = rows.map((row) => [
    row.stable_key,
    String(row.in_ms),
    String(row.out_ms),
    String(row.out_ms - row.in_ms),
    row.chapter,
    row.narration,
    row.instruction,
    row.shot_type,
    row.source_url,
    row.asset_id ?? "",
    row.decision,
    guide.id,
  ]);
  return { guideId: guide.id, locked: Boolean(guide.locked_at), rows: [header, ...body] };
}

export function guideManifest(userId: string, projectId: string) {
  const sheet = guideSheet(userId, projectId);
  if (!sheet) return null;
  const guide = one<{ id: string; locked_at: string | null; stale_reason: string }>(
    "SELECT id, locked_at, stale_reason FROM guide_versions WHERE id = ?",
    sheet.guideId,
  );
  const assetRows = many("SELECT id, label, state, provider, source_url, stated_terms FROM assets WHERE project_id = ?", projectId);
  return {
    projectId,
    guideVersionId: sheet.guideId,
    lockedAt: guide?.locked_at ?? null,
    staleReason: guide?.stale_reason ?? "",
    rows: sheet.rows.slice(1),
    assets: assetRows,
  };
}

export function buildOverview(projectId: string) {
  const project = one<{ id: string; title: string; workspace_id: string }>(
    "SELECT id, title, workspace_id FROM projects WHERE id = ?",
    projectId,
  );
  if (!project) return null;
  const script = one<{ id: string; locked_at: string | null }>(
    "SELECT id, locked_at FROM script_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  const lockedScript = one<{ id: string }>(
    "SELECT id FROM script_versions WHERE project_id = ? AND locked_at IS NOT NULL ORDER BY locked_at DESC LIMIT 1",
    projectId,
  );
  const vo = one<{ id: string; alignment: string; script_version_id: string | null; media_id: string | null }>(
    "SELECT id, alignment, script_version_id, media_id FROM vo_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  const guide = latestGuide(projectId);
  const cut = one<{ id: string; label: string }>(
    "SELECT id, label FROM cut_versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
    projectId,
  );
  const openComments = cut
    ? Number(
        one<{ c: number }>(
          "SELECT COUNT(*) AS c FROM comments WHERE cut_version_id = ? AND resolved_at IS NULL",
          cut.id,
        )?.c ?? 0,
      )
    : 0;
  const approval = cut
    ? one<{ stale: number }>(
        "SELECT stale FROM approvals WHERE cut_version_id = ? ORDER BY created_at DESC LIMIT 1",
        cut.id,
      )
    : undefined;
  const voConfirmed = Boolean(
    vo && lockedScript && vo.alignment === "file-confirmed" && vo.script_version_id === lockedScript.id,
  );
  const cutApproved = Boolean(approval && approval.stale === 0);
  const approvalStale = Boolean(approval && approval.stale === 1);
  const deliveredRow = cut
    ? one("SELECT id FROM deliveries WHERE cut_version_id = ? ORDER BY created_at DESC LIMIT 1", cut.id)
    : undefined;
  const status: ProjectStatus = deriveProjectStatus({
    scriptLocked: Boolean(lockedScript),
    voConfirmed,
    hasCut: Boolean(cut),
    openComments,
    cutApproved,
    approvalStale,
    delivered: Boolean(deliveredRow) && cutApproved && !approvalStale,
  });
  const previousGuide = guide?.parent_id ? shots(guide.parent_id) : [];
  const currentShots = guide ? shots(guide.id) : [];
  const changes = guide?.parent_id
    ? shotDiff(
        previousGuide.map((row) => ({ stableKey: row.stable_key, inMs: row.in_ms, outMs: row.out_ms, narration: row.narration })),
        currentShots.map((row) => ({ stableKey: row.stable_key, inMs: row.in_ms, outMs: row.out_ms, narration: row.narration })),
      )
    : [];
  return {
    project,
    status,
    next: nextAction(status, approvalStale),
    approvalStale,
    scriptDrafting: Boolean(script && !script.locked_at),
    blockers: deliveryGate(projectId),
    scriptLocked: Boolean(lockedScript),
    voConfirmed,
    guideStale: guide?.stale_reason ?? "",
    diff: changes,
    events: many<{ action: string; created_at: string; target_type: string }>(
      "SELECT action, created_at, target_type FROM audit_events WHERE project_id = ? ORDER BY created_at DESC LIMIT 8",
      projectId,
    ),
  };
}

export function overviewFor(userId: string, projectId: string) {
  if (!projectRole(userId, projectId)) return null;
  return buildOverview(projectId);
}

export function roleFor(userId: string, projectId: string) {
  return projectRole(userId, projectId);
}

export function mediaFile(mediaId: string, projectId: string) {
  return one<{ id: string; filename: string; mime: string; byte_size: number; sha256: string; duplicate_of: string | null; kind: string }>(
    "SELECT id, filename, mime, byte_size, sha256, duplicate_of, kind FROM media_files WHERE id = ? AND project_id = ?",
    mediaId,
    projectId,
  );
}

export function jobsFor(projectId: string) {
  return many<{ id: string; kind: string; status: string; error: string; idempotency_key: string }>(
    "SELECT id, kind, status, error, idempotency_key FROM jobs WHERE project_id = ? ORDER BY created_at DESC",
    projectId,
  );
}

export function retryInspection(projectId: string, mediaId: string) {
  const media = one("SELECT id FROM media_files WHERE id = ? AND project_id = ?", mediaId, projectId);
  if (!media) throw new ActionError("That file is not on this project.");
  return { id: recordInspection(projectId, mediaId) };
}
