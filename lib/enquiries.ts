import { createId, createReference, sha256 } from "./crypto";
import { many, one, run } from "./db";
import { nowIso } from "./errors";
import type { ContactInput, IntakeInput } from "./validation";

export function consumeRateLimit(bucket: string, limit: number, windowMs: number) {
  const now = Date.now();
  run("DELETE FROM rate_events WHERE created_at < ?", new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString());
  const since = new Date(now - windowMs).toISOString();
  const count = Number(
    one<{ c: number }>("SELECT COUNT(*) AS c FROM rate_events WHERE bucket = ? AND created_at > ?", bucket, since)?.c ??
      0,
  );
  if (count >= limit) return false;
  run("INSERT INTO rate_events (bucket, created_at) VALUES (?, ?)", bucket, new Date(now).toISOString());
  return true;
}

function freshReference() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = createReference();
    const taken = one("SELECT id FROM intakes WHERE reference = ? UNION SELECT id FROM contact_enquiries WHERE reference = ?", reference, reference);
    if (!taken) return reference;
  }
  return createReference();
}

export function recordIntake(input: IntakeInput, ipHash: string, idempotencyKey: string) {
  const key = idempotencyKey || sha256(`${input.email}|${input.channelUrl}|${input.projectGoal}`).slice(0, 40);
  const existingKey = one<{ reference: string }>("SELECT reference FROM intakes WHERE idempotency_key = ?", key);
  if (existingKey) return { reference: existingKey.reference, duplicate: true };
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const recent = one<{ reference: string }>(
    `SELECT reference FROM intakes
     WHERE email = ? AND channel_url = ? AND project_goal = ? AND created_at > ?`,
    input.email,
    input.channelUrl,
    input.projectGoal,
    since,
  );
  if (recent) return { reference: recent.reference, duplicate: true };
  const id = createId("int");
  const reference = freshReference();
  run(
    `INSERT INTO intakes (
      id, reference, idempotency_key, channel_url, runtime_band, desired_date, script_readiness,
      vo_readiness, project_goal, delivery_format, name, email, context, script_support, ip_hash, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    reference,
    key,
    input.channelUrl,
    input.runtimeBand,
    input.desiredDate,
    input.scriptReadiness,
    input.voReadiness,
    input.projectGoal,
    input.deliveryFormat,
    input.name,
    input.email,
    input.context,
    input.scriptSupport ? 1 : 0,
    ipHash,
    nowIso(),
  );
  run(
    "INSERT INTO audit_events (id, project_id, actor_id, action, target_type, target_id, created_at) VALUES (?, NULL, NULL, 'intake.recorded', 'intake', ?, ?)",
    createId("aud"),
    id,
    nowIso(),
  );
  return { reference, duplicate: false };
}

export function recordContact(input: ContactInput, ipHash: string, idempotencyKey: string) {
  const key = idempotencyKey || sha256(`${input.email}|${input.subject}|${input.message}`).slice(0, 40);
  const existingKey = one<{ reference: string }>(
    "SELECT reference FROM contact_enquiries WHERE idempotency_key = ?",
    key,
  );
  if (existingKey) return { reference: existingKey.reference, duplicate: true };
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const recent = one<{ reference: string }>(
    `SELECT reference FROM contact_enquiries
     WHERE email = ? AND subject = ? AND message = ? AND created_at > ?`,
    input.email,
    input.subject,
    input.message,
    since,
  );
  if (recent) return { reference: recent.reference, duplicate: true };
  const id = createId("enq");
  const reference = freshReference();
  run(
    `INSERT INTO contact_enquiries (
      id, reference, idempotency_key, name, email, organisation, category, subject, message, ip_hash, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    reference,
    key,
    input.name,
    input.email,
    input.organisation,
    input.category,
    input.subject,
    input.message,
    ipHash,
    nowIso(),
  );
  run(
    "INSERT INTO audit_events (id, project_id, actor_id, action, target_type, target_id, created_at) VALUES (?, NULL, NULL, 'contact.recorded', 'contact', ?, ?)",
    createId("aud"),
    id,
    nowIso(),
  );
  return { reference, duplicate: false };
}

export function listIntakes() {
  return many<{
    id: string;
    reference: string;
    name: string;
    email: string;
    channel_url: string;
    runtime_band: string;
    desired_date: string;
    script_readiness: string;
    vo_readiness: string;
    project_goal: string;
    delivery_format: string;
    context: string;
    script_support: number;
    created_at: string;
  }>("SELECT * FROM intakes ORDER BY created_at DESC");
}

export function listContacts() {
  return many<{
    id: string;
    reference: string;
    name: string;
    email: string;
    organisation: string;
    category: string;
    subject: string;
    message: string;
    created_at: string;
  }>("SELECT id, reference, name, email, organisation, category, subject, message, created_at FROM contact_enquiries ORDER BY created_at DESC");
}

export function deleteIntake(id: string) {
  run("DELETE FROM intakes WHERE id = ?", id);
}

export function deleteContact(id: string) {
  run("DELETE FROM contact_enquiries WHERE id = ?", id);
}
