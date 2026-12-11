import { billingConfig, plans, type BillingInterval, type Plan } from "@/config/plans";
import { one } from "./db";
import { ActionError } from "./errors";

/**
 * Providers with a real adapter. Empty until checkout, webhooks and
 * entitlement updates are implemented. A name in the environment does not
 * count, and no row in the database is treated as a paid subscription.
 */
const connectedProviders = new Set<string>();

export type WorkspaceAccess =
  | { mode: "billing-offline" }
  | { mode: "unsubscribed" }
  | { mode: "subscribed"; plan: Plan; interval: BillingInterval };

export function billingProviderConnected() {
  const name = process.env.BILLING_PROVIDER?.trim().toLowerCase() ?? "";
  return name.length > 0 && connectedProviders.has(name);
}

export function accessForWorkspace(workspaceId: string): WorkspaceAccess {
  if (!billingProviderConnected()) return { mode: "billing-offline" };
  const provider = process.env.BILLING_PROVIDER!.trim().toLowerCase();
  const row = one<{ plan_id: string; interval: string }>(
    `SELECT plan_id, interval FROM subscriptions
     WHERE workspace_id = ? AND provider = ? AND status = 'active'`,
    workspaceId,
    provider,
  );
  const plan = plans.find((item) => item.id === row?.plan_id);
  if (!row || !plan || (row.interval !== "month" && row.interval !== "year")) {
    return { mode: "unsubscribed" };
  }
  return { mode: "subscribed", plan, interval: row.interval };
}

export function accessForUser(userId: string): WorkspaceAccess {
  const membership = one<{ workspace_id: string }>(
    "SELECT workspace_id FROM memberships WHERE user_id = ? ORDER BY created_at ASC LIMIT 1",
    userId,
  );
  if (!membership) return { mode: "billing-offline" };
  return accessForWorkspace(membership.workspace_id);
}

export function assertProjectCapacity(workspaceId: string) {
  const access = accessForWorkspace(workspaceId);
  if (access.mode === "unsubscribed") {
    throw new ActionError("This workspace has no active subscription.");
  }
  if (access.mode !== "subscribed") return;
  const count = Number(
    one<{ c: number }>("SELECT COUNT(*) AS c FROM projects WHERE workspace_id = ?", workspaceId)?.c ?? 0,
  );
  if (count >= access.plan.limits.projects) {
    throw new ActionError(`${access.plan.name} includes ${access.plan.limits.projects} projects.`);
  }
}

export function assertCollaboratorCapacity(workspaceId: string) {
  const access = accessForWorkspace(workspaceId);
  if (access.mode === "unsubscribed") {
    throw new ActionError("This workspace has no active subscription.");
  }
  if (access.mode !== "subscribed") return;
  const count = Number(
    one<{ c: number }>("SELECT COUNT(*) AS c FROM memberships WHERE workspace_id = ?", workspaceId)?.c ?? 0,
  );
  if (count >= access.plan.limits.collaborators) {
    throw new ActionError(`${access.plan.name} includes ${access.plan.limits.collaborators} people in the workspace.`);
  }
}

export function billingSummary() {
  return {
    connected: billingProviderConnected(),
    uploadLimitMb: billingConfig.uploadLimitMb,
    annualMonthsCharged: billingConfig.annualMonthsCharged,
    plans,
  };
}
