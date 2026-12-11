import { assertCollaboratorCapacity } from "./billing";
import { createId, hashPassword, sha256, temporaryPassword, verifyPassword } from "./crypto";
import { one, run, transaction } from "./db";
import { ActionError, nowIso } from "./errors";
import type { Role } from "./authz";

export type UserRecord = {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: string;
};

export function countUsers() {
  return Number(one<{ c: number }>("SELECT COUNT(*) AS c FROM users")?.c ?? 0);
}

export function findUserByEmail(email: string) {
  return one<UserRecord>("SELECT * FROM users WHERE email = ?", email);
}

export function findUserById(id: string) {
  return one<UserRecord>("SELECT * FROM users WHERE id = ?", id);
}

export function staffConfigured() {
  const email = process.env.STAFF_EMAIL?.trim().toLowerCase() ?? "";
  const password = process.env.STAFF_PASSWORD ?? "";
  return Boolean(email && password.length >= 10);
}

export async function createOwnerAccount(
  email: string,
  password: string,
  name: string,
  options?: { staff?: boolean; workspaceName?: string },
) {
  const passwordHash = await hashPassword(password);
  const userId = createId("usr");
  const workspaceId = createId("ws");
  const createdAt = nowIso();
  transaction(() => {
    run(
      "INSERT INTO users (id, email, name, password_hash, is_staff, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      userId,
      email,
      name,
      passwordHash,
      options?.staff ? 1 : 0,
      createdAt,
    );
    run(
      "INSERT INTO workspaces (id, name, created_at) VALUES (?, ?, ?)",
      workspaceId,
      options?.workspaceName ?? "Production",
      createdAt,
    );
    run(
      "INSERT INTO memberships (workspace_id, user_id, role, created_at) VALUES (?, ?, 'owner', ?)",
      workspaceId,
      userId,
      createdAt,
    );
  });
  const user = findUserById(userId);
  if (!user) throw new ActionError("The owner account could not be created.");
  return user;
}

export async function authenticate(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  let user = findUserByEmail(normalized);
  if (!user && countUsers() === 0 && staffConfigured()) {
    const staffEmail = process.env.STAFF_EMAIL!.trim().toLowerCase();
    if (normalized === staffEmail && password === process.env.STAFF_PASSWORD) {
      user = await createOwnerAccount(staffEmail, password, "Producer", { staff: true });
    }
  }
  if (!user) {
    await verifyPassword(password, "scrypt$00112233445566778899aabbccddeeff$00");
    return null;
  }
  const valid = await verifyPassword(password, user.password_hash);
  return valid ? user : null;
}

export function createSession(userId: string) {
  const raw = `${createId("sess")}${createId("tok")}`;
  const createdAt = nowIso();
  const expires = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  run(
    "INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)",
    createId("ses"),
    userId,
    sha256(raw),
    expires,
    createdAt,
  );
  return raw;
}

export function userFromToken(token: string) {
  return one<UserRecord>(
    `SELECT users.id, users.email, users.name, users.password_hash, users.created_at
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE sessions.token_hash = ? AND sessions.expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
    sha256(token),
  );
}

export function destroyToken(token: string) {
  run("DELETE FROM sessions WHERE token_hash = ?", sha256(token));
}

export async function registerAccount(input: { name: string; email: string; password: string }) {
  const email = input.email.trim().toLowerCase();
  if (findUserByEmail(email)) {
    throw new ActionError("An account with that email already exists. Sign in instead.");
  }
  return createOwnerAccount(email, input.password, input.name.trim(), {
    staff: false,
    workspaceName: input.name.trim(),
  });
}

export function workspaceForUser(userId: string) {
  return one<{ workspace_id: string; role: string }>(
    "SELECT workspace_id, role FROM memberships WHERE user_id = ? ORDER BY created_at ASC LIMIT 1",
    userId,
  );
}

export async function inviteToProject(input: {
  projectId: string;
  name: string;
  email: string;
  role: Role;
}) {
  const email = input.email.trim().toLowerCase();
  const existing = findUserByEmail(email);
  const createdAt = nowIso();
  const project = one<{ workspace_id: string }>("SELECT workspace_id FROM projects WHERE id = ?", input.projectId);
  if (!project) throw new ActionError("That project is not available.");
  if (!existing) assertCollaboratorCapacity(project.workspace_id);
  if (existing) {
    transaction(() => {
      run(
        `INSERT INTO memberships (workspace_id, user_id, role, created_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT (workspace_id, user_id) DO NOTHING`,
        project.workspace_id,
        existing.id,
        input.role,
        createdAt,
      );
      run(
        `INSERT INTO project_members (project_id, user_id, role, created_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT (project_id, user_id) DO UPDATE SET role = excluded.role`,
        input.projectId,
        existing.id,
        input.role,
        createdAt,
      );
    });
    return { userId: existing.id, temporaryPassword: null as string | null };
  }
  const password = temporaryPassword();
  const passwordHash = await hashPassword(password);
  const userId = createId("usr");
  transaction(() => {
    run(
      "INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
      userId,
      email,
      input.name.trim(),
      passwordHash,
      createdAt,
    );
    run(
      "INSERT INTO memberships (workspace_id, user_id, role, created_at) VALUES (?, ?, ?, ?)",
      project.workspace_id,
      userId,
      input.role,
      createdAt,
    );
    run(
      "INSERT INTO project_members (project_id, user_id, role, created_at) VALUES (?, ?, ?, ?)",
      input.projectId,
      userId,
      input.role,
      createdAt,
    );
  });
  return { userId, temporaryPassword: password };
}
