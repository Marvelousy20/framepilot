import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export type SqlValue = string | number | bigint | null | Uint8Array;

type Statement = {
  run(...params: SqlValue[]): { changes: number; lastInsertRowid: number | bigint };
  get(...params: SqlValue[]): Record<string, SqlValue> | undefined;
  all(...params: SqlValue[]): Array<Record<string, SqlValue>>;
};

export type LedgerDb = {
  exec(sql: string): void;
  prepare(sql: string): Statement;
  close(): void;
};

const globalForDb = globalThis as unknown as { ledgerDb?: LedgerDb };

const schema = `
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 5000;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  is_staff INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS memberships (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (workspace_id, user_id)
);
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS project_members (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (project_id, user_id)
);
CREATE TABLE IF NOT EXISTS intakes (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  channel_url TEXT NOT NULL,
  runtime_band TEXT NOT NULL,
  desired_date TEXT NOT NULL,
  script_readiness TEXT NOT NULL,
  vo_readiness TEXT NOT NULL,
  project_goal TEXT NOT NULL,
  delivery_format TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  context TEXT NOT NULL DEFAULT '',
  script_support INTEGER NOT NULL DEFAULT 0,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS contact_enquiries (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  organisation TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rate_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bucket TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rate_events_bucket ON rate_events (bucket, created_at);
CREATE TABLE IF NOT EXISTS brief_versions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  channel_style TEXT NOT NULL DEFAULT '',
  reference_notes TEXT NOT NULL DEFAULT '',
  deadline TEXT NOT NULL DEFAULT '',
  delivery_preset TEXT NOT NULL DEFAULT 'doc-1440',
  runtime_band TEXT NOT NULL DEFAULT '',
  scoped_work TEXT NOT NULL DEFAULT '',
  open_questions TEXT NOT NULL DEFAULT '',
  approver_name TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS script_versions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  parent_id TEXT,
  body TEXT NOT NULL,
  locked_at TEXT,
  locked_by TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS claims (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  script_version_id TEXT,
  statement TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  source_url TEXT NOT NULL DEFAULT '',
  excerpt TEXT NOT NULL DEFAULT '',
  context TEXT NOT NULL DEFAULT '',
  competing TEXT NOT NULL DEFAULT '',
  decision TEXT NOT NULL DEFAULT 'unreviewed',
  reviewer_id TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS media_files (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  filename TEXT NOT NULL,
  mime TEXT NOT NULL,
  byte_size INTEGER NOT NULL,
  sha256 TEXT NOT NULL,
  duplicate_of TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS media_grants (
  id TEXT PRIMARY KEY,
  media_id TEXT NOT NULL REFERENCES media_files(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS transcript_segments (
  id TEXT PRIMARY KEY,
  vo_version_id TEXT NOT NULL,
  text TEXT NOT NULL,
  in_ms INTEGER,
  out_ms INTEGER,
  needs_review INTEGER NOT NULL DEFAULT 1,
  sort_index INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS vo_versions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  media_id TEXT,
  script_version_id TEXT,
  alignment TEXT NOT NULL DEFAULT 'provisional',
  confirmed_at TEXT,
  confirmed_by TEXT,
  duration_ms INTEGER,
  transcript TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS guide_versions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  parent_id TEXT,
  locked_at TEXT,
  locked_by TEXT,
  stale_reason TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS shot_rows (
  id TEXT PRIMARY KEY,
  guide_version_id TEXT NOT NULL REFERENCES guide_versions(id) ON DELETE CASCADE,
  stable_key TEXT NOT NULL,
  sort_index INTEGER NOT NULL,
  in_ms INTEGER NOT NULL,
  out_ms INTEGER NOT NULL,
  chapter TEXT NOT NULL DEFAULT '',
  narration TEXT NOT NULL DEFAULT '',
  instruction TEXT NOT NULL DEFAULT '',
  shot_type TEXT NOT NULL DEFAULT 'archive',
  source_url TEXT NOT NULL DEFAULT '',
  asset_id TEXT,
  trim_note TEXT NOT NULL DEFAULT '',
  fallback TEXT NOT NULL DEFAULT '',
  assignee TEXT NOT NULL DEFAULT '',
  decision TEXT NOT NULL DEFAULT 'proposed',
  preview_media_id TEXT
);
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT '',
  source_url TEXT NOT NULL DEFAULT '',
  stated_terms TEXT NOT NULL DEFAULT '',
  attribution TEXT NOT NULL DEFAULT '',
  planned_use TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'unknown',
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS asset_decisions (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  state TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  replacement_asset_id TEXT,
  reviewer_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS usage_evidence (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cut_versions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  kind TEXT NOT NULL,
  media_id TEXT,
  script_version_id TEXT,
  guide_version_id TEXT,
  vo_version_id TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  cut_version_id TEXT NOT NULL REFERENCES cut_versions(id) ON DELETE CASCADE,
  at_ms INTEGER NOT NULL,
  body TEXT NOT NULL,
  author_id TEXT NOT NULL,
  assignee_id TEXT,
  created_at TEXT NOT NULL,
  resolved_at TEXT,
  resolved_by TEXT,
  resolution_note TEXT NOT NULL DEFAULT '',
  resolution_cut_id TEXT
);
CREATE TABLE IF NOT EXISTS revision_tasks (
  id TEXT PRIMARY KEY,
  comment_id TEXT NOT NULL UNIQUE REFERENCES comments(id) ON DELETE CASCADE,
  project_id TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  closed_at TEXT
);
CREATE TABLE IF NOT EXISTS approvals (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  cut_version_id TEXT NOT NULL,
  script_version_id TEXT,
  guide_version_id TEXT,
  vo_version_id TEXT,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  stale INTEGER NOT NULL DEFAULT 0,
  stale_reason TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS quality_checks (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  code TEXT NOT NULL,
  severity TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  reviewed_at TEXT,
  reviewed_by TEXT
);
CREATE TABLE IF NOT EXISTS deliveries (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  cut_version_id TEXT NOT NULL,
  approval_id TEXT NOT NULL,
  media_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  preset TEXT NOT NULL,
  filename TEXT NOT NULL,
  byte_size INTEGER NOT NULL,
  sha256 TEXT NOT NULL,
  inspection TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  project_id TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  status TEXT NOT NULL,
  error TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  project_id TEXT,
  actor_id TEXT,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS productions (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id),
  topic TEXT NOT NULL,
  word_count INTEGER NOT NULL,
  words_per_minute INTEGER NOT NULL,
  estimated_ms INTEGER NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL UNIQUE REFERENCES workspaces(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,
  interval TEXT NOT NULL,
  status TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_ref TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`;

export function databasePath() {
  return process.env.LEDGER_DB_PATH ?? path.join(process.cwd(), "data", "ledger.sqlite");
}

export function getDb() {
  if (!globalForDb.ledgerDb) {
    const file = databasePath();
    mkdirSync(path.dirname(file), { recursive: true });
    const db = new DatabaseSync(file) as unknown as LedgerDb;
    db.exec(schema);
    globalForDb.ledgerDb = db;
  }
  migrate(globalForDb.ledgerDb);
  return globalForDb.ledgerDb;
}

let migrated = false;

function migrate(db: LedgerDb) {
  if (migrated) return;
  const columns = db.prepare("PRAGMA table_info(users)").all() as Array<{ name: string }>;
  if (!columns.some((column) => column.name === "is_staff")) {
    db.exec("ALTER TABLE users ADD COLUMN is_staff INTEGER NOT NULL DEFAULT 0");
  }
  db.exec(`CREATE TABLE IF NOT EXISTS productions (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id),
    topic TEXT NOT NULL,
    word_count INTEGER NOT NULL,
    words_per_minute INTEGER NOT NULL,
    estimated_ms INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`);
  const staff = process.env.STAFF_EMAIL?.trim().toLowerCase();
  if (staff) db.prepare("UPDATE users SET is_staff = 1 WHERE email = ?").run(staff);
  migrated = true;
}

export function closeDb() {
  globalForDb.ledgerDb?.close();
  globalForDb.ledgerDb = undefined;
  migrated = false;
}

export function transaction<T>(fn: () => T) {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* already closed by the original error */
    }
    throw error;
  }
}

export function one<T>(sql: string, ...params: SqlValue[]) {
  return getDb().prepare(sql).get(...params) as T | undefined;
}

export function many<T>(sql: string, ...params: SqlValue[]) {
  return getDb().prepare(sql).all(...params) as T[];
}

export function run(sql: string, ...params: SqlValue[]) {
  return getDb().prepare(sql).run(...params);
}

export function sessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const file = path.join(path.dirname(databasePath()), "session.secret");
  try {
    return readFileSync(file, "utf8");
  } catch {
    const secret = cryptoRandom();
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, secret, { mode: 0o600 });
    return secret;
  }
}

function cryptoRandom() {
  return randomBytes(32).toString("hex");
}
