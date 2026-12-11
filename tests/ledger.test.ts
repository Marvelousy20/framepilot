import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { estimateNarrationMs, formatSpokenLength } from "../config/production";
import { assetTone, deriveProjectStatus, guideFlags, releaseBlockers } from "../lib/workflow";
import { durationMs, formatTimecode, framesToMs, msToFrames, parseTimecode } from "../lib/timecode";
import { validateContact, validateIntake } from "../lib/validation";
import { workbook } from "../lib/spreadsheet";

const dir = mkdtempSync(path.join(tmpdir(), "cut-ledger-"));
process.env.LEDGER_DB_PATH = path.join(dir, "ledger.sqlite");
process.env.SESSION_SECRET = "test-secret-value-32chars";
process.env.STAFF_EMAIL = "owner@cutledger.test";
process.env.STAFF_PASSWORD = "correct-horse";

test.after(() => {
  rmSync(dir, { recursive: true, force: true });
});

test("narration length is estimated from the word count", () => {
  assert.equal(estimateNarrationMs(140), 60_000);
  assert.equal(formatSpokenLength(60_000), "1 min");
  assert.equal(formatSpokenLength(90_000), "1 min 30 sec");
  assert.equal(formatSpokenLength(30_000), "30 sec");
});

test("timecode round-trips frames without cumulative drift", () => {
  for (let frame = 0; frame <= 90; frame += 1) {
    const ms = framesToMs(frame);
    assert.equal(msToFrames(ms), frame);
  }
  assert.equal(parseTimecode("00:07:00"), 7000);
  assert.equal(formatTimecode(7000), "00:07:00");
  assert.equal(durationMs(0, 6000), 6000);
  assert.equal(parseTimecode("00:00:30"), null);
});

test("evidence recorded never clears a delivery", () => {
  assert.equal(assetTone("evidence-recorded"), "neutral");
  assert.equal(assetTone("permission-confirmed"), "approved");
  const blockers = releaseBlockers({
    scriptLocked: true,
    voFileConfirmed: true,
    guideLocked: true,
    rowsMissingAsset: 0,
    cutApproved: true,
    approvalStale: false,
    assets: [{ label: "Station wide", state: "evidence-recorded", replacementCleared: false }],
  });
  assert.match(blockers.join(" "), /Evidence recorded/);
  assert.equal(
    releaseBlockers({
      scriptLocked: true,
      voFileConfirmed: true,
      guideLocked: true,
      rowsMissingAsset: 0,
      cutApproved: true,
      approvalStale: false,
      assets: [{ label: "Station wide", state: "permission-confirmed", replacementCleared: false }],
    }).length,
    0,
  );
});

test("status follows the workflow and a stale approval is not delivered", () => {
  assert.equal(
    deriveProjectStatus({
      scriptLocked: true,
      voConfirmed: false,
      hasCut: false,
      openComments: 0,
      cutApproved: false,
      approvalStale: false,
      delivered: false,
    }),
    "waiting-for-vo",
  );
  assert.equal(
    deriveProjectStatus({
      scriptLocked: true,
      voConfirmed: true,
      hasCut: true,
      openComments: 1,
      cutApproved: false,
      approvalStale: false,
      delivered: true,
    }),
    "changes-requested",
  );
});

test("guide flags catch bad bounds and early graphics without rejecting a human choice", () => {
  const flags = guideFlags(
    [
      {
        stableKey: "R01",
        inMs: 0,
        outMs: 1000,
        shotType: "approved-graphic",
        instruction: "Title card",
        chapter: "",
      },
    ],
    "doc-1440",
  );
  assert.ok(flags.some((flag) => flag.code === "beat-length" && flag.severity === "review"));
  assert.ok(flags.some((flag) => flag.code === "early-graphic"));
});

test("intake validation keeps field errors", () => {
  const errors = validateIntake({
    channelUrl: "not a url",
    runtimeBand: "8-15",
    desiredDate: "2026-12-20",
    scriptReadiness: "approved",
    voReadiness: "recorded",
    projectGoal: "short",
    deliveryFormat: "1440",
    name: "A",
    email: "bad",
    context: "",
    scriptSupport: false,
    companyWebsite: "",
  });
  assert.ok(errors.channelUrl);
  assert.ok(errors.email);
  assert.equal(validateContact({
    name: "Ada Lovelace",
    email: "ada@example.com",
    organisation: "",
    category: "product",
    subject: "Pilot",
    message: "We have an approved script and a voiceover.",
    companyWebsite: "",
  }).form, undefined);
});

test("xlsx is a real workbook", () => {
  const file = path.join(dir, "guide.xlsx");
  writeFileSync(file, workbook([["stable_key", "narration"], ["R02", "The doors were locked."]]));
  const xml = spawnSync("unzip", ["-p", file, "xl/worksheets/sheet1.xml"], { encoding: "utf8" });
  assert.equal(xml.status, 0);
  assert.match(xml.stdout, /The doors were locked/);
});

test("project record keeps versions, blocks unclear assets, and refuses outsiders", async () => {
  const { authenticate } = await import("../lib/accounts");
  const { closeDb } = await import("../lib/db");
  const projects = await import("../lib/projects");
  const { recordIntake } = await import("../lib/enquiries");
  const { resolveGrant, createGrant } = await import("../lib/media");
  const owner = await authenticate("owner@cutledger.test", "correct-horse");
  assert.ok(owner);
  const { canReadQueue } = await import("../lib/authz");
  const { registerAccount } = await import("../lib/accounts");
  const { accessForUser } = await import("../lib/billing");
  const { createProduction, productionFor } = await import("../lib/productions");
  const { runResearch, runRender } = await import("../lib/pipeline");
  assert.equal(runResearch().ok, false);
  assert.equal(runRender().reason, "not-connected");
  const videoId = createProduction(owner.id, "How ports reshape a coastline", 700);
  const video = productionFor(owner.id, videoId);
  assert.equal(video?.status, "idea");
  assert.equal(video?.word_count, 700);
  assert.equal(video?.estimated_ms, estimateNarrationMs(700));
  assert.equal(canReadQueue(owner.id), true);
  assert.equal(accessForUser(owner.id).mode, "billing-offline");
  const member = await registerAccount({
    name: "Channel Owner",
    email: "owner2@example.com",
    password: "long-password",
  });
  assert.equal(canReadQueue(member.id), false);
  assert.equal(productionFor(member.id, videoId), null);
  assert.equal(accessForUser(member.id).mode, "billing-offline");
  assert.ok(projects.createProject(member.id, "City essay"));
  const projectId = projects.createProject(owner.id, "Midnight station");
  projects.saveBrief(owner.id, projectId, {
    channelStyle: "Documentary",
    referenceNotes: "",
    deadline: "2026-12-20",
    deliveryPreset: "doc-1440",
    runtimeBand: "8-15",
    scopedWork: "Pilot",
    openQuestions: "",
    approverName: "Producer",
  });
  projects.saveScript(owner.id, projectId, "The doors were locked.");
  projects.lockScript(owner.id, projectId);
  const assetId = projects.addAsset(owner.id, projectId, {
    label: "Entrance",
    provider: "Archive",
    sourceUrl: "https://example.com/entrance",
    statedTerms: "Review the licence.",
    attribution: "",
    plannedUse: "00:07",
  });
  projects.decideAsset(owner.id, projectId, assetId, "evidence-recorded", "Licence page saved.", "");
  projects.addShot(owner.id, projectId, {
    inMs: 6000,
    outMs: 12000,
    chapter: "Opening",
    narration: "The doors were locked.",
    instruction: "Show the entrance. Chapter card in the lower third.",
    shotType: "archive",
    sourceUrl: "https://example.com/entrance",
    assetId,
    trimNote: "",
    fallback: "Wide",
    assignee: "Editor",
    decision: "selected",
  });
  projects.lockGuide(owner.id, projectId);
  const audio = projects.addVoiceover(owner.id, projectId, "read.mp3", Buffer.from("audio-bytes"));
  projects.confirmVoiceover(owner.id, projectId);
  const again = projects.addVoiceover(owner.id, projectId, "read-copy.mp3", Buffer.from("audio-bytes"));
  assert.equal(again.duplicateOf, audio.mediaId);
  const retried = projects.retryInspection(projectId, audio.mediaId);
  const matching = projects.jobsFor(projectId).filter((job) => job.idempotency_key === `inspect:${audio.mediaId}`);
  assert.equal(matching.length, 1);
  assert.equal(retried.id, matching[0]?.id);
  assert.match(projects.deliveryGate(projectId).join(" "), /Evidence recorded/);
  const cutV1 = projects.addCut(owner.id, projectId, {
    label: "Cut v1",
    kind: "opening",
    filename: "v1.mp4",
    bytes: Buffer.from("proxy-v1"),
  });
  const commentId = projects.addComment(owner.id, projectId, {
    cutId: cutV1,
    atMs: 7000,
    body: "Show the doors.",
    assigneeId: owner.id,
  });
  const cutV2 = projects.addCut(owner.id, projectId, { label: "Cut v2", kind: "opening" });
  projects.resolveComment(owner.id, projectId, commentId, "Replaced on v2.", cutV2);
  const original = projects.comments(cutV1)[0];
  assert.equal(original?.at_ms, 7000);
  assert.equal(original?.cut_version_id, cutV1);
  assert.equal(original?.resolution_cut_id, cutV2);
  const invited = await projectsInvite(owner.id, projectId);
  assert.throws(() => projects.approveCut(invited.userId, projectId, cutV2), /do not have access/);
  projects.decideAsset(owner.id, projectId, assetId, "permission-confirmed", "Licence covers this use.", "");
  projects.approveCut(owner.id, projectId, cutV2);
  projects.reviseScript(owner.id, projectId);
  const overview = projects.overviewFor(owner.id, projectId);
  assert.equal(overview?.approvalStale, true);
  assert.notEqual(overview?.status, "delivered");
  assert.equal(projects.comments(cutV1)[0]?.at_ms, 7000);
  assert.equal(projects.overviewFor(invited.userId, projects.createProject(owner.id, "Other episode")), null);
  const sheet = projects.guideSheet(owner.id, projectId);
  assert.match(sheet?.rows.flat().join("\n") ?? "", /The doors were locked/);
  const saved = recordIntake(
    {
      channelUrl: "https://example.com/channel",
      runtimeBand: "8-15",
      desiredDate: "2026-12-20",
      scriptReadiness: "approved",
      voReadiness: "recorded",
      projectGoal: "Finish the opening five minutes.",
      deliveryFormat: "1440",
      name: "Ada",
      email: "ada@example.com",
      context: "",
      scriptSupport: false,
      companyWebsite: "",
    },
    "hash",
    "same-key",
  );
  const duplicate = recordIntake(
    {
      channelUrl: "https://example.com/channel",
      runtimeBand: "8-15",
      desiredDate: "2026-12-20",
      scriptReadiness: "approved",
      voReadiness: "recorded",
      projectGoal: "Finish the opening five minutes.",
      deliveryFormat: "1440",
      name: "Ada",
      email: "ada@example.com",
      context: "",
      scriptSupport: false,
      companyWebsite: "",
    },
    "hash",
    "same-key",
  );
  assert.equal(duplicate.reference, saved.reference);
  assert.equal(duplicate.duplicate, true);
  const grant = createGrant(audio.mediaId, owner.id, -1);
  assert.equal(resolveGrant(owner.id, grant.id).status, "expired");
  assert.equal(resolveGrant(invited.userId, grant.id).status, "missing");
  const fresh = createGrant(audio.mediaId, owner.id, 5);
  assert.equal(resolveGrant(owner.id, fresh.id).status, "ok");
  closeDb();
});

async function projectsInvite(actorId: string, projectId: string) {
  const { inviteToProject } = await import("../lib/accounts");
  const { requireCapability } = await import("../lib/authz");
  requireCapability(actorId, projectId, "member:invite");
  return inviteToProject({
    projectId,
    name: "Editor",
    email: "editor@cutledger.test",
    role: "editor",
  });
}
