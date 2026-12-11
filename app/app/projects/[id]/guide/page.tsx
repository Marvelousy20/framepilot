import Link from "next/link";
import { notFound } from "next/navigation";
import { addShotAction, branchGuideAction, lockGuideAction, reviewFlagAction, updateShotAction } from "@/lib/actions/workspace";
import { can } from "@/lib/authz";
import { assets, guides, qualityChecks, roleFor, shotDecisions, shotTypes, shots } from "@/lib/projects";
import { requireUser } from "@/lib/session";
import { ActionForm } from "@/components/production/action-form";
import { formatTimecode } from "@/lib/timecode";

export const instant = false;

export default async function GuidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const role = roleFor(user.id, id);
  if (!role) notFound();
  const versions = guides(id);
  const current = versions[0];
  const rows = current ? shots(current.id) : [];
  const assetRows = assets(id);
  const flags = qualityChecks(id);
  const writable = can(role, "guide:write") && current && !current.locked_at;
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl tracking-tight">Visual guide</h2>
          <p className="mt-2 max-w-2xl text-[15px] text-muted">
            {current ? `${current.locked_at ? "Locked" : "Draft"} ${current.id}` : "No guide yet. The first row opens a draft."}
            {current?.stale_reason ? ` ${current.stale_reason}` : ""} Timecode is mm:ss:ff at 30 fps.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[14px]">
          <a className="btn btn-secondary" href={`/api/projects/${id}/guide?format=csv`}>CSV</a>
          <a className="btn btn-secondary" href={`/api/projects/${id}/guide?format=xlsx`}>XLSX</a>
          <a className="btn btn-secondary" href={`/api/projects/${id}/guide?format=json`}>Manifest</a>
        </div>
      </div>
      {can(role, "guide:write") ? (
        <div className="flex flex-wrap gap-3">
          <form action={lockGuideAction.bind(null, id)}><button className="btn btn-secondary" type="submit">Lock guide</button></form>
          <form action={branchGuideAction.bind(null, id)}><button className="btn btn-secondary" type="submit">Open next version</button></form>
        </div>
      ) : null}
      {writable ? (
        <ActionForm action={addShotAction.bind(null, id)} submit="Add row">
          <ShotFields assets={assetRows} />
        </ActionForm>
      ) : null}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left text-[14px]">
          <thead className="font-mono text-[12px] text-muted">
            <tr>
              <th className="border-b border-border py-2 pr-3">In</th>
              <th className="border-b border-border py-2 pr-3">Out</th>
              <th className="border-b border-border py-2 pr-3">Narration</th>
              <th className="border-b border-border py-2 pr-3">Decision</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="border-b border-border py-3 pr-3 font-mono tabular-nums">{formatTimecode(row.in_ms)}</td>
                <td className="border-b border-border py-3 pr-3 font-mono tabular-nums">{formatTimecode(row.out_ms)}</td>
                <td className="border-b border-border py-3 pr-3">{row.narration}</td>
                <td className="border-b border-border py-3 pr-3">{row.decision}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-4 md:hidden">
        {rows.map((row) => (
          <article key={row.id} className="border border-border p-4">
            <p className="font-mono text-[12px]">{row.stable_key} {formatTimecode(row.in_ms)}–{formatTimecode(row.out_ms)}</p>
            <p className="mt-2">{row.narration}</p>
          </article>
        ))}
      </div>
      {writable
        ? rows.map((row) => (
            <details key={row.id} className="border-t border-border py-3">
              <summary className="min-h-11">Edit {row.stable_key}</summary>
              <div className="pt-4">
                <ActionForm action={updateShotAction.bind(null, id, row.id)} submit="Update row">
                  <ShotFields
                    assets={assetRows}
                    defaults={{
                      inPoint: formatTimecode(row.in_ms),
                      outPoint: formatTimecode(row.out_ms),
                      narration: row.narration,
                      instruction: row.instruction,
                      chapter: row.chapter,
                      shotType: row.shot_type,
                      decision: row.decision,
                      sourceUrl: row.source_url,
                      assetId: row.asset_id ?? "",
                      fallback: row.fallback,
                      assignee: row.assignee,
                      trimNote: row.trim_note,
                    }}
                  />
                </ActionForm>
              </div>
            </details>
          ))
        : null}
      <section>
        <h3 className="text-lg">Checks</h3>
        <ul className="mt-3 space-y-3">
          {flags.length === 0 ? <li className="text-muted">No flags on the current guide.</li> : null}
          {flags.map((flag) => (
            <li key={flag.id} className="text-[14px]">
              <span className="font-mono text-[12px]">{flag.severity}</span> {flag.message}
              {flag.reviewed_at ? <span className="text-muted"> Reviewed.</span> : null}
              {!flag.reviewed_at && can(role, "delivery:write") ? (
                <form action={reviewFlagAction.bind(null, id)} className="mt-2">
                  <input type="hidden" name="checkId" value={flag.id} />
                  <button className="btn btn-ghost" type="submit">Mark reviewed</button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
      <p className="text-[13px] text-muted">
        <Link href={`/app/projects/${id}/assets`}>Asset states live on the ledger.</Link>
      </p>
    </div>
  );
}

function ShotFields({
  assets: assetRows,
  defaults,
}: {
  assets: Array<{ id: string; label: string }>;
  defaults?: Record<string, string>;
}) {
  const value = (name: string) => defaults?.[name] ?? "";
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-[14px]">In<input name="inPoint" defaultValue={value("inPoint")} placeholder="00:00:00" className="field mt-2" /></label>
        <label className="text-[14px]">Out<input name="outPoint" defaultValue={value("outPoint")} placeholder="00:06:00" className="field mt-2" /></label>
      </div>
      <label className="text-[14px]">Narration<textarea name="narration" defaultValue={value("narration")} className="field mt-2" /></label>
      <label className="text-[14px]">Visual instruction<textarea name="instruction" defaultValue={value("instruction")} className="field mt-2" /></label>
      <label className="text-[14px]">Chapter<input name="chapter" defaultValue={value("chapter")} className="field mt-2" /></label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-[14px]">Type
          <select name="shotType" defaultValue={value("shotType") || "archive"} className="field mt-2">
            {shotTypes.map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
        <label className="text-[14px]">Decision
          <select name="decision" defaultValue={value("decision") || "proposed"} className="field mt-2">
            {shotDecisions.map((decision) => <option key={decision}>{decision}</option>)}
          </select>
        </label>
      </div>
      <label className="text-[14px]">Source URL<input name="sourceUrl" defaultValue={value("sourceUrl")} className="field mt-2" /></label>
      <label className="text-[14px]">Asset
        <select name="assetId" defaultValue={value("assetId")} className="field mt-2">
          <option value="">No asset yet</option>
          {assetRows.map((asset) => <option key={asset.id} value={asset.id}>{asset.label}</option>)}
        </select>
      </label>
      <label className="text-[14px]">Fallback<input name="fallback" defaultValue={value("fallback")} className="field mt-2" /></label>
      <label className="text-[14px]">Assignee<input name="assignee" defaultValue={value("assignee")} className="field mt-2" /></label>
      <label className="text-[14px]">Trim note<input name="trimNote" defaultValue={value("trimNote")} className="field mt-2" /></label>
    </>
  );
}
