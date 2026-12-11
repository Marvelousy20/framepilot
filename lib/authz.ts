import { one } from "./db";
import { ActionError } from "./errors";

export const roles = ["owner", "admin", "producer", "editor", "approver", "researcher"] as const;
export type Role = (typeof roles)[number];

export const capabilities = [
  "project:read",
  "brief:write",
  "script:lock",
  "claim:write",
  "vo:write",
  "guide:write",
  "asset:write",
  "asset:clear",
  "cut:write",
  "comment:write",
  "cut:approve",
  "delivery:write",
  "member:invite",
  "queue:read",
] as const;

export type Capability = (typeof capabilities)[number];

const grants: Record<Role, readonly Capability[]> = {
  owner: capabilities,
  admin: capabilities,
  producer: [
    "project:read",
    "brief:write",
    "script:lock",
    "claim:write",
    "vo:write",
    "guide:write",
    "asset:write",
    "asset:clear",
    "cut:write",
    "comment:write",
    "delivery:write",
  ],
  editor: ["project:read", "vo:write", "guide:write", "asset:write", "cut:write", "comment:write"],
  approver: ["project:read", "comment:write", "cut:approve"],
  researcher: ["project:read", "claim:write"],
};

export function isRole(value: string): value is Role {
  return roles.includes(value as Role);
}

export function can(role: Role, capability: Capability) {
  return grants[role].includes(capability);
}

export function projectRole(userId: string, projectId: string) {
  const row = one<{ role: string }>(
    "SELECT role FROM project_members WHERE project_id = ? AND user_id = ?",
    projectId,
    userId,
  );
  if (!row || !isRole(row.role)) return null;
  return row.role;
}

export function requireCapability(userId: string, projectId: string, capability: Capability) {
  const role = projectRole(userId, projectId);
  if (!role || !can(role, capability)) {
    throw new ActionError("You do not have access to do that on this project.");
  }
  return role;
}

export function workspaceRole(userId: string) {
  const row = one<{ role: string }>(
    "SELECT role FROM memberships WHERE user_id = ? ORDER BY created_at ASC LIMIT 1",
    userId,
  );
  if (!row || !isRole(row.role)) return null;
  return row.role;
}

export function canReadQueue(userId: string) {
  const row = one<{ is_staff: number; role: string }>(
    `SELECT users.is_staff AS is_staff, memberships.role AS role
     FROM users JOIN memberships ON memberships.user_id = users.id
     WHERE users.id = ?
     ORDER BY memberships.created_at ASC
     LIMIT 1`,
    userId,
  );
  if (!row || row.is_staff !== 1) return false;
  return row.role === "owner" || row.role === "admin";
}
