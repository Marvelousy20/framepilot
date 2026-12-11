export const assetStates = [
  "unknown",
  "evidence-recorded",
  "review-needed",
  "permission-confirmed",
  "hold-replace",
] as const;

export type AssetState = (typeof assetStates)[number];

export const assetStateLabel: Record<AssetState, string> = {
  unknown: "Unknown",
  "evidence-recorded": "Evidence recorded",
  "review-needed": "Review needed",
  "permission-confirmed": "Permission confirmed",
  "hold-replace": "Hold / replace",
};

export type ProjectStatus =
  | "scope-open"
  | "waiting-for-vo"
  | "in-edit"
  | "ready-for-review"
  | "changes-requested"
  | "delivered";

export const projectStatusLabel: Record<ProjectStatus, string> = {
  "scope-open": "Scope open",
  "waiting-for-vo": "Waiting for VO",
  "in-edit": "In edit",
  "ready-for-review": "Ready for review",
  "changes-requested": "Changes requested",
  delivered: "Delivered",
};

export type StatusInput = {
  scriptLocked: boolean;
  voConfirmed: boolean;
  hasCut: boolean;
  openComments: number;
  cutApproved: boolean;
  approvalStale: boolean;
  delivered: boolean;
};

export function deriveProjectStatus(input: StatusInput): ProjectStatus {
  if (input.delivered && input.cutApproved && !input.approvalStale) return "delivered";
  if (input.hasCut && input.openComments > 0) return "changes-requested";
  if (input.hasCut && !input.cutApproved) return "ready-for-review";
  if (!input.scriptLocked) return "scope-open";
  if (!input.voConfirmed) return "waiting-for-vo";
  return "in-edit";
}

export function assetTone(state: AssetState): "approved" | "review" | "danger" | "neutral" {
  if (state === "permission-confirmed") return "approved";
  if (state === "review-needed") return "review";
  if (state === "hold-replace") return "danger";
  return "neutral";
}

export function projectStatusTone(status: ProjectStatus): "approved" | "review" | "neutral" {
  if (status === "delivered") return "approved";
  if (status === "ready-for-review" || status === "changes-requested" || status === "waiting-for-vo") {
    return "review";
  }
  return "neutral";
}

export function nextAction(status: ProjectStatus, approvalStale: boolean) {
  if (approvalStale && status !== "delivered") {
    return "Renew approval. A locked input changed, and the earlier approval stays on its original version.";
  }
  switch (status) {
    case "scope-open":
      return "Record the brief and lock the script that the edit will follow.";
    case "waiting-for-vo":
      return "Add the recorded voiceover and confirm it against the locked script. Until then, timings stay provisional.";
    case "in-edit":
      return "Build the visual guide, attach assets, and upload the cut for review.";
    case "ready-for-review":
      return "The named approver reviews this cut version and either approves it or leaves a note.";
    case "changes-requested":
      return "Resolve the open notes on the cut they belong to, then upload the next version.";
    case "delivered":
      return "The approved master is on file. Publication stays with the channel.";
  }
}

export type AssetGate = {
  label: string;
  state: AssetState;
  replacementCleared: boolean;
};

export function assetBlocksDelivery(asset: AssetGate) {
  if (asset.state === "permission-confirmed") return false;
  if (asset.state === "hold-replace" && asset.replacementCleared) return false;
  return true;
}

export type ReleaseInput = {
  scriptLocked: boolean;
  voFileConfirmed: boolean;
  guideLocked: boolean;
  rowsMissingAsset: number;
  cutApproved: boolean;
  approvalStale: boolean;
  assets: AssetGate[];
};

export function releaseBlockers(input: ReleaseInput) {
  const blockers: string[] = [];
  if (!input.scriptLocked) blockers.push("The script is not locked.");
  if (!input.voFileConfirmed) {
    blockers.push(
      "The voiceover file is not confirmed against the locked script. Guide timings stay provisional.",
    );
  }
  if (!input.guideLocked) blockers.push("The visual guide is not locked.");
  if (input.rowsMissingAsset > 0) {
    blockers.push("At least one shot on the locked guide has no asset.");
  }
  if (!input.cutApproved) blockers.push("This cut has no current approval.");
  if (input.approvalStale) {
    blockers.push("An approved input changed. The previous approval remains, and delivery needs a new one.");
  }
  for (const asset of input.assets) {
    if (!assetBlocksDelivery(asset)) continue;
    blockers.push(
      `${asset.label} is “${assetStateLabel[asset.state]}”. Recording evidence is not permission to release it.`,
    );
  }
  return blockers;
}

export type GuideRowCheck = {
  stableKey: string;
  inMs: number;
  outMs: number;
  shotType: string;
  instruction: string;
  chapter: string;
};

export type QualityFlag = {
  code: string;
  severity: "review" | "block";
  message: string;
};

export function guideFlags(rows: GuideRowCheck[], preset: string): QualityFlag[] {
  const flags: QualityFlag[] = [];
  const sorted = [...rows].sort((a, b) => a.inMs - b.inMs);
  for (const row of sorted) {
    if (!Number.isInteger(row.inMs) || !Number.isInteger(row.outMs) || row.outMs <= row.inMs) {
      flags.push({
        code: "bounds",
        severity: "block",
        message: `Row ${row.stableKey} needs an in point before its out point.`,
      });
      continue;
    }
    if (preset !== "doc-1440") continue;
    const duration = row.outMs - row.inMs;
    if (duration < 3000 || duration > 6000) {
      flags.push({
        code: "beat-length",
        severity: "review",
        message: `Row ${row.stableKey} runs ${duration} ms. The documentary 1440 preset expects beats of about 3–6 seconds. An editor can keep it.`,
      });
    }
    if (row.inMs < 600_000 && row.shotType === "approved-graphic") {
      flags.push({
        code: "early-graphic",
        severity: "review",
        message: `Row ${row.stableKey} is a graphic inside the first ten minutes.`,
      });
    }
  }
  if (preset === "doc-1440" && rows.length > 0) {
    const hasCard = rows.some(
      (row) => row.inMs < 600_000 && /chapter card/i.test(`${row.instruction} ${row.chapter}`),
    );
    if (!hasCard) {
      flags.push({
        code: "chapter-card",
        severity: "review",
        message: "No row in the first ten minutes mentions a chapter card.",
      });
    }
  }
  for (let index = 1; index < sorted.length; index += 1) {
    const previous = sorted[index - 1];
    const current = sorted[index];
    if (previous && current && current.inMs < previous.outMs) {
      flags.push({
        code: "overlap",
        severity: "review",
        message: `Rows ${previous.stableKey} and ${current.stableKey} overlap.`,
      });
    }
  }
  return flags;
}

export function shotDiff(
  previous: Array<{ stableKey: string; inMs: number; outMs: number; narration: string }>,
  next: Array<{ stableKey: string; inMs: number; outMs: number; narration: string }>,
) {
  const prior = new Map(previous.map((row) => [row.stableKey, row]));
  const changes: string[] = [];
  for (const row of next) {
    const before = prior.get(row.stableKey);
    if (!before) {
      changes.push(`${row.stableKey} is new.`);
      continue;
    }
    if (before.inMs !== row.inMs || before.outMs !== row.outMs) {
      changes.push(`${row.stableKey} timing changed.`);
    }
    if (before.narration !== row.narration) {
      changes.push(`${row.stableKey} narration changed.`);
    }
  }
  for (const row of previous) {
    if (!next.some((item) => item.stableKey === row.stableKey)) {
      changes.push(`${row.stableKey} was removed from this version.`);
    }
  }
  return changes;
}
