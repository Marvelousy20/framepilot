import { notFound } from "next/navigation";
import { lockScriptAction, reviseScriptAction, saveBriefAction, saveScriptAction } from "@/lib/actions/workspace";
import { briefs, roleFor, scripts } from "@/lib/projects";
import { can } from "@/lib/authz";
import { requireUser } from "@/lib/session";
import { ActionForm } from "@/components/production/action-form";
import { presets } from "@/lib/projects";
import { formatRecordedAt } from "@/lib/timecode";

const presetLabel: Record<(typeof presets)[number], string> = {
  "doc-1440": "Documentary 1440 — 2560×1440, 16:9, 30 fps, H.264, AAC",
  "hd-1080": "HD 1080 — 1920×1080, 16:9, 30 fps, H.264, AAC",
  "uhd-2160": "UHD 2160 — 3840×2160, 16:9, 30 fps, H.264, AAC",
  "agreed-later": "To be agreed",
};

export const instant = false;

export default async function BriefPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const role = roleFor(user.id, id);
  if (!role) notFound();
  const history = briefs(id) as Array<{ id: string; channel_style: string; delivery_preset: string; created_at: string; scoped_work: string }>;
  const scriptHistory = scripts(id);
  const latest = scriptHistory[0];
  const writable = can(role, "brief:write");
  return (
    <div className="grid max-w-3xl gap-12">
      <section>
        <h2 className="text-2xl tracking-tight">Brief</h2>
        <p className="mt-2 text-[15px] text-muted">Each save keeps a new version. The documentary 1440 preset expects beats of about 3–6 seconds, real footage first, and a chapter card in the first ten minutes. It is a channel setting, not a universal rule.</p>
        {writable ? (
          <div className="mt-6">
            <ActionForm action={saveBriefAction.bind(null, id)} submit="Save brief version">
              <label className="text-[14px]" htmlFor="channelStyle">Channel style<input id="channelStyle" name="channelStyle" className="field mt-2" /></label>
              <label className="text-[14px]" htmlFor="referenceNotes">References<textarea id="referenceNotes" name="referenceNotes" className="field mt-2" /></label>
              <label className="text-[14px]" htmlFor="deadline">Deadline<input id="deadline" name="deadline" className="field mt-2" /></label>
              <label className="text-[14px]" htmlFor="deliveryPreset">Delivery preset
                <select id="deliveryPreset" name="deliveryPreset" className="field mt-2" defaultValue="doc-1440">
                  {presets.map((preset) => (
                    <option key={preset} value={preset}>{presetLabel[preset]}</option>
                  ))}
                </select>
              </label>
              <label className="text-[14px]" htmlFor="runtimeBand">Runtime<input id="runtimeBand" name="runtimeBand" className="field mt-2" /></label>
              <label className="text-[14px]" htmlFor="scopedWork">Scoped work<textarea id="scopedWork" name="scopedWork" className="field mt-2" /></label>
              <label className="text-[14px]" htmlFor="openQuestions">Open questions<textarea id="openQuestions" name="openQuestions" className="field mt-2" /></label>
              <label className="text-[14px]" htmlFor="approverName">Named approver<input id="approverName" name="approverName" className="field mt-2" /></label>
            </ActionForm>
          </div>
        ) : null}
        <ul className="mt-6 space-y-3 text-[14px]">
          {history.map((brief) => (
            <li key={brief.id} className="border-t border-border pt-3">
              <span className="font-mono text-[12px] text-muted">{formatRecordedAt(brief.created_at)}</span>
              <p>{brief.channel_style || "No channel style recorded."} · {brief.delivery_preset}</p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-2xl tracking-tight">Script</h2>
        <p className="mt-2 text-[15px] text-muted">
          {latest?.locked_at ? `Locked ${latest.locked_at}.` : "Not locked."} A locked version stays. Revising copies it into a new draft and marks dependent approvals for renewal.
        </p>
        {writable ? (
          <div className="mt-6">
            <ActionForm action={saveScriptAction.bind(null, id)} submit="Save script version">
              <label className="text-[14px]" htmlFor="body">
                Script
                <textarea id="body" name="body" className="field mt-2" defaultValue={latest && !latest.locked_at ? latest.body : ""} />
              </label>
            </ActionForm>
          </div>
        ) : null}
        {can(role, "script:lock") ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <form action={lockScriptAction.bind(null, id)}>
              <button className="btn btn-secondary" type="submit">Lock latest script</button>
            </form>
            <form action={reviseScriptAction.bind(null, id)}>
              <button className="btn btn-secondary" type="submit">Start a revised version</button>
            </form>
          </div>
        ) : null}
        <ul className="mt-6 space-y-4">
          {scriptHistory.map((script) => (
            <li key={script.id} className="border-t border-border pt-3">
              <p className="font-mono text-[12px] text-muted">{script.locked_at ? `Locked ${script.locked_at}` : "Draft"} · {script.id}</p>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-[15px] leading-6">{script.body}</pre>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
